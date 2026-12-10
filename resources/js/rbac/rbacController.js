/**
 * KAWAN LRS — RBAC UI Controller (Khusus Halaman /admin)
 * Mengikat Login Gate, Header Info Akun, Panel Manajemen Akses & Akun,
 * Modal User/Override/Role, UI Gating otomatis [data-permission], & Cross-Tab Sync.
 */

import {
    DEMO_ACCOUNTS_QUICK_FILL,
    PERMISSION_MODULES,
    SECTION_PERMISSION_MAP,
} from './config.js';
import { can, canAny, findRoleForUser, resolvePermission } from './permissionEngine.js';
import { subscribeCrossTabSync } from './rbacStorage.js';
import {
    createRole,
    createUser,
    deleteRole,
    deleteUser,
    duplicateRole,
    getActiveContext,
    hasAnyPermission,
    hasPermission,
    listRbacState,
    login,
    logout,
    resetPrototypeRbac,
    saveUserOverrides,
    toggleRoleModulePermissions,
    toggleRolePermission,
    toggleUserActive,
    updateRole,
    updateUser,
} from './rbacService.js';

function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function toast(msg) {
    if (typeof window !== 'undefined' && typeof window.showAdminToast === 'function') {
        window.showAdminToast(msg);
    }
}

function formatWib(iso) {
    if (!iso) return '-';
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return String(iso);
    try {
        return `${new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Jakarta',
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(dt)} WIB`;
    } catch (_) {
        return dt.toISOString().slice(0, 16).replace('T', ' ');
    }
}

const uiState = {
    activeSubTab: 'users', // 'users' | 'roles' | 'audit'
    selectedRoleId: 'role_super_admin',
    overrideUserId: null,
    usersPage: 1,
    usersPerPage: 10,
    auditPage: 1,
    auditPerPage: 10,
};

function renderRbacPagination(infoElId, controlsElId, total, page, perPage, unitLabel, fnName) {
    const infoEl = document.getElementById(infoElId);
    const ctrlEl = document.getElementById(controlsElId);
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = total === 0 ? 0 : (safePage - 1) * perPage + 1;
    const end = Math.min(total, safePage * perPage);

    if (infoEl) infoEl.textContent = `Menampilkan ${start}–${end} dari ${total} ${unitLabel}`;
    if (!ctrlEl) return safePage;
    if (total === 0) {
        ctrlEl.innerHTML = '';
        return safePage;
    }

    const btnBase = 'px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer';
    const btnIdle = 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100';
    const btnActive = 'bg-[#003B73] border-[#003B73] text-white shadow-2xs';
    const btnDisabled = 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60';

    let html = `<button type="button" ${safePage <= 1 ? 'disabled' : ''} onclick="window.KawanRbac.${fnName}(${safePage - 1})" class="${btnBase} ${safePage <= 1 ? btnDisabled : btnIdle}">Sebelumnya</button>`;
    const maxVisible = 5;
    let pStart = Math.max(1, safePage - Math.floor(maxVisible / 2));
    let pEnd = Math.min(totalPages, pStart + maxVisible - 1);
    if (pEnd - pStart + 1 < maxVisible) pStart = Math.max(1, pEnd - maxVisible + 1);
    for (let p = pStart; p <= pEnd; p++) {
        html += `<button type="button" onclick="window.KawanRbac.${fnName}(${p})" class="${btnBase} ${p === safePage ? btnActive : btnIdle}">${p}</button>`;
    }
    html += `<button type="button" ${safePage >= totalPages ? 'disabled' : ''} onclick="window.KawanRbac.${fnName}(${safePage + 1})" class="${btnBase} ${safePage >= totalPages ? btnDisabled : btnIdle}">Berikutnya</button>`;
    ctrlEl.innerHTML = html;
    return safePage;
}

function renderHeaderAndSidebarProfile(ctx) {
    const headerWrap = document.getElementById('rbac-header-account');
    const headerName = document.getElementById('rbac-header-user-name');
    const headerRole = document.getElementById('rbac-header-role-badge');
    const sidebarName = document.getElementById('sidebar-active-user-name');
    const sidebarRole = document.getElementById('sidebar-active-user-role');
    const sidebarEmail = document.getElementById('admin-active-user-email');

    if (!ctx.authenticated || !ctx.user || !ctx.role) {
        if (headerWrap) headerWrap.classList.add('hidden');
        return;
    }

    if (headerWrap) headerWrap.classList.remove('hidden');
    if (headerName) headerName.textContent = ctx.user.name;
    if (headerRole) {
        headerRole.textContent = ctx.role.name;
        headerRole.className = `px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${ctx.role.badge_class || 'bg-blue-50 text-[#003B73] border-blue-200'}`;
    }
    if (sidebarName) sidebarName.textContent = ctx.user.name;
    if (sidebarRole) sidebarRole.textContent = ctx.role.name;
    if (sidebarEmail) sidebarEmail.textContent = ctx.user.email;
}

function redirectToAdminLogin() {
    if (typeof window === 'undefined') return;
    if (window.location.pathname === '/admin/login') return;
    const hash = window.location.hash || '';
    const target = `/admin/login${hash ? `?redirect=${encodeURIComponent(hash)}` : ''}`;
    window.location.replace(target);
}

function syncLoginGate(ctx) {
    if (!ctx.authenticated) {
        redirectToAdminLogin();
    }
}

/**
 * Evaluasi ulang seluruh elemen DOM dengan atribut [data-permission] secara real-time.
 */
function applyDomPermissions(ctx) {
    const nodes = document.querySelectorAll('[data-permission]');
    nodes.forEach((el) => {
        const raw = el.getAttribute('data-permission') || '';
        const mode = el.getAttribute('data-permission-mode') || 'hide';
        const keys = raw.split(',').map((k) => k.trim()).filter(Boolean);

        const allowed = ctx.authenticated && canAny(ctx.user, ctx.roles, keys);

        if (mode === 'disable') {
            el.style.display = '';
            el.disabled = !allowed;
            el.classList.toggle('opacity-45', !allowed);
            el.classList.toggle('pointer-events-none', !allowed);
            el.classList.toggle('cursor-not-allowed', !allowed);
            el.setAttribute('aria-disabled', allowed ? 'false' : 'true');
        } else {
            el.classList.toggle('hidden', !allowed);
            // Gunakan inline display agar tidak tertimpa oleh reset btn.className pada admin-portal.js
            el.style.display = allowed ? '' : 'none';
        }
    });

    // Tampilkan/sembunyikan tombol Reset RBAC khusus Super Admin
    const resetBtn = document.getElementById('rbac-btn-reset-default');
    if (resetBtn) {
        const isSuper = Boolean(ctx.authenticated && ctx.role?.is_super_admin);
        resetBtn.classList.toggle('hidden', !isSuper);
    }
}

function findFirstAllowedSection(ctx) {
    for (const [secKey, perms] of Object.entries(SECTION_PERMISSION_MAP)) {
        if (canAny(ctx.user, ctx.roles, perms)) {
            return secKey;
        }
    }
    return null;
}

function enforceActiveSectionAccess(ctx) {
    if (!ctx.authenticated) return;
    const deniedBox = document.getElementById('kawan-rbac-access-denied');
    const hash = (window.location.hash || '#ringkasan').replace('#', '').trim() || 'ringkasan';
    const requiredPerms = SECTION_PERMISSION_MAP[hash];

    // Jika dashboard.view ditolak, pastikan panel CSI di dalam Data Survei juga tertutup
    if (!can(ctx.user, ctx.roles, 'dashboard.view')) {
        const csiPanel = document.getElementById('panel-surveys-csi');
        const recapPanel = document.getElementById('panel-surveys-recap');
        if (csiPanel && !csiPanel.classList.contains('hidden')) {
            csiPanel.classList.add('hidden');
            if (recapPanel) recapPanel.classList.remove('hidden');
        }
    }

    if (!requiredPerms || canAny(ctx.user, ctx.roles, requiredPerms)) {
        if (deniedBox) deniedBox.classList.add('hidden');
        return;
    }

    // Pastikan section terlarang (termasuk section-overview default) langsung disembunyikan
    document.querySelectorAll('.admin-section').forEach((sec) => sec.classList.add('hidden'));

    const fallback = findFirstAllowedSection(ctx);
    if (fallback && fallback !== hash && typeof window.switchAdminSection === 'function') {
        if (deniedBox) deniedBox.classList.add('hidden');
        window.switchAdminSection(fallback);
        applyDomPermissions(ctx);
        return;
    }

    // Jika tidak ada tab yang diizinkan, tampilkan panel Akses Dibatasi
    if (deniedBox) deniedBox.classList.remove('hidden');
}

// =========================================================================
// RENDER PANEL MANAJEMEN AKSES & AKUN (/admin#akses-akun)
// =========================================================================

function renderUserTable(state) {
    const tbody = document.getElementById('rbac-users-tbody');
    const countEl = document.getElementById('rbac-users-count');
    const roleFilterEl = document.getElementById('rbac-users-filter-role');

    // Sinkronkan opsi dropdown Role filter secara dinamis
    if (roleFilterEl) {
        const prev = roleFilterEl.value || 'all';
        roleFilterEl.innerHTML = '<option value="all">Semua Role</option>'
            + state.roles.map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.name)}</option>`).join('');
        roleFilterEl.value = Array.from(roleFilterEl.options).some((o) => o.value === prev) ? prev : 'all';
    }

    const q = String(document.getElementById('rbac-users-search')?.value || '').trim().toLowerCase();
    const roleFilter = String(roleFilterEl?.value || 'all');
    const statusFilter = String(document.getElementById('rbac-users-filter-status')?.value || 'all');

    const filtered = state.users.filter((u) => {
        if (roleFilter !== 'all' && u.role_id !== roleFilter) return false;
        if (statusFilter === 'active' && !u.is_active) return false;
        if (statusFilter === 'inactive' && u.is_active) return false;
        if (q) {
            const hay = `${u.name || ''} ${u.email || ''}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    if (countEl) countEl.textContent = String(filtered.length);
    uiState.usersPage = renderRbacPagination(
        'rbac-users-pagination-info',
        'rbac-users-pagination-controls',
        filtered.length,
        uiState.usersPage,
        uiState.usersPerPage,
        'akun',
        'goToUsersPage'
    );

    if (!tbody) return;
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-8 text-center text-xs text-slate-400">Tidak ada akun user yang cocok dengan filter saat ini.</td></tr>';
        return;
    }

    const canManageUsers = can(state.user, state.roles, 'user.manage');
    const startIdx = (uiState.usersPage - 1) * uiState.usersPerPage;
    const pageUsers = filtered.slice(startIdx, startIdx + uiState.usersPerPage);

    tbody.innerHTML = pageUsers.map((u) => {
        const role = findRoleForUser(u, state.roles);
        const overrideCount = Object.keys(u.overrides || {}).length;
        const isSelf = state.user && state.user.id === u.id;
        return `
            <tr class="hover:bg-slate-50/70 ${u.is_active ? '' : 'opacity-60 bg-slate-50/50'}">
                <td class="px-4 py-3">
                    <div class="font-extrabold text-slate-800 flex items-center gap-1.5">
                        <span>${escapeHtml(u.name)}</span>
                        ${isSelf ? '<span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-blue-100 text-[#003B73]">Anda</span>' : ''}
                    </div>
                    <div class="font-mono text-[11px] text-slate-500">${escapeHtml(u.email)}</div>
                </td>
                <td class="px-4 py-3 whitespace-nowrap">
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${role?.badge_class || 'bg-slate-100 text-slate-700 border-slate-200'}">
                        ${escapeHtml(role?.name || 'Tanpa Role')}
                    </span>
                </td>
                <td class="px-4 py-3 text-center whitespace-nowrap">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${u.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}">
                        ${u.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                </td>
                <td class="px-4 py-3 text-center whitespace-nowrap">
                    <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${overrideCount > 0 ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-slate-100 text-slate-500'}">
                        ${overrideCount} override
                    </span>
                </td>
                <td class="px-4 py-3 text-right whitespace-nowrap space-x-1">
                    ${canManageUsers ? `
                        <button type="button" onclick="window.KawanRbac.openOverrideModal('${escapeHtml(u.id)}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 cursor-pointer">Override</button>
                        <button type="button" onclick="window.KawanRbac.openUserModal('${escapeHtml(u.id)}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-[#003B73] bg-blue-50 hover:bg-blue-100 border border-blue-200 cursor-pointer">Edit</button>
                        <button type="button" onclick="window.KawanRbac.toggleUser('${escapeHtml(u.id)}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 cursor-pointer">${u.is_active ? 'Nonaktifkan' : 'Aktifkan'}</button>
                        <button type="button" onclick="window.KawanRbac.removeUser('${escapeHtml(u.id)}')" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer">Hapus</button>
                    ` : '<span class="text-[11px] text-slate-400">Hanya Lihat</span>'}
                </td>
            </tr>`;
    }).join('');
}

function renderRoleMatrix(state) {
    const roleListEl = document.getElementById('rbac-role-list');
    const matrixEl = document.getElementById('rbac-role-matrix-body');
    const titleEl = document.getElementById('rbac-selected-role-title');
    if (!roleListEl || !matrixEl) return;

    const roles = state.roles;
    if (!roles.some((r) => r.id === uiState.selectedRoleId) && roles.length > 0) {
        uiState.selectedRoleId = roles[0].id;
    }
    const selected = roles.find((r) => r.id === uiState.selectedRoleId) || roles[0];
    const canManageRoles = can(state.user, state.roles, 'role.manage');

    roleListEl.innerHTML = roles.map((r) => {
        const isSel = selected && r.id === selected.id;
        const userCount = state.users.filter((u) => u.role_id === r.id).length;
        return `
            <div class="p-3 rounded-xl border transition-all ${isSel ? 'border-[#003B73] bg-blue-50/50 shadow-2xs' : 'border-slate-200 bg-white hover:border-slate-300'}">
                <div class="flex items-start justify-between gap-2">
                    <button type="button" onclick="window.KawanRbac.selectRole('${escapeHtml(r.id)}')" class="text-left min-w-0 flex-1 cursor-pointer">
                        <div class="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                            <span>${escapeHtml(r.name)}</span>
                            ${r.is_super_admin ? '<span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-[#003B73] text-white">FULL</span>' : ''}
                        </div>
                        <div class="text-[11px] text-slate-500 mt-0.5">${userCount} akun · ${(r.permissions || []).length} izin</div>
                    </button>
                    ${canManageRoles ? `
                        <div class="flex items-center gap-1 shrink-0">
                            <button type="button" title="Duplikat Role" onclick="window.KawanRbac.duplicateRole('${escapeHtml(r.id)}')" class="p-1 rounded-lg text-slate-500 hover:text-[#003B73] hover:bg-white cursor-pointer text-[11px] font-bold">Salin</button>
                            <button type="button" title="Edit Role" onclick="window.KawanRbac.openRoleModal('${escapeHtml(r.id)}')" class="p-1 rounded-lg text-slate-500 hover:text-[#003B73] hover:bg-white cursor-pointer text-[11px] font-bold">Edit</button>
                            ${!r.is_super_admin ? `<button type="button" title="Hapus Role" onclick="window.KawanRbac.removeRole('${escapeHtml(r.id)}')" class="p-1 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer text-[11px] font-bold">Hapus</button>` : ''}
                        </div>
                    ` : ''}
                </div>
            </div>`;
    }).join('');

    if (!selected) return;
    if (titleEl) {
        titleEl.innerHTML = `
            <span class="font-extrabold text-slate-800">${escapeHtml(selected.name)}</span>
            <span class="text-xs font-normal text-slate-500 block mt-0.5">${escapeHtml(selected.description || '')}</span>
        `;
    }

    const locked = Boolean(selected.is_super_admin) || !canManageRoles;

    matrixEl.innerHTML = PERMISSION_MODULES.map((mod) => {
        const modKeys = mod.permissions.map((p) => p.key);
        const allChecked = selected.is_super_admin || modKeys.every((k) => (selected.permissions || []).includes(k));

        return `
            <div class="rounded-xl border border-slate-200 overflow-hidden">
                <div class="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                    <span class="text-xs font-extrabold text-slate-700">${escapeHtml(mod.name)}</span>
                    ${!locked ? `
                        <button type="button"
                                onclick="window.KawanRbac.toggleModule('${escapeHtml(selected.id)}', '${escapeHtml(mod.id)}', ${!allChecked})"
                                class="text-[11px] font-bold text-[#003B73] hover:underline cursor-pointer">
                            ${allChecked ? 'Kosongkan Modul' : 'Pilih Semua Modul'}
                        </button>
                    ` : '<span class="text-[10px] font-bold text-slate-400">Terkunci (Super Admin)</span>'}
                </div>
                <div class="divide-y divide-slate-100 bg-white">
                    ${mod.permissions.map((p) => {
                        const checked = selected.is_super_admin || (selected.permissions || []).includes(p.key);
                        return `
                            <label class="flex items-start gap-3 px-4 py-2.5 ${locked ? 'opacity-75 cursor-not-allowed' : 'hover:bg-blue-50/30 cursor-pointer'}">
                                <input type="checkbox"
                                       ${checked ? 'checked' : ''}
                                       ${locked ? 'disabled' : ''}
                                       onchange="window.KawanRbac.toggleRolePerm('${escapeHtml(selected.id)}', '${escapeHtml(p.key)}', this.checked)"
                                       class="mt-0.5 rounded border-slate-300 text-[#003B73] focus:ring-[#003B73]" />
                                <span class="min-w-0 flex-1">
                                    <span class="block text-xs font-bold text-slate-800">${escapeHtml(p.label)} <code class="ml-1 text-[10px] font-mono text-slate-400">${escapeHtml(p.key)}</code></span>
                                    <span class="block text-[11px] text-slate-500">${escapeHtml(p.description)}</span>
                                </span>
                            </label>`;
                    }).join('')}
                </div>
            </div>`;
    }).join('');
}

function renderAuditLogs(state) {
    const tbody = document.getElementById('rbac-audit-tbody');
    const countEl = document.getElementById('rbac-audit-count');
    const q = String(document.getElementById('rbac-audit-search')?.value || '').trim().toLowerCase();
    const actionFilter = String(document.getElementById('rbac-audit-filter-action')?.value || 'all');

    const logs = (state.auditLogs || []).filter((l) => {
        const act = String(l.action || '').toLowerCase();
        if (actionFilter === 'auth' && !act.includes('login') && !act.includes('logout')) return false;
        if (actionFilter === 'role' && !act.includes('role') && !act.includes('matriks')) return false;
        if (actionFilter === 'user' && !act.includes('user') && !act.includes('override')) return false;
        if (actionFilter === 'reset' && !act.includes('reset')) return false;
        if (q) {
            const hay = `${l.actor_name || ''} ${l.actor_email || ''} ${l.action || ''} ${l.target || ''} ${l.detail || ''}`.toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    if (countEl) countEl.textContent = String(logs.length);
    uiState.auditPage = renderRbacPagination(
        'rbac-audit-pagination-info',
        'rbac-audit-pagination-controls',
        logs.length,
        uiState.auditPage,
        uiState.auditPerPage,
        'aktivitas',
        'goToAuditPage'
    );

    if (!tbody) return;
    if (logs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="px-4 py-8 text-center text-xs text-slate-400">Tidak ada catatan aktivitas RBAC yang cocok.</td></tr>';
        return;
    }

    const startIdx = (uiState.auditPage - 1) * uiState.auditPerPage;
    const pageLogs = logs.slice(startIdx, startIdx + uiState.auditPerPage);

    tbody.innerHTML = pageLogs.map((l) => `
        <tr class="hover:bg-slate-50/70 text-xs">
            <td class="px-4 py-2.5 whitespace-nowrap text-slate-500">${escapeHtml(formatWib(l.timestamp_wib))}</td>
            <td class="px-4 py-2.5 whitespace-nowrap">
                <div class="font-bold text-slate-800">${escapeHtml(l.actor_name)}</div>
                <div class="font-mono text-[10px] text-slate-400">${escapeHtml(l.actor_email)}</div>
            </td>
            <td class="px-4 py-2.5 whitespace-nowrap font-bold text-[#003B73]">${escapeHtml(l.action)}</td>
            <td class="px-4 py-2.5 text-slate-600">
                <span class="font-semibold text-slate-700">${escapeHtml(l.target)}</span> — ${escapeHtml(l.detail)}
            </td>
        </tr>`).join('');
}

function refreshAll() {
    const state = listRbacState();
    syncLoginGate(state);
    renderHeaderAndSidebarProfile(state);
    applyDomPermissions(state);
    enforceActiveSectionAccess(state);
    if (state.authenticated) {
        renderUserTable(state);
        renderRoleMatrix(state);
        renderAuditLogs(state);
    }
}

/**
 * Bungkus window.switchAdminSection agar akses langsung ke tab terlarang (#keluhan dll.) terblokir otomatis.
 */
function installSectionGuard() {
    if (typeof window === 'undefined') return;

    if (typeof window.switchAdminSection === 'function' && !window.switchAdminSection.__kawanRbacWrapped) {
        const origSwitch = window.switchAdminSection;
        const guarded = function (sectionKey) {
            const ctx = getActiveContext();
            const req = SECTION_PERMISSION_MAP[sectionKey];
            if (ctx.authenticated && req && !canAny(ctx.user, ctx.roles, req)) {
                toast('Akses dibatasi: akun Anda tidak memiliki izin untuk membuka halaman tersebut.');
                const fallback = findFirstAllowedSection(ctx);
                if (fallback && fallback !== sectionKey) {
                    const fbRes = origSwitch.call(this, fallback);
                    applyDomPermissions(ctx);
                    return fbRes;
                }
                const deniedBox = document.getElementById('kawan-rbac-access-denied');
                document.querySelectorAll('.admin-section').forEach((s) => s.classList.add('hidden'));
                if (deniedBox) deniedBox.classList.remove('hidden');
                applyDomPermissions(ctx);
                return;
            }
            const deniedBox = document.getElementById('kawan-rbac-access-denied');
            if (deniedBox) deniedBox.classList.add('hidden');
            const res = origSwitch.call(this, sectionKey);
            applyDomPermissions(ctx);
            if (sectionKey === 'akses-akun') {
                refreshAll();
            }
            return res;
        };
        guarded.__kawanRbacWrapped = true;
        window.switchAdminSection = guarded;
    }

    if (typeof window.switchSurveysSubTab === 'function' && !window.switchSurveysSubTab.__kawanRbacWrapped) {
        const origSubSwitch = window.switchSurveysSubTab;
        const guardedSub = function (subTab) {
            const ctx = getActiveContext();
            if (subTab === 'csi' && ctx.authenticated && !can(ctx.user, ctx.roles, 'dashboard.view')) {
                toast('Akses dibatasi: izin Dashboard & CSI (dashboard.view) tidak aktif pada akun ini.');
                return origSubSwitch.call(this, 'recap');
            }
            return origSubSwitch.call(this, subTab);
        };
        guardedSub.__kawanRbacWrapped = true;
        window.switchSurveysSubTab = guardedSub;
    }
}

const KawanRbac = {
    can: hasPermission,
    canAny: hasAnyPermission,
    refresh: refreshAll,

    quickFillDemo(email) {
        const acc = DEMO_ACCOUNTS_QUICK_FILL.find((a) => a.email === email);
        if (!acc) return;
        const emailEl = document.getElementById('rbac-login-email');
        const passEl = document.getElementById('rbac-login-password');
        if (emailEl) emailEl.value = acc.email;
        if (passEl) passEl.value = acc.demoPassword;
    },

    submitLogin(event) {
        event.preventDefault();
        const errEl = document.getElementById('rbac-login-error');
        const email = document.getElementById('rbac-login-email')?.value || '';
        const password = document.getElementById('rbac-login-password')?.value || '';
        if (errEl) {
            errEl.classList.add('hidden');
            errEl.textContent = '';
        }
        try {
            const { user, role } = login(email, password);
            refreshAll();
            toast(`Selamat datang, ${user.name} (${role.name}).`);
        } catch (err) {
            if (errEl) {
                errEl.textContent = err.message;
                errEl.classList.remove('hidden');
            }
        }
    },

    logout() {
        logout();
        window.location.replace('/admin/login');
    },

    switchSubTab(subTab) {
        uiState.activeSubTab = subTab;
        ['users', 'roles', 'audit'].forEach((t) => {
            const panel = document.getElementById(`rbac-subpanel-${t}`);
            const btn = document.getElementById(`rbac-subtab-${t}`);
            const active = t === subTab;
            if (panel) panel.classList.toggle('hidden', !active);
            if (btn) {
                btn.className = active
                    ? 'px-4 py-2 rounded-xl text-xs font-extrabold bg-[#003B73] text-white shadow-xs cursor-pointer transition-all'
                    : 'px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 cursor-pointer transition-all';
            }
        });
        refreshAll();
    },

    selectRole(roleId) {
        uiState.selectedRoleId = roleId;
        refreshAll();
    },

    onUsersFilterChange() {
        uiState.usersPage = 1;
        refreshAll();
    },

    onUsersPerPageChange() {
        const val = parseInt(document.getElementById('rbac-users-per-page')?.value || '10', 10);
        uiState.usersPerPage = Number.isFinite(val) && val > 0 ? val : 10;
        uiState.usersPage = 1;
        refreshAll();
    },

    goToUsersPage(page) {
        uiState.usersPage = Math.max(1, parseInt(page, 10) || 1);
        refreshAll();
    },

    onAuditFilterChange() {
        uiState.auditPage = 1;
        refreshAll();
    },

    onAuditPerPageChange() {
        const val = parseInt(document.getElementById('rbac-audit-per-page')?.value || '10', 10);
        uiState.auditPerPage = Number.isFinite(val) && val > 0 ? val : 10;
        uiState.auditPage = 1;
        refreshAll();
    },

    goToAuditPage(page) {
        uiState.auditPage = Math.max(1, parseInt(page, 10) || 1);
        refreshAll();
    },

    openUserModal(userId = '') {
        const modal = document.getElementById('kawan-rbac-user-modal');
        const roleSelect = document.getElementById('rbac-user-role');
        const state = listRbacState();
        if (roleSelect) {
            roleSelect.innerHTML = state.roles.map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.name)}</option>`).join('');
        }
        const target = userId ? state.users.find((u) => u.id === userId) : null;
        document.getElementById('rbac-user-id').value = target?.id || '';
        document.getElementById('rbac-user-name').value = target?.name || '';
        document.getElementById('rbac-user-email').value = target?.email || '';
        document.getElementById('rbac-user-password').value = '';
        document.getElementById('rbac-user-password').required = !target;
        if (roleSelect && target?.role_id) roleSelect.value = target.role_id;
        document.getElementById('rbac-user-active').checked = target ? Boolean(target.is_active) : true;
        document.getElementById('rbac-user-modal-title').textContent = target ? 'Edit Akun User' : 'Tambah Akun User';

        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }
    },

    closeUserModal() {
        const modal = document.getElementById('kawan-rbac-user-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    },

    submitUserModal(event) {
        event.preventDefault();
        const id = document.getElementById('rbac-user-id')?.value || '';
        const payload = {
            name: document.getElementById('rbac-user-name')?.value || '',
            email: document.getElementById('rbac-user-email')?.value || '',
            password: document.getElementById('rbac-user-password')?.value || '',
            role_id: document.getElementById('rbac-user-role')?.value || '',
            is_active: Boolean(document.getElementById('rbac-user-active')?.checked),
        };
        try {
            if (id) updateUser(id, payload);
            else createUser(payload);
            this.closeUserModal();
            refreshAll();
            toast(id ? 'Akun user diperbarui.' : 'Akun user baru berhasil ditambahkan.');
        } catch (err) {
            toast(err.message);
        }
    },

    toggleUser(userId) {
        try {
            toggleUserActive(userId);
            refreshAll();
            toast('Status aktif akun user diperbarui.');
        } catch (err) {
            toast(err.message);
        }
    },

    removeUser(userId) {
        if (!window.confirm('Hapus akun user ini?')) return;
        try {
            deleteUser(userId);
            refreshAll();
            toast('Akun user berhasil dihapus.');
        } catch (err) {
            toast(err.message);
        }
    },

    openOverrideModal(userId) {
        const state = listRbacState();
        const user = state.users.find((u) => u.id === userId);
        if (!user) return;
        uiState.overrideUserId = userId;

        const role = findRoleForUser(user, state.roles);
        const isSuperAdminUser = Boolean(role && role.is_super_admin);
        const titleEl = document.getElementById('rbac-override-subtitle');
        if (titleEl) {
            titleEl.textContent = `${user.name} (${user.email}) · Role: ${role?.name || '-'}`;
        }

        const container = document.getElementById('rbac-override-list');
        if (container) {
            const superNotice = isSuperAdminUser
                ? `<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                       <strong>Info Anti-Lockout:</strong> Akun ini menggunakan role <strong>Super Admin</strong> yang selalu memiliki akses penuh. Override <em>Izinkan/Tolak</em> hanya berlaku pada akun dengan role non-Super Admin (seperti Admin QA/QC, PIC Proyek, atau Viewer).
                   </div>`
                : '';

            container.innerHTML = superNotice + PERMISSION_MODULES.map((mod) => `
                <div class="rounded-xl border border-slate-200 overflow-hidden">
                    <div class="px-3.5 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        ${escapeHtml(mod.name)}
                    </div>
                    <div class="divide-y divide-slate-100">
                        ${mod.permissions.map((p) => {
                            const cur = (user.overrides && user.overrides[p.key]) || 'inherit';
                            const roleDefault = resolvePermission({ ...user, overrides: {} }, state.roles, p.key).allowed;
                            return `
                                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 text-xs ${isSuperAdminUser ? 'opacity-60' : ''}">
                                    <div class="min-w-0">
                                        <div class="font-bold text-slate-800">${escapeHtml(p.label)}</div>
                                        <div class="text-[11px] text-slate-400">Default Role: <strong>${roleDefault ? 'Izinkan' : 'Tolak'}</strong></div>
                                    </div>
                                    <select data-override-perm="${escapeHtml(p.key)}"
                                            ${isSuperAdminUser ? 'disabled' : ''}
                                            class="h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 ${isSuperAdminUser ? 'cursor-not-allowed' : 'cursor-pointer'}">
                                        <option value="inherit" ${cur === 'inherit' ? 'selected' : ''}>Ikuti Role</option>
                                        <option value="allow" ${cur === 'allow' ? 'selected' : ''}>Izinkan (Override)</option>
                                        <option value="deny" ${cur === 'deny' ? 'selected' : ''}>Tolak (Override)</option>
                                    </select>
                                </div>`;
                        }).join('')}
                    </div>
                </div>`).join('');
        }

        const modal = document.getElementById('kawan-rbac-override-modal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }
    },

    closeOverrideModal() {
        const modal = document.getElementById('kawan-rbac-override-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
        uiState.overrideUserId = null;
    },

    saveOverrides() {
        if (!uiState.overrideUserId) return;
        const selects = document.querySelectorAll('#rbac-override-list select[data-override-perm]');
        const map = {};
        selects.forEach((sel) => {
            const key = sel.getAttribute('data-override-perm');
            if (sel.value === 'allow' || sel.value === 'deny') {
                map[key] = sel.value;
            }
        });
        try {
            saveUserOverrides(uiState.overrideUserId, map);
            this.closeOverrideModal();
            refreshAll();
            toast('Override hak akses akun berhasil disimpan.');
        } catch (err) {
            toast(err.message);
        }
    },

    openRoleModal(roleId = '') {
        const state = listRbacState();
        const target = roleId ? state.roles.find((r) => r.id === roleId) : null;
        document.getElementById('rbac-role-id').value = target?.id || '';
        document.getElementById('rbac-role-name').value = target?.name || '';
        document.getElementById('rbac-role-description').value = target?.description || '';
        document.getElementById('rbac-role-modal-title').textContent = target ? 'Edit Role' : 'Tambah Role Baru';

        const modal = document.getElementById('kawan-rbac-role-modal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }
    },

    closeRoleModal() {
        const modal = document.getElementById('kawan-rbac-role-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    },

    submitRoleModal(event) {
        event.preventDefault();
        const id = document.getElementById('rbac-role-id')?.value || '';
        const name = document.getElementById('rbac-role-name')?.value || '';
        const description = document.getElementById('rbac-role-description')?.value || '';
        try {
            if (id) {
                updateRole(id, { name, description });
            } else {
                const created = createRole({ name, description, permissions: ['dashboard.view'] });
                uiState.selectedRoleId = created.id;
            }
            this.closeRoleModal();
            refreshAll();
            toast(id ? 'Role diperbarui.' : 'Role baru berhasil dibuat.');
        } catch (err) {
            toast(err.message);
        }
    },

    duplicateRole(roleId) {
        try {
            const copy = duplicateRole(roleId);
            uiState.selectedRoleId = copy.id;
            refreshAll();
            toast(`Role diduplikasi menjadi "${copy.name}".`);
        } catch (err) {
            toast(err.message);
        }
    },

    removeRole(roleId) {
        if (!window.confirm('Hapus role ini?')) return;
        try {
            deleteRole(roleId);
            refreshAll();
            toast('Role berhasil dihapus.');
        } catch (err) {
            toast(err.message);
        }
    },

    toggleRolePerm(roleId, permKey, checked) {
        try {
            toggleRolePermission(roleId, permKey, checked);
            refreshAll();
        } catch (err) {
            toast(err.message);
            refreshAll();
        }
    },

    toggleModule(roleId, moduleId, selectAll) {
        try {
            toggleRoleModulePermissions(roleId, moduleId, selectAll);
            refreshAll();
        } catch (err) {
            toast(err.message);
        }
    },

    resetDefault() {
        if (!window.confirm('Reset seluruh Role, Akun Demo, Override, dan Log RBAC ke kondisi awal?')) return;
        try {
            resetPrototypeRbac();
            refreshAll();
            toast('Data RBAC prototipe berhasil direset ke default.');
        } catch (err) {
            toast(err.message);
        }
    },
};

if (typeof window !== 'undefined') {
    window.KawanRbac = KawanRbac;

    // Compatibility bridge lengkap untuk caller lama window.LrsAuth di admin-portal.js & modul lainnya
    window.LrsAuth = Object.assign(window.LrsAuth || {}, {
        requireAuth: () => getActiveContext().authenticated,
        can: (perm) => hasPermission(perm),
        assertPermission: (perm, customMsg) => {
            if (hasPermission(perm)) return true;
            toast(customMsg || `Akses dibatasi: akun Anda tidak memiliki izin (${perm}).`);
            return false;
        },
        getCurrentUser: () => {
            const ctx = getActiveContext();
            if (!ctx.authenticated || !ctx.user) return null;
            return {
                id: ctx.user.id,
                name: ctx.user.name,
                email: ctx.user.email,
                role: ctx.role?.id || ctx.user.role_id,
                role_name: ctx.role?.name || '-',
                is_super_admin: Boolean(ctx.role?.is_super_admin),
            };
        },
        logout: () => KawanRbac.logout(),
        applyPermissions: () => {
            const ctx = getActiveContext();
            applyDomPermissions(ctx);
        },
        renderAdminUserProfileUi: () => {
            const ctx = getActiveContext();
            renderHeaderAndSidebarProfile(ctx);
        },
    });

    const boot = () => {
        installSectionGuard();
        refreshAll();
        window.addEventListener('hashchange', () => {
            installSectionGuard();
            refreshAll();
        });
        subscribeCrossTabSync(() => {
            refreshAll();
        });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
}
