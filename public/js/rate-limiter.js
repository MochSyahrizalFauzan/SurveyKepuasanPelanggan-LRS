/**
 * PT Len Railway Systems — Hybrid Client-Side Sliding Window Rate Limiter
 * Melindungi endpoint simulasi (survey_submit, complaint_submit, admin_login)
 * berdasarkan kombinasi scope:ip dengan konfigurasi di localStorage ('lrs_admin_settings.rate_limit')
 * serta bucket di 'lrs_rate_limit_buckets' dan pencatatan audit WIB (+07:00).
 */
(function () {
    'use strict';

    if (window.LRSRateLimiter) return;

    const BUCKETS_KEY = 'lrs_rate_limit_buckets';
    const SETTINGS_KEY = 'lrs_admin_settings';
    const AUDIT_KEY = 'lrs_admin_audit_logs';
    const CLIENT_IP_STORAGE_KEY = 'lrs_detected_client_ip';

    const DEFAULT_RATE_LIMIT_CONFIG = {
        enabled: true,
        max_attempts: 5,
        window_seconds: 600,
        login_max_attempts: 5,
        login_window_seconds: 300,
        block_seconds: 300,
        whitelist_ips: []
    };

    let cachedServerIp = null;

    function nowWibIso(dateInput) {
        const d = dateInput ? new Date(dateInput) : new Date();
        const safeMs = Number.isNaN(d.getTime()) ? Date.now() : d.getTime();
        const wib = new Date(safeMs + 7 * 3600000);
        const pad = (n) => String(n).padStart(2, '0');
        return `${wib.getUTCFullYear()}-${pad(wib.getUTCMonth() + 1)}-${pad(wib.getUTCDate())}T${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())}:${pad(wib.getUTCSeconds())}+07:00`;
    }

    function toPositiveInt(val, fallback, minVal, maxVal) {
        const n = parseInt(val, 10);
        if (!Number.isFinite(n) || Number.isNaN(n)) return fallback;
        const low = Number.isFinite(minVal) ? minVal : 1;
        const high = Number.isFinite(maxVal) ? maxVal : 86400;
        return Math.min(high, Math.max(low, n));
    }

    function normalizeWhitelist(raw) {
        const list = Array.isArray(raw)
            ? raw
            : String(raw || '').split(/[\s,;]+/);
        const seen = new Set();
        const out = [];
        list.forEach(item => {
            const trimmed = String(item || '').trim();
            if (trimmed && !seen.has(trimmed)) {
                seen.add(trimmed);
                out.push(trimmed);
            }
        });
        return out;
    }

    function getConfig() {
        let saved = {};
        try {
            const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
            if (settings && typeof settings === 'object' && settings.rate_limit && typeof settings.rate_limit === 'object') {
                saved = settings.rate_limit;
            }
        } catch (e) {}

        return {
            enabled: saved.enabled !== false,
            max_attempts: toPositiveInt(saved.max_attempts, DEFAULT_RATE_LIMIT_CONFIG.max_attempts, 1, 200),
            window_seconds: toPositiveInt(saved.window_seconds, DEFAULT_RATE_LIMIT_CONFIG.window_seconds, 10, 86400),
            login_max_attempts: toPositiveInt(saved.login_max_attempts, DEFAULT_RATE_LIMIT_CONFIG.login_max_attempts, 1, 100),
            login_window_seconds: toPositiveInt(saved.login_window_seconds, DEFAULT_RATE_LIMIT_CONFIG.login_window_seconds, 10, 86400),
            block_seconds: toPositiveInt(saved.block_seconds, DEFAULT_RATE_LIMIT_CONFIG.block_seconds, 10, 86400),
            whitelist_ips: normalizeWhitelist(saved.whitelist_ips !== undefined ? saved.whitelist_ips : DEFAULT_RATE_LIMIT_CONFIG.whitelist_ips)
        };
    }

    function saveConfig(nextConfig) {
        const merged = {
            enabled: nextConfig && nextConfig.enabled !== false,
            max_attempts: toPositiveInt(nextConfig?.max_attempts, DEFAULT_RATE_LIMIT_CONFIG.max_attempts, 1, 200),
            window_seconds: toPositiveInt(nextConfig?.window_seconds, DEFAULT_RATE_LIMIT_CONFIG.window_seconds, 10, 86400),
            login_max_attempts: toPositiveInt(nextConfig?.login_max_attempts, DEFAULT_RATE_LIMIT_CONFIG.login_max_attempts, 1, 100),
            login_window_seconds: toPositiveInt(nextConfig?.login_window_seconds, DEFAULT_RATE_LIMIT_CONFIG.login_window_seconds, 10, 86400),
            block_seconds: toPositiveInt(nextConfig?.block_seconds, DEFAULT_RATE_LIMIT_CONFIG.block_seconds, 10, 86400),
            whitelist_ips: normalizeWhitelist(nextConfig?.whitelist_ips)
        };

        try {
            const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
            const safeSettings = (settings && typeof settings === 'object') ? settings : {};
            safeSettings.rate_limit = merged;
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(safeSettings));
        } catch (e) {
            console.error('[LRSRateLimiter] Gagal menyimpan konfigurasi rate limit:', e);
        }

        return merged;
    }

    function getClientIp() {
        if (cachedServerIp) return cachedServerIp;

        try {
            if (typeof document !== 'undefined') {
                const meta = document.querySelector('meta[name="lrs-client-ip"]');
                const val = meta ? String(meta.getAttribute('content') || '').trim() : '';
                if (val) {
                    cachedServerIp = val;
                    try {
                        sessionStorage.setItem(CLIENT_IP_STORAGE_KEY, val);
                    } catch (_) {}
                    return val;
                }
            }
        } catch (e) {}

        try {
            const stored = sessionStorage.getItem(CLIENT_IP_STORAGE_KEY);
            if (stored && stored.trim()) return stored.trim();
        } catch (e) {}

        return '127.0.0.1';
    }

    async function refreshClientIp() {
        if (typeof fetch !== 'function') return getClientIp();
        try {
            const res = await fetch('/api/security/context', {
                method: 'GET',
                headers: { Accept: 'application/json' },
                credentials: 'same-origin'
            });
            if (!res.ok) return getClientIp();
            const data = await res.json();
            if (data && data.ip) {
                cachedServerIp = String(data.ip).trim();
                try {
                    sessionStorage.setItem(CLIENT_IP_STORAGE_KEY, cachedServerIp);
                } catch (_) {}
                if (typeof document !== 'undefined') {
                    const meta = document.querySelector('meta[name="lrs-client-ip"]');
                    if (meta) meta.setAttribute('content', cachedServerIp);
                }
            }
        } catch (_) {}
        return getClientIp();
    }

    function readBuckets() {
        try {
            const parsed = JSON.parse(localStorage.getItem(BUCKETS_KEY) || '{}');
            return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
        } catch (e) {
            return {};
        }
    }

    function writeBuckets(buckets) {
        try {
            localStorage.setItem(BUCKETS_KEY, JSON.stringify(buckets));
        } catch (e) {
            console.error('[LRSRateLimiter] Gagal menyimpan bucket rate limit:', e);
        }
    }

    function getPolicyForScope(scope, cfg) {
        const config = cfg || getConfig();
        if (scope === 'admin_login') {
            return {
                maxAttempts: config.login_max_attempts,
                windowSeconds: config.login_window_seconds,
                blockSeconds: config.block_seconds
            };
        }
        return {
            maxAttempts: config.max_attempts,
            windowSeconds: config.window_seconds,
            blockSeconds: config.block_seconds
        };
    }

    function isWhitelisted(ip, cfg) {
        const config = cfg || getConfig();
        const target = String(ip || getClientIp()).trim();
        return config.whitelist_ips.includes(target);
    }

    function recordSecurityAudit(action, targetRef, reason, changes) {
        const payload = {
            timestamp: nowWibIso(),
            module: 'Keamanan',
            action,
            target_ref: targetRef || getClientIp(),
            reason: reason || '-',
            changes: Array.isArray(changes) ? changes : []
        };

        if (window.LrsAuditLog && typeof window.LrsAuditLog.record === 'function') {
            window.LrsAuditLog.record(payload);
            return;
        }

        try {
            const raw = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
            const list = Array.isArray(raw) ? raw : [];
            const activeUser = (window.LrsAuth && typeof window.LrsAuth.getCurrentUser === 'function')
                ? window.LrsAuth.getCurrentUser()
                : null;
            list.unshift({
                id: `AUD-${Date.now()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
                timestamp: payload.timestamp,
                actor: activeUser ? `${activeUser.name} (${activeUser.role_label})` : 'Sistem Keamanan IP',
                module: payload.module,
                action: payload.action,
                target_ref: payload.target_ref,
                reason: payload.reason,
                changes: payload.changes
            });
            localStorage.setItem(AUDIT_KEY, JSON.stringify(list));
        } catch (e) {}
    }

    function formatRemaining(seconds, lang) {
        const total = Math.max(0, Math.ceil(Number(seconds) || 0));
        const mins = Math.floor(total / 60);
        const secs = total % 60;
        if (lang === 'en') {
            if (mins > 0 && secs > 0) return `${mins} min ${secs} sec`;
            if (mins > 0) return `${mins} minute(s)`;
            return `${secs} second(s)`;
        }
        if (mins > 0 && secs > 0) return `${mins} menit ${secs} detik`;
        if (mins > 0) return `${mins} menit`;
        return `${secs} detik`;
    }

    function buildBlockedResult(scope, ip, blockedUntilMs, maxAttempts, nowMs) {
        const remainingSeconds = Math.max(1, Math.ceil((blockedUntilMs - nowMs) / 1000));
        const waitId = formatRemaining(remainingSeconds, 'id');
        const waitEn = formatRemaining(remainingSeconds, 'en');
        return {
            allowed: false,
            blocked: true,
            scope,
            ip,
            remainingAttempts: 0,
            maxAttempts,
            remainingSeconds,
            blockedUntilMs,
            retryAtWib: nowWibIso(blockedUntilMs),
            messageId: `Batas percobaan untuk IP ${ip} terlampaui. Silakan tunggu ${waitId} sebelum mencoba lagi.`,
            messageEn: `Rate limit exceeded for IP ${ip}. Please wait ${waitEn} before trying again.`
        };
    }

    /**
     * Periksa status kuota tanpa menambah counter.
     */
    function check(scope, customIp) {
        const cleanScope = String(scope || 'survey_submit').trim();
        const ip = String(customIp || getClientIp()).trim() || '127.0.0.1';
        const config = getConfig();
        const policy = getPolicyForScope(cleanScope, config);

        if (!config.enabled || isWhitelisted(ip, config)) {
            return {
                allowed: true,
                blocked: false,
                whitelisted: isWhitelisted(ip, config),
                enabled: config.enabled,
                scope: cleanScope,
                ip,
                remainingAttempts: policy.maxAttempts,
                maxAttempts: policy.maxAttempts,
                remainingSeconds: 0,
                blockedUntilMs: null
            };
        }

        const nowMs = Date.now();
        const bucketKey = `${cleanScope}:${ip}`;
        const buckets = readBuckets();
        const entry = buckets[bucketKey];

        if (entry && entry.blocked_until && Number(entry.blocked_until) > nowMs) {
            return buildBlockedResult(cleanScope, ip, Number(entry.blocked_until), policy.maxAttempts, nowMs);
        }

        const windowStart = nowMs - (policy.windowSeconds * 1000);
        const recent = entry && Array.isArray(entry.timestamps)
            ? entry.timestamps.filter(ts => Number(ts) > windowStart && Number(ts) <= nowMs)
            : [];

        const remainingAttempts = Math.max(0, policy.maxAttempts - recent.length);
        return {
            allowed: remainingAttempts > 0,
            blocked: false,
            whitelisted: false,
            enabled: true,
            scope: cleanScope,
            ip,
            attemptCount: recent.length,
            remainingAttempts,
            maxAttempts: policy.maxAttempts,
            remainingSeconds: 0,
            blockedUntilMs: null
        };
    }

    /**
     * Konsumsi 1 kuota permintaan pada sliding window untuk scope:ip.
     * Mencatat ke lrs_admin_audit_logs bila IP mencapai/melewati batas dan diblokir.
     */
    function consume(scope, customIp, meta) {
        const cleanScope = String(scope || 'survey_submit').trim();
        const ip = String(customIp || getClientIp()).trim() || '127.0.0.1';
        const config = getConfig();
        const policy = getPolicyForScope(cleanScope, config);

        if (!config.enabled || isWhitelisted(ip, config)) {
            return {
                allowed: true,
                blocked: false,
                whitelisted: isWhitelisted(ip, config),
                enabled: config.enabled,
                scope: cleanScope,
                ip,
                remainingAttempts: policy.maxAttempts,
                maxAttempts: policy.maxAttempts,
                remainingSeconds: 0,
                blockedUntilMs: null
            };
        }

        const nowMs = Date.now();
        const bucketKey = `${cleanScope}:${ip}`;
        const buckets = readBuckets();
        const existing = (buckets[bucketKey] && typeof buckets[bucketKey] === 'object')
            ? buckets[bucketKey]
            : { timestamps: [], blocked_until: null, last_ip: ip, last_scope: cleanScope };

        // Jika masih dalam masa blokir aktif
        if (existing.blocked_until && Number(existing.blocked_until) > nowMs) {
            return buildBlockedResult(cleanScope, ip, Number(existing.blocked_until), policy.maxAttempts, nowMs);
        }

        const windowStart = nowMs - (policy.windowSeconds * 1000);
        const recent = Array.isArray(existing.timestamps)
            ? existing.timestamps.map(Number).filter(ts => Number.isFinite(ts) && ts > windowStart && ts <= nowMs)
            : [];

        if (recent.length >= policy.maxAttempts) {
            const blockedUntilMs = nowMs + (policy.blockSeconds * 1000);
            buckets[bucketKey] = {
                timestamps: recent,
                blocked_until: blockedUntilMs,
                last_ip: ip,
                last_scope: cleanScope,
                blocked_at_wib: nowWibIso(nowMs)
            };
            writeBuckets(buckets);

            const scopeLabelMap = {
                survey_submit: 'Kirim Survei Klien',
                complaint_submit: 'Kirim Keluhan Klien',
                admin_login: 'Percobaan Login Admin'
            };
            const scopeDesc = scopeLabelMap[cleanScope] || cleanScope;
            const extraDetail = meta && meta.detail ? ` (${meta.detail})` : '';
            recordSecurityAudit(
                'Pemblokiran Rate Limit IP',
                ip,
                `IP ${ip} melebihi batas ${policy.maxAttempts} percobaan dalam ${policy.windowSeconds} detik pada ${scopeDesc}${extraDetail}`,
                [
                    { field: 'Scope', old_value: '-', new_value: scopeDesc },
                    { field: 'Status Blokir', old_value: 'Diizinkan', new_value: `Diblokir ${policy.blockSeconds} detik` }
                ]
            );

            return buildBlockedResult(cleanScope, ip, blockedUntilMs, policy.maxAttempts, nowMs);
        }

        recent.push(nowMs);
        buckets[bucketKey] = {
            timestamps: recent,
            blocked_until: null,
            last_ip: ip,
            last_scope: cleanScope
        };
        writeBuckets(buckets);

        return {
            allowed: true,
            blocked: false,
            whitelisted: false,
            enabled: true,
            scope: cleanScope,
            ip,
            attemptCount: recent.length,
            remainingAttempts: Math.max(0, policy.maxAttempts - recent.length),
            maxAttempts: policy.maxAttempts,
            remainingSeconds: 0,
            blockedUntilMs: null
        };
    }

    function resetBucket(scope, customIp) {
        const cleanScope = String(scope || '').trim();
        const ip = String(customIp || getClientIp()).trim() || '127.0.0.1';
        const buckets = readBuckets();
        if (cleanScope) {
            delete buckets[`${cleanScope}:${ip}`];
        } else {
            Object.keys(buckets).forEach(k => {
                if (k.endsWith(`:${ip}`)) {
                    delete buckets[k];
                }
            });
        }
        writeBuckets(buckets);
        return true;
    }

    function resetAllForCurrentIp() {
        const ip = getClientIp();
        resetBucket(null, ip);
        recordSecurityAudit(
            'Reset Blokir Rate Limit IP',
            ip,
            `Reset manual seluruh bucket & blokir rate limit untuk IP ${ip}`,
            [{ field: 'Bucket IP', old_value: 'Terkunci/Aktif', new_value: 'Dibersihkan' }]
        );
        return ip;
    }

    function getAllActiveBlocks(customIp) {
        const nowMs = Date.now();
        const buckets = readBuckets();
        const targetIp = customIp ? String(customIp).trim() : null;
        const active = [];
        Object.entries(buckets).forEach(([key, val]) => {
            if (!val || !val.blocked_until) return;
            const untilMs = Number(val.blocked_until);
            if (untilMs <= nowMs) return;
            const parts = key.split(':');
            const scope = parts[0] || val.last_scope || '-';
            const ip = parts.slice(1).join(':') || val.last_ip || '-';
            if (targetIp && ip !== targetIp) return;
            active.push({
                key,
                scope,
                ip,
                blockedUntilMs: untilMs,
                remainingSeconds: Math.max(1, Math.ceil((untilMs - nowMs) / 1000))
            });
        });
        return active;
    }

    window.LRSRateLimiter = {
        DEFAULT_CONFIG: Object.assign({}, DEFAULT_RATE_LIMIT_CONFIG),
        nowWibIso,
        getClientIp,
        refreshClientIp,
        getConfig,
        saveConfig,
        isWhitelisted,
        check,
        consume,
        resetBucket,
        resetAllForCurrentIp,
        getAllActiveBlocks,
        formatRemaining
    };
})();
