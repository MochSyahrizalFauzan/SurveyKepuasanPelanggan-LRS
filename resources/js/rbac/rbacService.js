/**
 * KAWAN LRS — RBAC Business Logic Service
 * Autentikasi prototipe, CRUD Role & Matriks, CRUD User & Override,
 * Guardrail Anti-Lockout Super Admin, & Audit Log (Asia/Jakarta WIB).
 */

import {
    ALL_PERMISSION_KEYS,
    PERMISSION_MODULES,
    hashPrototypePassword,
} from './config.js';
import { can, canAny, findRoleForUser, resolvePermission } from './permissionEngine.js';
import {
    appendAuditLog,
    clearSession,
    getAuditLogs,
    getRoles,
    getSession,
    getUsers,
    resetAllRbacStorage,
    saveRoles,
    saveSession,
    saveUsers,
} from './rbacStorage.js';

function nowWibIso() {
    const wib = new Date(Date.now() + 7 * 3600 * 1000);
    const pad = (n) => String(n).padStart(2, '0');
    return `${wib.getUTCFullYear()}-${pad(wib.getUTCMonth() + 1)}-${pad(wib.getUTCDate())}T${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())}:${pad(wib.getUTCSeconds())}+07:00`;
}

function makeId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function recordAudit(action, target, detail, actorOverride = null) {
    const ctx = actorOverride ? { user: actorOverride } : getActiveContext();
    const actorName = ctx?.user?.name || 'Sistem';
    const actorEmail = ctx?.user?.email || '-';
    appendAuditLog({
        id: makeId('aud'),
        timestamp_wib: nowWibIso(),
        actor_name: actorName,
        actor_email: actorEmail,
        action,
        target,
        detail,
    });
}

function countActiveSuperAdmins(users, roles) {
    return users.filter((u) => {
        if (!u || !u.is_active) return false;
        const role = findRoleForUser(u, roles);
        return Boolean(role && role.is_super_admin);
    }).length;
}

export function getActiveContext() {
    const session = getSession();
    const roles = getRoles();
    const users = getUsers();
    if (!session) {
        return { authenticated: false, session: null, user: null, role: null, roles, users };
    }
    const user = users.find((u) => u && u.id === session.user_id) || null;
    if (!user || !user.is_active) {
        clearSession();
        return { authenticated: false, session: null, user: null, role: null, roles, users };
    }
    const role = findRoleForUser(user, roles);
    if (!role) {
        clearSession();
        return { authenticated: false, session: null, user: null, role: null, roles, users };
    }
    return { authenticated: true, session, user, role, roles, users };
}

export function hasPermission(permKey) {
    const ctx = getActiveContext();
    if (!ctx.authenticated) return false;
    return can(ctx.user, ctx.roles, permKey);
}

export function hasAnyPermission(permList) {
    const ctx = getActiveContext();
    if (!ctx.authenticated) return false;
    return canAny(ctx.user, ctx.roles, permList);
}

export function login(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '');
    if (!cleanEmail || !cleanPass) {
        throw new Error('Email dan kata sandi wajib diisi.');
    }

    const users = getUsers();
    const roles = getRoles();
    const user = users.find((u) => String(u?.email || '').trim().toLowerCase() === cleanEmail);
    if (!user) {
        throw new Error('Akun tidak ditemukan. Periksa kembali email Anda atau gunakan Akun Demo.');
    }
    if (!user.is_active) {
        throw new Error('Akun ini sedang dinonaktifkan oleh Super Admin.');
    }
    if (user.password_hash !== hashPrototypePassword(cleanPass)) {
        throw new Error('Kata sandi tidak sesuai.');
    }

    const role = findRoleForUser(user, roles);
    if (!role) {
        throw new Error('Role akun tidak ditemukan.');
    }

    const session = {
        user_id: user.id,
        email: user.email,
        logged_in_at: nowWibIso(),
    };
    saveSession(session);
    recordAudit('Login Admin', user.email, `Masuk sebagai ${user.name} (${role.name}).`, user);

    return { session, user, role };
}

export function logout() {
    const ctx = getActiveContext();
    if (ctx.authenticated && ctx.user) {
        recordAudit('Logout Admin', ctx.user.email, `${ctx.user.name} keluar dari sesi Admin.`, ctx.user);
    }
    clearSession();
}

// =========================================================================
// CRUD ROLE & MATRIKS PERMISSION
// =========================================================================

export function createRole({ name, description = '', permissions = [] }) {
    if (!hasPermission('role.manage')) {
        throw new Error('Anda tidak memiliki izin untuk mengelola role.');
    }
    const cleanName = String(name || '').trim();
    if (!cleanName) throw new Error('Nama role wajib diisi.');

    const roles = getRoles();
    if (roles.some((r) => r.name.toLowerCase() === cleanName.toLowerCase())) {
        throw new Error(`Role "${cleanName}" sudah ada.`);
    }

    const validPerms = Array.from(new Set((permissions || []).filter((p) => ALL_PERMISSION_KEYS.includes(p))));
    const now = nowWibIso();
    const created = {
        id: makeId('role'),
        name: cleanName,
        description: String(description || '').trim(),
        is_super_admin: false,
        is_system: false,
        badge_class: 'bg-sky-50 text-sky-700 border-sky-200',
        permissions: validPerms,
        created_at: now,
        updated_at: now,
    };

    roles.push(created);
    saveRoles(roles);
    recordAudit('Tambah Role', created.name, `Role baru dibuat dengan ${validPerms.length} permission.`);
    return created;
}

export function updateRole(roleId, { name, description, permissions }) {
    if (!hasPermission('role.manage')) {
        throw new Error('Anda tidak memiliki izin untuk mengubah role.');
    }
    const roles = getRoles();
    const idx = roles.findIndex((r) => r.id === roleId);
    if (idx === -1) throw new Error('Role tidak ditemukan.');

    const current = roles[idx];
    const cleanName = name !== undefined ? String(name).trim() : current.name;
    if (!cleanName) throw new Error('Nama role wajib diisi.');

    if (roles.some((r) => r.id !== roleId && r.name.toLowerCase() === cleanName.toLowerCase())) {
        throw new Error(`Nama role "${cleanName}" sudah digunakan.`);
    }

    const nextPerms = current.is_super_admin
        ? [...ALL_PERMISSION_KEYS]
        : (Array.isArray(permissions)
            ? Array.from(new Set(permissions.filter((p) => ALL_PERMISSION_KEYS.includes(p))))
            : current.permissions);

    roles[idx] = {
        ...current,
        name: cleanName,
        description: description !== undefined ? String(description).trim() : current.description,
        is_super_admin: Boolean(current.is_super_admin), // Guardrail: status Super Admin tidak bisa dicabut
        permissions: nextPerms,
        updated_at: nowWibIso(),
    };

    saveRoles(roles);
    recordAudit('Edit Role', roles[idx].name, `Perbarui metadata/matriks role (${nextPerms.length} permission).`);
    return roles[idx];
}

export function duplicateRole(sourceRoleId) {
    const roles = getRoles();
    const src = roles.find((r) => r.id === sourceRoleId);
    if (!src) throw new Error('Role sumber tidak ditemukan.');

    let copyName = `${src.name} (Salinan)`;
    let counter = 2;
    while (roles.some((r) => r.name.toLowerCase() === copyName.toLowerCase())) {
        copyName = `${src.name} (Salinan ${counter++})`;
    }

    return createRole({
        name: copyName,
        description: src.description,
        permissions: [...(src.permissions || [])],
    });
}

export function deleteRole(roleId) {
    if (!hasPermission('role.manage')) {
        throw new Error('Anda tidak memiliki izin untuk menghapus role.');
    }
    const roles = getRoles();
    const target = roles.find((r) => r.id === roleId);
    if (!target) throw new Error('Role tidak ditemukan.');
    if (target.is_super_admin) {
        throw new Error('Guardrail Anti-Lockout: Role Super Admin tidak dapat dihapus.');
    }

    const users = getUsers();
    const assignedCount = users.filter((u) => u.role_id === roleId).length;
    if (assignedCount > 0) {
        throw new Error(`Role "${target.name}" masih digunakan oleh ${assignedCount} akun user. Pindahkan user terlebih dahulu.`);
    }

    saveRoles(roles.filter((r) => r.id !== roleId));
    recordAudit('Hapus Role', target.name, `Role "${target.name}" dihapus.`);
}

export function toggleRolePermission(roleId, permKey, checked) {
    if (!hasPermission('role.manage')) {
        throw new Error('Anda tidak memiliki izin untuk mengubah matriks permission.');
    }
    const roles = getRoles();
    const idx = roles.findIndex((r) => r.id === roleId);
    if (idx === -1) throw new Error('Role tidak ditemukan.');
    if (roles[idx].is_super_admin) {
        throw new Error('Guardrail Anti-Lockout: Permission role Super Admin selalu penuh.');
    }

    const set = new Set(roles[idx].permissions || []);
    if (checked) set.add(permKey);
    else set.delete(permKey);

    roles[idx] = {
        ...roles[idx],
        permissions: Array.from(set),
        updated_at: nowWibIso(),
    };
    saveRoles(roles);
    recordAudit('Ubah Matriks Izin', roles[idx].name, `${checked ? 'Aktifkan' : 'Cabut'} permission "${permKey}".`);
    return roles[idx];
}

export function toggleRoleModulePermissions(roleId, moduleId, selectAll) {
    if (!hasPermission('role.manage')) {
        throw new Error('Anda tidak memiliki izin untuk mengubah matriks permission.');
    }
    const mod = PERMISSION_MODULES.find((m) => m.id === moduleId);
    if (!mod) throw new Error('Modul tidak ditemukan.');

    const roles = getRoles();
    const idx = roles.findIndex((r) => r.id === roleId);
    if (idx === -1) throw new Error('Role tidak ditemukan.');
    if (roles[idx].is_super_admin) {
        throw new Error('Guardrail Anti-Lockout: Permission role Super Admin selalu penuh.');
    }

    const set = new Set(roles[idx].permissions || []);
    mod.permissions.forEach((p) => {
        if (selectAll) set.add(p.key);
        else set.delete(p.key);
    });

    roles[idx] = {
        ...roles[idx],
        permissions: Array.from(set),
        updated_at: nowWibIso(),
    };
    saveRoles(roles);
    recordAudit('Ubah Matriks Modul', roles[idx].name, `${selectAll ? 'Pilih semua' : 'Kosongkan'} izin modul "${mod.name}".`);
    return roles[idx];
}

// =========================================================================
// CRUD USER & OVERRIDE PER AKUN
// =========================================================================

export function createUser({ name, email, password, role_id, is_active = true }) {
    if (!hasPermission('user.manage')) {
        throw new Error('Anda tidak memiliki izin untuk menambah akun user.');
    }
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '').trim();
    if (!cleanName || !cleanEmail || !cleanPass) {
        throw new Error('Nama, email, dan kata sandi wajib diisi.');
    }

    const users = getUsers();
    const roles = getRoles();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        throw new Error(`Email "${cleanEmail}" sudah terdaftar.`);
    }
    const role = roles.find((r) => r.id === role_id);
    if (!role) throw new Error('Role yang dipilih tidak valid.');

    const now = nowWibIso();
    const created = {
        id: makeId('usr'),
        name: cleanName,
        email: cleanEmail,
        password_hash: hashPrototypePassword(cleanPass),
        role_id: role.id,
        is_active: Boolean(is_active),
        overrides: {},
        created_at: now,
        updated_at: now,
    };

    users.push(created);
    saveUsers(users);
    recordAudit('Tambah User', created.email, `Akun "${created.name}" ditambahkan dengan role ${role.name}.`);
    return created;
}

export function updateUser(userId, { name, email, password, role_id, is_active }) {
    if (!hasPermission('user.manage')) {
        throw new Error('Anda tidak memiliki izin untuk mengubah akun user.');
    }
    const ctx = getActiveContext();
    const users = getUsers();
    const roles = getRoles();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('Akun user tidak ditemukan.');

    const current = users[idx];
    const currentRole = findRoleForUser(current, roles);
    const nextRoleId = role_id || current.role_id;
    const nextRole = roles.find((r) => r.id === nextRoleId);
    if (!nextRole) throw new Error('Role yang dipilih tidak valid.');

    const nextActive = is_active !== undefined ? Boolean(is_active) : current.is_active;

    // Guardrail Anti-Lockout 1: Super Admin tidak boleh menonaktifkan akunnya sendiri
    if (ctx.user && ctx.user.id === userId && !nextActive) {
        throw new Error('Guardrail Anti-Lockout: Anda tidak dapat menonaktifkan akun Anda sendiri.');
    }

    // Guardrail Anti-Lockout 2: Tidak boleh menonaktifkan atau menurunkan role satu-satunya Super Admin aktif
    const wasActiveSuper = Boolean(current.is_active && currentRole && currentRole.is_super_admin);
    const willBeActiveSuper = Boolean(nextActive && nextRole.is_super_admin);
    if (wasActiveSuper && !willBeActiveSuper && countActiveSuperAdmins(users, roles) <= 1) {
        throw new Error('Guardrail Anti-Lockout: Minimal harus ada 1 akun Super Admin aktif.');
    }

    const cleanName = name !== undefined ? String(name).trim() : current.name;
    const cleanEmail = email !== undefined ? String(email).trim().toLowerCase() : current.email;
    if (!cleanName || !cleanEmail) throw new Error('Nama dan email wajib diisi.');
    if (users.some((u) => u.id !== userId && u.email.toLowerCase() === cleanEmail)) {
        throw new Error(`Email "${cleanEmail}" sudah digunakan akun lain.`);
    }

    users[idx] = {
        ...current,
        name: cleanName,
        email: cleanEmail,
        password_hash: password && String(password).trim() !== ''
            ? hashPrototypePassword(String(password).trim())
            : current.password_hash,
        role_id: nextRole.id,
        is_active: nextActive,
        updated_at: nowWibIso(),
    };

    saveUsers(users);
    recordAudit('Edit User', users[idx].email, `Role: ${nextRole.name}, Status: ${nextActive ? 'Aktif' : 'Nonaktif'}.`);
    return users[idx];
}

export function toggleUserActive(userId) {
    const users = getUsers();
    const target = users.find((u) => u.id === userId);
    if (!target) throw new Error('Akun user tidak ditemukan.');
    return updateUser(userId, { is_active: !target.is_active });
}

export function deleteUser(userId) {
    if (!hasPermission('user.manage')) {
        throw new Error('Anda tidak memiliki izin untuk menghapus akun user.');
    }
    const ctx = getActiveContext();
    const users = getUsers();
    const roles = getRoles();
    const target = users.find((u) => u.id === userId);
    if (!target) throw new Error('Akun user tidak ditemukan.');

    if (ctx.user && ctx.user.id === userId) {
        throw new Error('Guardrail Anti-Lockout: Anda tidak dapat menghapus akun Anda sendiri.');
    }

    const targetRole = findRoleForUser(target, roles);
    if (target.is_active && targetRole && targetRole.is_super_admin && countActiveSuperAdmins(users, roles) <= 1) {
        throw new Error('Guardrail Anti-Lockout: Tidak dapat menghapus satu-satunya Super Admin aktif.');
    }

    saveUsers(users.filter((u) => u.id !== userId));
    recordAudit('Hapus User', target.email, `Akun "${target.name}" dihapus.`);
}

export function saveUserOverrides(userId, overridesMap) {
    if (!hasPermission('user.manage')) {
        throw new Error('Anda tidak memiliki izin untuk mengubah override akun.');
    }
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('Akun user tidak ditemukan.');

    const cleanOverrides = {};
    Object.entries(overridesMap || {}).forEach(([key, state]) => {
        if (!ALL_PERMISSION_KEYS.includes(key)) return;
        if (state === 'allow' || state === 'deny') {
            cleanOverrides[key] = state;
        }
    });

    users[idx] = {
        ...users[idx],
        overrides: cleanOverrides,
        updated_at: nowWibIso(),
    };
    saveUsers(users);

    const count = Object.keys(cleanOverrides).length;
    recordAudit('Ubah Override Izin', users[idx].email, `Menyimpan ${count} override khusus untuk ${users[idx].name}.`);
    return users[idx];
}

export function resetPrototypeRbac() {
    const ctx = getActiveContext();
    if (!ctx.authenticated || !ctx.role?.is_super_admin) {
        throw new Error('Hanya Super Admin yang dapat mereset data prototipe RBAC.');
    }
    const currentActor = ctx.user;
    resetAllRbacStorage();
    // Pertahankan sesi Super Admin default agar tidak ter-logout mendadak
    const freshUsers = getUsers();
    const superAdmin = freshUsers.find((u) => u.email === 'superadmin@lrs.co.id') || freshUsers[0];
    if (superAdmin) {
        saveSession({
            user_id: superAdmin.id,
            email: superAdmin.email,
            logged_in_at: nowWibIso(),
        });
    }
    recordAudit('Reset RBAC Default', 'SYSTEM', 'Seluruh role, akun demo, dan override dikembalikan ke kondisi awal.', currentActor);
}

export function listRbacState() {
    const ctx = getActiveContext();
    return {
        ...ctx,
        auditLogs: getAuditLogs(),
        resolvePermission: (user, permKey) => resolvePermission(user, ctx.roles, permKey),
    };
}
