/**
 * KAWAN LRS — Engine Resolusi Izin 2-Lapis (Pure Functions, Zero Side-Effects)
 * Urutan evaluasi ketat:
 *  1. Cek user ada & user.is_active === true
 *  2. Cek role.is_super_admin === true (izin penuh)
 *  3. Cek user.overrides[permissionKey] ('allow' -> izinkan, 'deny' -> tolak)
 *  4. Cek role.permissions.includes(permissionKey)
 */

import { ALL_PERMISSION_KEYS, PERMISSION_ALIASES } from './config.js';

export function normalizePermissionKey(rawKey) {
    const clean = String(rawKey || '').trim();
    if (!clean) return '';
    return PERMISSION_ALIASES[clean] || clean;
}

export function findRoleForUser(user, roles) {
    if (!user || !Array.isArray(roles)) return null;
    return roles.find((r) => r && r.id === user.role_id) || null;
}

/**
 * Evaluasi satu permission key dan kembalikan { allowed, source, key }.
 */
export function resolvePermission(user, roles, rawPermKey) {
    const key = normalizePermissionKey(rawPermKey);
    if (!key) {
        return { allowed: false, source: 'invalid', key: '' };
    }
    if (!user || !user.is_active) {
        return { allowed: false, source: 'inactive_user', key };
    }

    const role = findRoleForUser(user, roles);
    if (!role) {
        return { allowed: false, source: 'missing_role', key };
    }

    if (role.is_super_admin === true) {
        return { allowed: true, source: 'super_admin', key };
    }

    const overrides = user.overrides && typeof user.overrides === 'object' ? user.overrides : {};
    const overrideState = overrides[key];
    if (overrideState === 'allow') {
        return { allowed: true, source: 'override_allow', key };
    }
    if (overrideState === 'deny') {
        return { allowed: false, source: 'override_deny', key };
    }

    const rolePerms = Array.isArray(role.permissions) ? role.permissions : [];
    const allowed = rolePerms.includes('*') || rolePerms.includes(key);
    return { allowed, source: 'role', key };
}

export function can(user, roles, permKey) {
    return resolvePermission(user, roles, permKey).allowed;
}

export function canAny(user, roles, permList) {
    if (!Array.isArray(permList) || permList.length === 0) return true;
    return permList.some((p) => can(user, roles, p));
}

export function resolveAllPermissions(user, roles) {
    const map = {};
    ALL_PERMISSION_KEYS.forEach((key) => {
        map[key] = resolvePermission(user, roles, key);
    });
    return map;
}
