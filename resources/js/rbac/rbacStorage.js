/**
 * KAWAN LRS — Adapter Storage RBAC (localStorage + Cross-Tab Sync)
 * Terisolasi agar di masa depan mudah diganti ke Laravel REST API / Database
 * tanpa mengubah rbacService.js maupun rbacController.js.
 */

import {
    RBAC_MAX_AUDIT_LOGS,
    RBAC_STORAGE_KEYS,
    buildDefaultRoles,
    buildDefaultUsers,
} from './config.js';

function readJson(key, fallback) {
    if (typeof localStorage === 'undefined') return fallback;
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return parsed ?? fallback;
    } catch (_) {
        return fallback;
    }
}

function writeJson(key, value) {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
}

export function ensureRbacSeeded() {
    if (typeof localStorage === 'undefined') return;
    const roles = readJson(RBAC_STORAGE_KEYS.ROLES, null);
    const users = readJson(RBAC_STORAGE_KEYS.USERS, null);

    if (!Array.isArray(roles) || roles.length === 0) {
        writeJson(RBAC_STORAGE_KEYS.ROLES, buildDefaultRoles());
    }
    if (!Array.isArray(users) || users.length === 0) {
        writeJson(RBAC_STORAGE_KEYS.USERS, buildDefaultUsers());
    }
    if (!Array.isArray(readJson(RBAC_STORAGE_KEYS.AUDIT_LOGS, null))) {
        writeJson(RBAC_STORAGE_KEYS.AUDIT_LOGS, []);
    }
    localStorage.setItem(RBAC_STORAGE_KEYS.SEEDED, 'true');
}

export function getRoles() {
    ensureRbacSeeded();
    const list = readJson(RBAC_STORAGE_KEYS.ROLES, []);
    return Array.isArray(list) ? list : [];
}

export function saveRoles(roles) {
    writeJson(RBAC_STORAGE_KEYS.ROLES, Array.isArray(roles) ? roles : []);
}

export function getUsers() {
    ensureRbacSeeded();
    const list = readJson(RBAC_STORAGE_KEYS.USERS, []);
    return Array.isArray(list) ? list : [];
}

export function saveUsers(users) {
    writeJson(RBAC_STORAGE_KEYS.USERS, Array.isArray(users) ? users : []);
}

export function getSession() {
    const sess = readJson(RBAC_STORAGE_KEYS.SESSION, null);
    return sess && typeof sess === 'object' && sess.user_id ? sess : null;
}

export function saveSession(session) {
    if (!session) {
        clearSession();
        return;
    }
    writeJson(RBAC_STORAGE_KEYS.SESSION, session);
}

export function clearSession() {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(RBAC_STORAGE_KEYS.SESSION);
}

export function getAuditLogs() {
    ensureRbacSeeded();
    const logs = readJson(RBAC_STORAGE_KEYS.AUDIT_LOGS, []);
    return Array.isArray(logs) ? logs : [];
}

export function appendAuditLog(entry) {
    const logs = getAuditLogs();
    logs.unshift(entry);
    if (logs.length > RBAC_MAX_AUDIT_LOGS) {
        logs.length = RBAC_MAX_AUDIT_LOGS;
    }
    writeJson(RBAC_STORAGE_KEYS.AUDIT_LOGS, logs);
    return logs;
}

export function resetAllRbacStorage() {
    writeJson(RBAC_STORAGE_KEYS.ROLES, buildDefaultRoles());
    writeJson(RBAC_STORAGE_KEYS.USERS, buildDefaultUsers());
    writeJson(RBAC_STORAGE_KEYS.AUDIT_LOGS, []);
}

/**
 * Subscribe perubahan lintas tab browser (storage event)
 */
export function subscribeCrossTabSync(onChange) {
    if (typeof window === 'undefined') return () => {};
    const watched = new Set(Object.values(RBAC_STORAGE_KEYS));
    const handler = (event) => {
        if (!event || !event.key || watched.has(event.key)) {
            onChange(event?.key || null);
        }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
}
