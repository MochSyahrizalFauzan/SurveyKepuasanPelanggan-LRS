/**
 * PT Len Railway Systems — Simulasi Autentikasi, RBAC (Segregation of Duties) & Reset Sandi OTP
 * Penyimpanan lokal prototipe:
 * - localStorage: lrs_admin_users, lrs_remember_session, lrs_admin_audit_logs
 * - sessionStorage: lrs_auth_session, lrs_pwd_reset_token
 */
(function () {
    'use strict';

    if (window.LrsAuth) return;

    const USERS_KEY = 'lrs_admin_users';
    const SESSION_KEY = 'lrs_auth_session';
    const REMEMBER_KEY = 'lrs_remember_session';
    const OTP_SESSION_KEY = 'lrs_pwd_reset_token';
    const AUDIT_KEY = 'lrs_admin_audit_logs';
    const REMEMBER_TTL_MS = 7 * 24 * 60 * 60 * 1000;
    const OTP_TTL_MS = 5 * 60 * 1000;

    const ROLE_DEFINITIONS = {
        super_admin: {
            code: 'super_admin',
            label: 'Super Admin (QA & SMAP)',
            shortLabel: 'Super Admin',
            badgeClass: 'bg-blue-50 text-[#003B73] border-blue-200',
            summary: 'Akses penuh seluruh modul, konfigurasi keamanan, dan manajemen data simulasi.',
            permissions: ['*']
        },
        management_rep: {
            code: 'management_rep',
            label: 'Management Representative (ISO)',
            shortLabel: 'Management Rep',
            badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            summary: 'Pemantauan eksekutif, audit log, ekspor laporan, serta edit metadata survei (tanpa ubah pengaturan sistem/demo).',
            permissions: [
                'dashboard.view',
                'surveys.view',
                'surveys.edit_metadata',
                'complaints.view',
                'qr.view',
                'projects.view',
                'audit.view',
                'reports.export'
            ]
        },
        pic_handler: {
            code: 'pic_handler',
            label: 'PIC Keluhan & Proyek',
            shortLabel: 'PIC Keluhan & Proyek',
            badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
            summary: 'Kelola tindak lanjut CAPA keluhan dan buat/perpanjang QR; akses proyek hanya-baca.',
            permissions: [
                'dashboard.view',
                'surveys.view',
                'complaints.view',
                'complaints.manage',
                'qr.view',
                'qr.create',
                'projects.view',
                'reports.export'
            ]
        },
        auditor_iso: {
            code: 'auditor_iso',
            label: 'Auditor Internal / Eksternal',
            shortLabel: 'Auditor ISO',
            badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            summary: 'Akses read-only untuk pemantauan CSI, rekap survei, keluhan, jejak audit, dan ekspor laporan.',
            permissions: [
                'dashboard.view',
                'surveys.view',
                'complaints.view',
                'audit.view',
                'reports.export'
            ]
        }
    };

    function nowWibIso(dateInput) {
        const d = dateInput ? new Date(dateInput) : new Date();
        const safeMs = Number.isNaN(d.getTime()) ? Date.now() : d.getTime();
        const wib = new Date(safeMs + 7 * 3600000);
        const pad = (n) => String(n).padStart(2, '0');
        return `${wib.getUTCFullYear()}-${pad(wib.getUTCMonth() + 1)}-${pad(wib.getUTCDate())}T${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())}:${pad(wib.getUTCSeconds())}+07:00`;
    }

    /**
     * Hash deterministik sinkron untuk simulasi penyimpanan kata sandi prototipe (tanpa plaintext mentah).
     */
    function hashPassword(raw) {
        const str = `PTLRS_SALT_V1::${String(raw || '')}`;
        let h1 = 0x811c9dc5;
        let h2 = 0x9e3779b9;
        for (let i = 0; i < str.length; i++) {
            const c = str.charCodeAt(i);
            h1 ^= c;
            h1 = Math.imul(h1, 0x01000193);
            h2 ^= c + (i << 1);
            h2 = Math.imul(h2, 0x85ebca6b);
        }
        const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
        const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
        return `lrs1$${hex1}${hex2}`;
    }

    function buildDefaultUsers() {
        return [
            {
                id: 'usr-qa-01',
                name: 'Rendra Pratama, S.T.',
                email: 'qa.admin@lrs.co.id',
                password_hash: hashPassword('LrsSmap#2026'),
                demo_hint: 'LrsSmap#2026',
                role: 'super_admin',
                department: 'Quality Assurance & SMAP',
                is_active: true,
                created_at: '2026-01-05T08:00:00+07:00'
            },
            {
                id: 'usr-mr-02',
                name: 'Ir. Ratna Sari Dewi',
                email: 'mr.iso@lrs.co.id',
                password_hash: hashPassword('LrsIso#2026'),
                demo_hint: 'LrsIso#2026',
                role: 'management_rep',
                department: 'Management Representative ISO 9001',
                is_active: true,
                created_at: '2026-01-05T08:05:00+07:00'
            },
            {
                id: 'usr-pic-03',
                name: 'Budi Santoso, Dipl.Eng.',
                email: 'pic.layanan@lrs.co.id',
                password_hash: hashPassword('LrsPic#2026'),
                demo_hint: 'LrsPic#2026',
                role: 'pic_handler',
                department: 'Operasi Proyek & Layanan Klien',
                is_active: true,
                created_at: '2026-01-05T08:10:00+07:00'
            },
            {
                id: 'usr-aud-04',
                name: 'Drs. Hendra Wijaya, CISA',
                email: 'auditor.iso@lrs.co.id',
                password_hash: hashPassword('LrsAudit#2026'),
                demo_hint: 'LrsAudit#2026',
                role: 'auditor_iso',
                department: 'Audit Mutu & Kepatuhan Eksternal',
                is_active: true,
                created_at: '2026-01-05T08:15:00+07:00'
            }
        ];
    }

    function ensureUsersSeeded() {
        try {
            const raw = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
            if (Array.isArray(raw) && raw.length > 0) {
                return raw;
            }
        } catch (e) {}

        const defaults = buildDefaultUsers();
        try {
            localStorage.setItem(USERS_KEY, JSON.stringify(defaults));
        } catch (e) {}
        return defaults;
    }

    function saveUsers(users) {
        try {
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            return true;
        } catch (e) {
            return false;
        }
    }

    function getUsers() {
        return ensureUsersSeeded();
    }

    function getRoleMeta(roleCode) {
        return ROLE_DEFINITIONS[roleCode] || ROLE_DEFINITIONS.auditor_iso;
    }

    function getClientIp() {
        if (window.LRSRateLimiter && typeof window.LRSRateLimiter.getClientIp === 'function') {
            return window.LRSRateLimiter.getClientIp();
        }
        try {
            const meta = document.querySelector('meta[name="lrs-client-ip"]');
            if (meta && meta.content) return String(meta.content).trim();
        } catch (_) {}
        return '127.0.0.1';
    }

    function recordAuthAudit(action, targetRef, reason, actorName, changes) {
        const entry = {
            id: `AUD-${Date.now()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
            timestamp: nowWibIso(),
            actor: actorName || 'Pengguna Portal Admin',
            module: 'Keamanan',
            action,
            target_ref: targetRef || 'SYSTEM',
            reason: reason || '-',
            changes: Array.isArray(changes) ? changes : []
        };

        if (window.LrsAuditLog && typeof window.LrsAuditLog.record === 'function') {
            window.LrsAuditLog.record(entry);
            return entry;
        }

        try {
            const raw = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
            const list = Array.isArray(raw) ? raw : [];
            list.unshift(entry);
            localStorage.setItem(AUDIT_KEY, JSON.stringify(list));
        } catch (e) {}
        return entry;
    }

    function buildSessionObject(user, remember) {
        const roleMeta = getRoleMeta(user.role);
        const nowMs = Date.now();
        return {
            user_id: user.id,
            name: user.name,
            email: user.email,
            role: roleMeta.code,
            role_label: roleMeta.label,
            role_short: roleMeta.shortLabel,
            role_badge_class: roleMeta.badgeClass,
            department: user.department || '',
            permissions: roleMeta.permissions.slice(),
            ip: getClientIp(),
            remember: Boolean(remember),
            logged_in_at: nowWibIso(nowMs),
            expires_at_ms: remember ? (nowMs + REMEMBER_TTL_MS) : (nowMs + 12 * 60 * 60 * 1000)
        };
    }

    function getSession() {
        try {
            const rawSess = sessionStorage.getItem(SESSION_KEY);
            if (rawSess) {
                const parsed = JSON.parse(rawSess);
                if (parsed && parsed.user_id && parsed.role) {
                    if (!parsed.expires_at_ms || Number(parsed.expires_at_ms) > Date.now()) {
                        return parsed;
                    }
                    sessionStorage.removeItem(SESSION_KEY);
                }
            }
        } catch (e) {}

        try {
            const rawRem = localStorage.getItem(REMEMBER_KEY);
            if (rawRem) {
                const parsedRem = JSON.parse(rawRem);
                if (parsedRem && parsedRem.user_id && parsedRem.role) {
                    if (!parsedRem.expires_at_ms || Number(parsedRem.expires_at_ms) > Date.now()) {
                        try {
                            sessionStorage.setItem(SESSION_KEY, JSON.stringify(parsedRem));
                        } catch (_) {}
                        return parsedRem;
                    }
                    localStorage.removeItem(REMEMBER_KEY);
                }
            }
        } catch (e) {}

        return null;
    }

    function getCurrentUser() {
        return getSession();
    }

    function isAuthenticated() {
        return Boolean(getSession());
    }

    function isAuthPublicRoute(pathname) {
        const p = String(pathname || (typeof window !== 'undefined' && window.location ? window.location.pathname : '') || '').toLowerCase();
        return p.includes('/admin/login') || p.includes('/admin/forgot-password');
    }

    function requireAuth(options) {
        const opts = options || {};
        if (isAuthPublicRoute(opts.pathname)) {
            return true;
        }
        const session = getSession();
        if (session) {
            return true;
        }

        if (opts.noRedirect) {
            return false;
        }

        try {
            const currentPath = `${window.location.pathname || '/admin'}${window.location.search || ''}${window.location.hash || ''}`;
            const loginUrl = `/admin/login?redirect=${encodeURIComponent(currentPath)}`;
            window.location.replace(loginUrl);
        } catch (e) {
            window.location.href = '/admin/login';
        }
        return false;
    }

    function can(permission) {
        const session = getSession();
        if (!session) return false;
        const roleMeta = getRoleMeta(session.role);
        const perms = Array.isArray(roleMeta.permissions) ? roleMeta.permissions : [];
        if (perms.includes('*')) return true;
        if (!permission) return true;

        const candidates = String(permission).split(/[,|]+/).map(s => s.trim()).filter(Boolean);
        if (candidates.length === 0) return true;
        return candidates.some(p => perms.includes(p));
    }

    function applyPermissions(rootEl) {
        if (typeof document === 'undefined') return;
        const container = rootEl || document;
        const nodes = container.querySelectorAll('[data-permission]');
        const session = getSession();
        const roleLabel = session ? session.role_label : 'Tamu';

        nodes.forEach(el => {
            const perm = el.getAttribute('data-permission');
            const mode = (el.getAttribute('data-permission-mode') || 'hide').toLowerCase();
            const allowed = can(perm);

            if (allowed) {
                if (mode === 'hide') {
                    el.classList.remove('hidden');
                    el.removeAttribute('aria-hidden');
                } else {
                    el.disabled = false;
                    el.classList.remove('opacity-50', 'cursor-not-allowed');
                    el.removeAttribute('aria-disabled');
                    if (el.dataset.lrsOrigTitle !== undefined) {
                        if (el.dataset.lrsOrigTitle) el.setAttribute('title', el.dataset.lrsOrigTitle);
                        else el.removeAttribute('title');
                    }
                }
                return;
            }

            if (mode === 'disable') {
                if (el.dataset.lrsOrigTitle === undefined) {
                    el.dataset.lrsOrigTitle = el.getAttribute('title') || '';
                }
                el.disabled = true;
                el.setAttribute('aria-disabled', 'true');
                el.classList.add('opacity-50', 'cursor-not-allowed');
                el.setAttribute('title', `Akses dibatasi untuk peran "${roleLabel}".`);
            } else {
                el.classList.add('hidden');
                el.setAttribute('aria-hidden', 'true');
            }
        });
    }

    function assertPermission(permission, actionLabel) {
        if (can(permission)) return true;
        const session = getSession();
        const roleLabel = session ? session.role_label : 'Tidak Terautentikasi';
        const msg = `Akses ditolak: Peran "${roleLabel}" tidak memiliki izin untuk aksi ${actionLabel || permission}.`;
        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast(msg);
        }
        return false;
    }

    function login(email, password, remember) {
        const cleanEmail = String(email || '').trim().toLowerCase();
        const rawPassword = String(password || '');
        const ip = getClientIp();

        if (!cleanEmail || !rawPassword) {
            return {
                ok: false,
                blocked: false,
                message: 'Email dan kata sandi wajib diisi.'
            };
        }

        let rlRes = { allowed: true, blocked: false, remainingAttempts: 5, ip };
        if (window.LRSRateLimiter && typeof window.LRSRateLimiter.consume === 'function') {
            rlRes = window.LRSRateLimiter.consume('admin_login', ip, { detail: cleanEmail });
            if (!rlRes.allowed) {
                return {
                    ok: false,
                    blocked: true,
                    rateLimit: rlRes,
                    message: rlRes.messageId
                };
            }
        }

        const users = ensureUsersSeeded();
        const user = users.find(u => String(u.email || '').trim().toLowerCase() === cleanEmail && u.is_active !== false);
        const passValid = Boolean(user && user.password_hash === hashPassword(rawPassword));

        if (!user || !passValid) {
            recordAuthAudit(
                'Login Admin Gagal',
                cleanEmail,
                `Percobaan masuk dengan kredensial tidak valid dari IP ${ip} (sisa kuota: ${rlRes.remainingAttempts})`,
                cleanEmail,
                [{ field: 'Alamat IP', old_value: '-', new_value: ip }]
            );
            return {
                ok: false,
                blocked: false,
                remainingAttempts: rlRes.remainingAttempts,
                message: `Email atau kata sandi tidak sesuai. Sisa percobaan: ${rlRes.remainingAttempts}.`
            };
        }

        if (window.LRSRateLimiter && typeof window.LRSRateLimiter.resetBucket === 'function') {
            window.LRSRateLimiter.resetBucket('admin_login', ip);
        }

        const sessionObj = buildSessionObject(user, remember);
        try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
            if (remember) {
                localStorage.setItem(REMEMBER_KEY, JSON.stringify(sessionObj));
            } else {
                localStorage.removeItem(REMEMBER_KEY);
            }
        } catch (e) {}

        recordAuthAudit(
            'Login Admin Berhasil',
            user.email,
            `Masuk ke Portal Admin sebagai ${sessionObj.role_label} dari IP ${ip}`,
            `${user.name} (${sessionObj.role_label})`,
            [
                { field: 'Peran RBAC', old_value: '-', new_value: sessionObj.role_label },
                { field: 'Alamat IP', old_value: '-', new_value: ip }
            ]
        );

        return { ok: true, user: sessionObj };
    }

    function logout(shouldRedirect) {
        const session = getSession();
        const ip = getClientIp();
        if (session) {
            recordAuthAudit(
                'Logout Admin',
                session.email || session.user_id,
                `Keluar dari sesi Portal Admin (${session.role_label}) dari IP ${ip}`,
                `${session.name} (${session.role_label})`
            );
        }
        try {
            sessionStorage.removeItem(SESSION_KEY);
            localStorage.removeItem(REMEMBER_KEY);
        } catch (e) {}

        if (shouldRedirect !== false && typeof window !== 'undefined' && window.location) {
            window.location.href = '/admin/login';
        }
    }

    function validatePasswordStrength(password) {
        const val = String(password || '');
        const rules = {
            minLength: val.length >= 8,
            hasUpper: /[A-Z]/.test(val),
            hasLower: /[a-z]/.test(val),
            hasDigit: /[0-9]/.test(val)
        };
        return {
            valid: rules.minLength && rules.hasUpper && rules.hasLower && rules.hasDigit,
            rules
        };
    }

    function requestPasswordOtp(email) {
        const cleanEmail = String(email || '').trim().toLowerCase();
        const ip = getClientIp();
        if (!cleanEmail) {
            return { ok: false, message: 'Masukkan alamat email admin yang terdaftar.' };
        }

        const users = ensureUsersSeeded();
        const user = users.find(u => String(u.email || '').trim().toLowerCase() === cleanEmail && u.is_active !== false);
        if (!user) {
            recordAuthAudit(
                'Permintaan OTP Gagal',
                cleanEmail,
                `Permintaan reset sandi untuk email tidak terdaftar dari IP ${ip}`,
                cleanEmail
            );
            return { ok: false, message: 'Email tidak ditemukan pada daftar akun administrator PT LRS.' };
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        const nowMs = Date.now();
        const expiresAtMs = nowMs + OTP_TTL_MS;
        const tokenObj = {
            email: user.email,
            user_id: user.id,
            otp,
            created_at_wib: nowWibIso(nowMs),
            expires_at_ms: expiresAtMs,
            expires_at_wib: nowWibIso(expiresAtMs)
        };

        try {
            sessionStorage.setItem(OTP_SESSION_KEY, JSON.stringify(tokenObj));
        } catch (e) {}

        recordAuthAudit(
            'Kirim OTP Reset Sandi',
            user.email,
            `Kode OTP verifikasi reset kata sandi diterbitkan (berlaku 5 menit) dari IP ${ip}`,
            `${user.name} (${getRoleMeta(user.role).label})`
        );

        return {
            ok: true,
            otp,
            email: user.email,
            userName: user.name,
            roleLabel: getRoleMeta(user.role).label,
            createdAtWib: tokenObj.created_at_wib,
            expiresAtWib: tokenObj.expires_at_wib,
            expiresAtMs
        };
    }

    function confirmPasswordReset(email, otpInput, newPassword) {
        const cleanEmail = String(email || '').trim().toLowerCase();
        const cleanOtp = String(otpInput || '').trim();
        const ip = getClientIp();

        let tokenObj = null;
        try {
            tokenObj = JSON.parse(sessionStorage.getItem(OTP_SESSION_KEY) || 'null');
        } catch (e) {}

        if (!tokenObj || String(tokenObj.email || '').toLowerCase() !== cleanEmail) {
            return { ok: false, message: 'Sesi OTP tidak ditemukan untuk email tersebut. Silakan minta ulang kode OTP.' };
        }
        if (Number(tokenObj.expires_at_ms) <= Date.now()) {
            try { sessionStorage.removeItem(OTP_SESSION_KEY); } catch (_) {}
            return { ok: false, message: 'Kode OTP sudah kedaluwarsa (melebihi 5 menit). Silakan minta kode baru.' };
        }
        if (String(tokenObj.otp) !== cleanOtp) {
            recordAuthAudit(
                'Verifikasi OTP Gagal',
                cleanEmail,
                `Kode OTP tidak sesuai saat percobaan reset sandi dari IP ${ip}`,
                cleanEmail
            );
            return { ok: false, message: 'Kode OTP 6-digit tidak cocok. Periksa kembali Simulasi Inbox Email.' };
        }

        const strength = validatePasswordStrength(newPassword);
        if (!strength.valid) {
            return {
                ok: false,
                message: 'Kata sandi baru minimal 8 karakter serta mengandung huruf besar, huruf kecil, dan angka.'
            };
        }

        const users = ensureUsersSeeded();
        const idx = users.findIndex(u => String(u.email || '').trim().toLowerCase() === cleanEmail);
        if (idx === -1) {
            return { ok: false, message: 'Akun administrator tidak ditemukan.' };
        }

        users[idx].password_hash = hashPassword(newPassword);
        users[idx].demo_hint = null;
        users[idx].password_updated_at = nowWibIso();
        saveUsers(users);

        try {
            sessionStorage.removeItem(OTP_SESSION_KEY);
        } catch (_) {}

        if (window.LRSRateLimiter && typeof window.LRSRateLimiter.resetBucket === 'function') {
            window.LRSRateLimiter.resetBucket('admin_login', ip);
        }

        const roleLabel = getRoleMeta(users[idx].role).label;
        recordAuthAudit(
            'Reset Kata Sandi Berhasil',
            users[idx].email,
            `Kata sandi akun administrator berhasil diperbarui via OTP dari IP ${ip}`,
            `${users[idx].name} (${roleLabel})`,
            [{ field: 'Kredensial', old_value: 'Kata Sandi Lama', new_value: 'Diperbarui via OTP (WIB)' }]
        );

        return { ok: true, email: users[idx].email };
    }

    function getDemoAccounts() {
        const users = ensureUsersSeeded();
        return users.map(u => {
            const roleMeta = getRoleMeta(u.role);
            return {
                id: u.id,
                name: u.name,
                email: u.email,
                role: roleMeta.code,
                role_label: roleMeta.label,
                role_short: roleMeta.shortLabel,
                badge_class: roleMeta.badgeClass,
                summary: roleMeta.summary,
                demo_hint: u.demo_hint || null
            };
        });
    }

    function renderAdminUserProfileUi() {
        if (typeof document === 'undefined') return;
        const session = getSession();
        if (!session) return;

        const nameEls = [
            document.getElementById('admin-active-user-name'),
            document.getElementById('sidebar-active-user-name')
        ];
        const roleEls = [
            document.getElementById('admin-active-user-role'),
            document.getElementById('sidebar-active-user-role')
        ];
        const emailEl = document.getElementById('admin-active-user-email');
        const ipEl = document.getElementById('admin-active-client-ip');

        nameEls.forEach(el => {
            if (el) el.textContent = session.name || 'Admin Portal';
        });
        roleEls.forEach(el => {
            if (el) {
                el.textContent = session.role_short || session.role_label;
                el.className = `px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider border shrink-0 ${session.role_badge_class || 'bg-blue-50 text-[#003B73] border-blue-200'}`;
            }
        });
        if (emailEl) emailEl.textContent = session.email || '';
        if (ipEl) ipEl.textContent = getClientIp();
    }

    window.LrsAuth = {
        ROLE_DEFINITIONS,
        nowWibIso,
        hashPassword,
        getUsers,
        getRoleMeta,
        getSession,
        getCurrentUser,
        isAuthenticated,
        requireAuth,
        can,
        applyPermissions,
        assertPermission,
        login,
        logout,
        validatePasswordStrength,
        requestPasswordOtp,
        confirmPasswordReset,
        getDemoAccounts,
        renderAdminUserProfileUi
    };

    ensureUsersSeeded();
})();
