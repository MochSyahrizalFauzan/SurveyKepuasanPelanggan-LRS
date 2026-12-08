/**
 * PT Len Railway Systems — Modular QR & Survey Link Tracking Helper
 * Menangani deteksi perangkat, pencatatan pindai/buka (opened),
 * pencatatan selesai kirim (submitted), dan sinkronisasi sesi QR pada localStorage ('lrs_qr_history').
 */
(function () {
    'use strict';

    if (window.LrsQrTracker) return;

    const QR_STORAGE_KEY = 'lrs_qr_history';
    const SESSION_STORAGE_KEY = 'lrs_active_session';
    const ACTIVE_QR_SESSION_KEY = 'lrs_active_qr_id';
    const MAX_VISIT_LOGS = 50;
    const DEFAULT_QR_SHORT_CODES = {
        'QR-GENERAL': 'qr-general',
        'QR-2026-001': 'qr-demo-001',
        'QR-2026-002': 'qr-demo-002',
        'QR-2026-003': 'qr-demo-003'
    };

    /**
     * Deteksi jenis perangkat berdasarkan User-Agent dan lebar layar.
     *
     * @returns {'Smartphone' | 'Tablet' | 'Desktop'}
     */
    function detectDeviceType() {
        const ua = (navigator.userAgent || '').toLowerCase();
        const width = window.innerWidth || document.documentElement.clientWidth || 1280;

        const isTabletUa = /ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua);
        if (isTabletUa) {
            return 'Tablet';
        }

        const isMobileUa = /mobi|iphone|ipod|blackberry|iemobile|opera mini|android.*mobile/i.test(ua);
        if (isMobileUa || width < 640) {
            return 'Smartphone';
        }

        if (width >= 640 && width < 1024) {
            return 'Tablet';
        }

        return 'Desktop';
    }

    function readQrHistory() {
        try {
            const storedHistory = localStorage.getItem(QR_STORAGE_KEY);
            if (storedHistory === null) {
                const defaultHistory = buildDefaultQrHistory();
                writeQrHistory(defaultHistory);
                return defaultHistory;
            }

            const parsed = JSON.parse(storedHistory);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function writeQrHistory(list) {
        try {
            localStorage.setItem(QR_STORAGE_KEY, JSON.stringify(list));
        } catch (e) {
            console.error('Gagal menyimpan riwayat pelacakan QR:', e);
        }
    }

    function buildDefaultQrHistory() {
        const now = Date.now();
        const expiresInDays = (days) => new Date(now + days * 24 * 60 * 60 * 1000).toISOString();
        const expiredYesterday = new Date(now - 24 * 60 * 60 * 1000).toISOString();
        const history = [
            {
                id: 'qr-general',
                qr_id: 'QR-GENERAL',
                title: 'Tautan Survei Umum (Non-Kontrak)',
                project_name: 'Survei Umum (Non-Kontrak)',
                project_code: 'GENERAL',
                contract_number: 'GENERAL',
                personnel_name: 'Layanan Umum LRS',
                category_id: 'all',
                qr_type: 'general',
                expires_at: null,
                expires_at_ms: null,
                is_revoked: false
            },
            {
                id: 'qr-1',
                qr_id: 'QR-2026-001',
                title: 'Survei Berkala KCIC',
                project_name: 'Kereta Cepat Jakarta-Bandung',
                project_code: 'CTR-LRS-2025-001',
                contract_number: 'CTR-LRS-2025-001',
                personnel_name: 'Ir. Dwi Suryanto, S.T.',
                category_id: 'all',
                qr_type: 'project',
                expires_at: expiresInDays(30),
                is_revoked: false
            },
            {
                id: 'qr-2',
                qr_id: 'QR-2026-002',
                title: 'Evaluasi LRT Jakarta Fase 1B',
                project_name: 'LRT Jakarta Fase 1B (Velodrome-Manggarai)',
                project_code: 'CTR-LRS-2025-014',
                contract_number: 'CTR-LRS-2025-014',
                personnel_name: 'Annisa Rahmadani, M.T.',
                category_id: 'B',
                qr_type: 'project',
                expires_at: expiresInDays(7),
                is_revoked: false
            },
            {
                id: 'qr-3',
                qr_id: 'QR-2026-003',
                title: 'Survei Masa Pemeliharaan Gardu Manggarai',
                project_name: 'Modernisasi Gardu Traksi Manggarai',
                project_code: 'CTR-LRS-2024-089',
                contract_number: 'CTR-LRS-2024-089',
                personnel_name: 'Fajar Nugraha, S.T.',
                category_id: 'C',
                qr_type: 'project',
                expires_at: expiredYesterday,
                is_revoked: false
            }
        ];

        return ensureQrShortLinks(history);
    }

    function generateVisitId() {
        const rand = String(Math.floor(1000 + Math.random() * 9000));
        return `VST-${Date.now()}-${rand}`;
    }

    /**
     * Migrasi & normalisasi format lama (activity_logs event-based) ke format session-based (visit_logs).
     */
    function normalizeVisitLogs(item) {
        if (Array.isArray(item.visit_logs)) {
            return item.visit_logs
                .filter(v => v && typeof v === 'object')
                .map((v, idx) => {
                    const openedAt = v.opened_at || v.submitted_at || item.last_opened_at || item.created_at || new Date().toISOString();
                    const submittedAt = v.status === 'submitted' ? (v.submitted_at || openedAt) : (v.submitted_at || null);
                    let durationSec = v.duration_seconds;
                    if (v.status === 'submitted' && (durationSec === null || durationSec === undefined)) {
                        durationSec = Math.max(1, Math.round((new Date(submittedAt).getTime() - new Date(openedAt).getTime()) / 1000));
                    }
                    const subs = Array.isArray(v.submissions) ? v.submissions : [];
                    return {
                        visit_id: v.visit_id || `VST-NORM-${idx + 1}`,
                        status: v.status === 'submitted' ? 'submitted' : 'opened',
                        opened_at: openedAt,
                        submitted_at: submittedAt,
                        duration_seconds: Number.isFinite(Number(durationSec)) ? Math.max(1, Number(durationSec)) : null,
                        device: v.device || item.last_device || 'Desktop',
                        respondent_id: v.respondent_id || null,
                        submissions: subs
                    };
                })
                .slice(0, MAX_VISIT_LOGS);
        }

        // Konversi aman dari legacy activity_logs
        const legacy = Array.isArray(item.activity_logs) ? item.activity_logs : [];
        if (legacy.length === 0) return [];

        const asc = [...legacy].sort((a, b) => new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime());
        const sessions = [];
        asc.forEach((ev, idx) => {
            if (!ev) return;
            const ts = ev.timestamp || new Date().toISOString();
            const dev = ev.device || 'Desktop';
            if (ev.event === 'submitted') {
                // Pasangkan dengan sesi 'opened' terbaru yang belum selesai pada perangkat sama jika ada
                let matched = null;
                for (let i = sessions.length - 1; i >= 0; i--) {
                    if (sessions[i].status === 'opened' && sessions[i].device === dev) {
                        matched = sessions[i];
                        break;
                    }
                }
                if (matched) {
                    matched.status = 'submitted';
                    matched.submitted_at = ts;
                    matched.duration_seconds = Math.max(1, Math.round((new Date(ts).getTime() - new Date(matched.opened_at).getTime()) / 1000));
                    matched.respondent_id = ev.respondent_id || null;
                    if (!matched.submissions.length) {
                        matched.submissions.push({
                            survey_ref: null,
                            category_name: item.category_name || 'Survei Layanan LRS',
                            submitted_at: ts
                        });
                    }
                } else {
                    sessions.push({
                        visit_id: `VST-MIG-${idx + 1}`,
                        status: 'submitted',
                        opened_at: ts,
                        submitted_at: ts,
                        duration_seconds: 1,
                        device: dev,
                        respondent_id: ev.respondent_id || null,
                        submissions: [{
                            survey_ref: null,
                            category_name: item.category_name || 'Survei Layanan LRS',
                            submitted_at: ts
                        }]
                    });
                }
            } else {
                sessions.push({
                    visit_id: `VST-MIG-${idx + 1}`,
                    status: 'opened',
                    opened_at: ts,
                    submitted_at: null,
                    duration_seconds: null,
                    device: dev,
                    respondent_id: null,
                    submissions: []
                });
            }
        });

        return sessions
            .sort((a, b) => new Date(b.opened_at || 0).getTime() - new Date(a.opened_at || 0).getTime())
            .slice(0, MAX_VISIT_LOGS);
    }

    function ensureQrTrackingFields(item) {
        if (!item || typeof item !== 'object') return item;
        if (!item.qr_id) {
            item.qr_id = item.id === 'qr-general' ? 'QR-GENERAL' : String(item.id || 'QR-CUSTOM').toUpperCase();
        }
        item.visit_logs = normalizeVisitLogs(item);
        item.open_count = Number.isFinite(Number(item.open_count)) ? Math.max(0, Number(item.open_count)) : item.visit_logs.length;
        item.submit_count = Number.isFinite(Number(item.submit_count)) ? Math.max(0, Number(item.submit_count)) : item.visit_logs.filter(v => v.status === 'submitted').length;
        if (item.visit_logs.length > item.open_count) {
            item.open_count = item.visit_logs.length;
        }
        item.last_opened_at = item.last_opened_at || null;
        item.last_submitted_at = item.last_submitted_at || null;
        item.last_device = item.last_device || null;
        item.expires_at = item.expires_at ? String(item.expires_at) : null;
        const parsedExpiryMs = item.expires_at ? new Date(item.expires_at).getTime() : Number.NaN;
        const storedExpiryMs = item.expires_at_ms !== null && item.expires_at_ms !== undefined
            ? Number(item.expires_at_ms)
            : Number.NaN;
        if (Number.isFinite(parsedExpiryMs)) {
            item.expires_at_ms = parsedExpiryMs;
        } else if (Number.isFinite(storedExpiryMs)) {
            const storedExpiryDate = new Date(storedExpiryMs);
            if (Number.isFinite(storedExpiryDate.getTime())) {
                item.expires_at_ms = storedExpiryMs;
                item.expires_at = storedExpiryDate.toISOString();
            } else {
                item.expires_at_ms = null;
                item.expires_at = null;
            }
        } else {
            item.expires_at_ms = null;
            item.expires_at = null;
        }
        item.expiry_preset = item.expiry_preset || (item.expires_at ? 'custom' : 'never');
        item.is_revoked = Boolean(item.is_revoked);
        item.revoked_reason = item.revoked_reason ? String(item.revoked_reason) : null;
        item.qr_type = item.qr_type || (item.qr_id === 'QR-GENERAL' ? 'general' : 'project');
        item.project_name = item.project_name || item.project || '';
        item.project_code = item.project_code || item.contract_number || '';
        item.contract_number = item.contract_number || item.project_code || '';
        item.client_name = item.client_name || '';
        item.pic_name = item.pic_name || item.personnel_name || item.personnel || '';
        item.category_id = item.category_id || item.category || 'all';
        item.category = item.category || item.category_id;
        return item;
    }

    function generateUniqueShortCode(history) {
        const usedCodes = new Set((Array.isArray(history) ? history : [])
            .map(item => String(item?.short_code || '').toLowerCase())
            .filter(Boolean));
        const alphabet = '23456789abcdefghjkmnpqrstuvwxyz';

        for (let attempt = 0; attempt < 100; attempt += 1) {
            const bytes = new Uint8Array(8);
            if (window.crypto?.getRandomValues) {
                window.crypto.getRandomValues(bytes);
            } else {
                bytes.forEach((_, index) => {
                    bytes[index] = Math.floor(Math.random() * 256);
                });
            }
            const code = Array.from(bytes, byte => alphabet[byte % alphabet.length]).join('');
            if (!usedCodes.has(code)) return code;
        }

        throw new Error('Unable to generate a unique short QR code.');
    }

    function buildShortUrl(code) {
        const url = new URL('/', window.location.origin);
        const cleanCode = String(code || '').trim();
        if (cleanCode) {
            url.searchParams.set('qr', cleanCode);
        }
        return url.toString();
    }

    function normalizeCategoryCode(raw) {
        if (raw === null || raw === undefined) return null;
        const val = String(raw).trim().toLowerCase();
        if (!val || val === 'all' || val === 'semua' || val === 'semua_lingkup' || val === 'semua lingkup') {
            return null;
        }
        const normalized = val.replace(/[&\s-]+/g, '_').replace(/_+/g, '_');
        if (normalized === 'a' || normalized === 'layanan_dukungan' || normalized === 'layanan_dan_dukungan' || normalized === 'layanan' || normalized === 'services_support' || normalized === 'services_and_support') {
            return 'A';
        }
        if (normalized === 'b' || normalized === 'pelaksanaan_proyek' || normalized === 'proyek' || normalized === 'project_execution') {
            return 'B';
        }
        if (normalized === 'c' || normalized === 'masa_pemeliharaan' || normalized === 'pemeliharaan' || normalized === 'maintenance_period' || normalized === 'maintenance') {
            return 'C';
        }
        return null;
    }

    function ensureQrShortLinks(history) {
        if (!Array.isArray(history)) return [];

        const usedCodes = new Set();
        history.forEach(item => {
            if (!item || typeof item !== 'object') return;

            ensureQrTrackingFields(item);
            let code = String(item.short_code || '').trim();
            if (!/^[A-Za-z0-9_-]{4,64}$/.test(code) || usedCodes.has(code.toLowerCase())) {
                const defaultCode = DEFAULT_QR_SHORT_CODES[String(item.qr_id || '').trim().toUpperCase()];
                code = defaultCode && !usedCodes.has(defaultCode.toLowerCase())
                    ? defaultCode
                    : generateUniqueShortCode(history);
                while (usedCodes.has(code.toLowerCase())) {
                    code = generateUniqueShortCode(history);
                }
                item.short_code = code;
            }
            usedCodes.add(code.toLowerCase());
            item.short_url = buildShortUrl(code);
            item.url = item.short_url;
            item.type = item.qr_type;
            item.project = item.project_name;
            item.personnel = item.pic_name || item.personnel_name || '';
            item.category = item.category_id;
            item.exp = item.expires_at_ms;
        });

        return history;
    }

    const EXPIRY_PRESET_MS = {
        '15m': 15 * 60 * 1000,
        '1h': 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000
    };

    const EXPIRY_PRESET_LABELS = {
        '15m': '15 Menit',
        '1h': '1 Jam',
        '24h': '24 Jam',
        '7d': '7 Hari',
        '30d': '30 Hari',
        'custom': 'Tanggal & Jam Kustom',
        'never': 'Permanen'
    };

    function computeExpiryIso(preset, customDateInput, baseMs) {
        const key = String(preset || 'never').trim();
        if (key === 'never') {
            return { expiry_preset: 'never', expires_at: null, expires_at_ms: null };
        }
        if (key === 'custom') {
            if (!customDateInput) {
                return { expiry_preset: 'never', expires_at: null, expires_at_ms: null };
            }
            const localDateTime = String(customDateInput).trim();
            const dateTimeLocalMatch = localDateTime.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::(\d{2}))?$/);
            const parsed = new Date(dateTimeLocalMatch
                ? `${dateTimeLocalMatch[1]}:${dateTimeLocalMatch[2] || '00'}+07:00`
                : localDateTime);
            const expiresAtMs = parsed.getTime();
            if (!Number.isFinite(expiresAtMs)) {
                return { expiry_preset: 'never', expires_at: null, expires_at_ms: null };
            }
            return {
                expiry_preset: 'custom',
                expires_at: parsed.toISOString(),
                expires_at_ms: expiresAtMs
            };
        }
        const delta = EXPIRY_PRESET_MS[key];
        if (!delta) {
            return { expiry_preset: 'never', expires_at: null, expires_at_ms: null };
        }
        const originMs = Number.isFinite(Number(baseMs)) ? Number(baseMs) : Date.now();
        const expiresAtMs = originMs + delta;
        return {
            expiry_preset: key,
            expires_at: new Date(expiresAtMs).toISOString(),
            expires_at_ms: expiresAtMs
        };
    }

    function formatRemainingDuration(ms, lang) {
        if (ms === null || ms === undefined) {
            return lang === 'en' ? 'Permanent' : 'Permanen';
        }
        const safeMs = Math.max(0, Number(ms) || 0);
        const totalSec = Math.ceil(safeMs / 1000);
        const days = Math.floor(totalSec / 86400);
        const hours = Math.floor((totalSec % 86400) / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;

        if (lang === 'en') {
            if (days > 0) return `${days}d ${hours}h left`;
            if (hours > 0) return `${hours}h ${mins}m left`;
            if (mins > 0) return `${mins}m ${secs}s left`;
            return `${secs}s left`;
        }
        if (days > 0) return `${days} hari ${hours} jam lagi`;
        if (hours > 0) return `${hours} jam ${mins} menit lagi`;
        if (mins > 0) return `${mins} menit ${secs} detik lagi`;
        return `${secs} detik lagi`;
    }

    function findQrRecord(qrId) {
        const cleanId = String(qrId || '').trim().toUpperCase();
        if (!cleanId) return null;
        const history = readQrHistory().map(ensureQrTrackingFields);
        return history.find(item =>
            String(item.qr_id || '').trim().toUpperCase() === cleanId
            || String(item.id || '').trim().toUpperCase() === cleanId
            || String(item.short_code || '').trim().toUpperCase() === cleanId
        ) || null;
    }

    function findQrRecordByShortCode(code) {
        const cleanCode = String(code || '').trim().toLowerCase();
        if (!cleanCode) return null;
        const history = readQrHistory().map(ensureQrTrackingFields);
        return history.find(item => String(item.short_code || '').trim().toLowerCase() === cleanCode)
            || history.find(item => String(item.qr_id || '').trim().toLowerCase() === cleanCode)
            || null;
    }

    function upsertQrRecord(record) {
        if (!record || typeof record !== 'object' || !record.short_code || !record.qr_id) {
            return false;
        }

        const history = readQrHistory().map(ensureQrTrackingFields);
        const cleanShortCode = String(record.short_code).trim().toLowerCase();
        const cleanQrId = String(record.qr_id).trim().toUpperCase();
        const index = history.findIndex(item =>
            String(item.short_code || '').trim().toLowerCase() === cleanShortCode
            || String(item.qr_id || '').trim().toUpperCase() === cleanQrId
        );
        const mergedRecord = index >= 0
            ? { ...history[index], ...record }
            : { ...record };

        ensureQrTrackingFields(mergedRecord);
        if (index >= 0) {
            history[index] = mergedRecord;
        } else {
            history.unshift(mergedRecord);
        }
        ensureQrShortLinks(history);
        writeQrHistory(history);

        return true;
    }

    function getQrUrlFallback(qrId, explicitExpiry) {
        let params;
        try {
            params = new URLSearchParams(window.location.search);
        } catch (e) {
            params = new URLSearchParams();
        }

        const pathMatch = String(window.location.pathname || '').match(/\/q\/([^/]+)\/?$/i);
        let pathCode = null;
        if (pathMatch) {
            try {
                pathCode = decodeURIComponent(pathMatch[1]);
            } catch (e) {
                pathCode = pathMatch[1];
            }
        }
        const urlQrId = params.get('short_code') || params.get('qr_id') || params.get('qr') || pathCode;
        const urlRecord = urlQrId ? (findQrRecord(urlQrId) || findQrRecordByShortCode(urlQrId)) : null;
        const matchesUrlQr = urlQrId && (
            String(urlQrId).trim().toUpperCase() === String(qrId || '').trim().toUpperCase()
            || String(urlRecord?.qr_id || '').trim().toUpperCase() === String(qrId || '').trim().toUpperCase()
        );
        const rawExpiry = explicitExpiry !== undefined && explicitExpiry !== null
            ? explicitExpiry
            : (matchesUrlQr ? params.get('exp') || params.get('expires_at') : null);
        let expiresAtMs = Number.NaN;
        if (rawExpiry !== null && rawExpiry !== undefined && String(rawExpiry).trim() !== '') {
            const numericExpiry = Number(rawExpiry);
            if (Number.isFinite(numericExpiry)) {
                expiresAtMs = numericExpiry < 100000000000 ? numericExpiry * 1000 : numericExpiry;
            } else {
                expiresAtMs = new Date(String(rawExpiry)).getTime();
            }
        }

        const record = findQrRecord(qrId) || findQrRecordByShortCode(qrId);
        const projectName = record?.project_name || (matchesUrlQr ? params.get('prj') || params.get('proyek') : '') || '';
        const contractNumber = record?.contract_number || record?.project_code || (matchesUrlQr ? params.get('ctr') : '') || '';
        const clientName = record?.client_name || (matchesUrlQr ? params.get('cln') : '') || '';
        const picName = record?.pic_name || record?.personnel_name || (matchesUrlQr ? params.get('pic') || params.get('personel') : '') || '';
        const category = record?.category_id || record?.category || (matchesUrlQr ? params.get('auto_category') || params.get('category') || params.get('kategori') : '') || '';
        const normalizedCategory = normalizeCategoryCode(category);
        const mode = record?.mode || (matchesUrlQr ? params.get('mode') : '') || '';
        const expiryDate = Number.isFinite(expiresAtMs) ? new Date(expiresAtMs) : null;
        const hasValidExpiry = expiryDate && Number.isFinite(expiryDate.getTime());

        return {
            expires_at_ms: hasValidExpiry ? expiresAtMs : null,
            expires_at: hasValidExpiry ? expiryDate.toISOString() : null,
            project_name: projectName,
            contract_number: contractNumber,
            client_name: clientName,
            pic_name: picName,
            category_id: normalizedCategory || category,
            category: normalizedCategory || category,
            locked_category: normalizeCategoryCode(record?.locked_category) || normalizedCategory,
            mode,
            short_code: record?.short_code || '',
            short_url: record?.short_url || '',
            qr_type: record?.qr_type || (matchesUrlQr
                ? params.get('type') || (String(qrId || '').toUpperCase() === 'QR-GENERAL' ? 'general' : 'project')
                : '')
        };
    }

    function evaluateQrAccess(qrId, explicitExpiry) {
        const requestedId = String(qrId || getActiveQrId() || '').trim();
        const requestedRecord = requestedId ? findQrRecord(requestedId) : null;
        const cleanId = String(requestedRecord?.qr_id || requestedId).trim();
        if (!cleanId) {
            return {
                hasQr: false,
                exists: false,
                valid: true,
                reason: 'none',
                qr_id: null,
                item: null,
                expires_at: null,
                revoked_reason: null,
                remainingMs: null
            };
        }

        const item = findQrRecord(cleanId);
        const urlFallback = getQrUrlFallback(cleanId, explicitExpiry);
        if (!item) {
            if (cleanId.toUpperCase() === 'QR-GENERAL') {
                const generalItem = buildGeneralQrRecord();
                if (urlFallback.expires_at_ms !== null && urlFallback.expires_at_ms <= Date.now()) {
                    return {
                        hasQr: true,
                        exists: true,
                        valid: false,
                        reason: 'expired',
                        qr_id: generalItem.qr_id,
                        item: generalItem,
                        expires_at: urlFallback.expires_at,
                        expires_at_ms: urlFallback.expires_at_ms,
                        revoked_reason: null,
                        remainingMs: 0,
                        ...urlFallback
                    };
                }
                return {
                    hasQr: true,
                    exists: true,
                    valid: true,
                    reason: 'active',
                    qr_id: generalItem.qr_id,
                    item: generalItem,
                    ...urlFallback,
                    revoked_reason: null,
                    remainingMs: urlFallback.expires_at_ms === null ? null : urlFallback.expires_at_ms - Date.now()
                };
            }
            if (urlFallback.expires_at_ms !== null && urlFallback.expires_at_ms <= Date.now()) {
                return {
                    hasQr: true,
                    exists: false,
                    valid: false,
                    reason: 'expired',
                    qr_id: cleanId,
                    item: null,
                    ...urlFallback,
                    revoked_reason: null,
                    remainingMs: 0
                };
            }
            return {
                hasQr: true,
                exists: false,
                valid: true,
                reason: 'unregistered',
                qr_id: cleanId,
                item: null,
                ...urlFallback,
                revoked_reason: null,
                remainingMs: urlFallback.expires_at_ms === null ? null : urlFallback.expires_at_ms - Date.now()
            };
        }

        if (item.is_revoked) {
            return {
                hasQr: true,
                exists: true,
                valid: false,
                reason: 'revoked',
                qr_id: item.qr_id,
                item,
                expires_at: item.expires_at || null,
                expires_at_ms: item.expires_at_ms,
                project_name: item.project_name || '',
                contract_number: item.contract_number || item.project_code || '',
                client_name: item.client_name || '',
                pic_name: item.pic_name || item.personnel_name || '',
                qr_type: item.qr_type || 'project',
                revoked_reason: item.revoked_reason || null,
                remainingMs: 0
            };
        }

        if (item.expires_at_ms !== null && item.expires_at_ms !== undefined) {
            const expMs = Number(item.expires_at_ms);
            const nowMs = Date.now();
            if (!Number.isNaN(expMs) && expMs <= nowMs) {
                return {
                    hasQr: true,
                    exists: true,
                    valid: false,
                    reason: 'expired',
                    qr_id: item.qr_id,
                    item,
                    expires_at: item.expires_at,
                    expires_at_ms: expMs,
                    project_name: item.project_name || '',
                    contract_number: item.contract_number || item.project_code || '',
                    client_name: item.client_name || '',
                    pic_name: item.pic_name || item.personnel_name || '',
                    qr_type: item.qr_type || 'project',
                    revoked_reason: null,
                    remainingMs: 0
                };
            }
            if (!Number.isNaN(expMs)) {
                return {
                    hasQr: true,
                    exists: true,
                    valid: true,
                    reason: 'active',
                    qr_id: item.qr_id,
                    item,
                    expires_at: item.expires_at,
                    expires_at_ms: expMs,
                    project_name: item.project_name || '',
                    contract_number: item.contract_number || item.project_code || '',
                    client_name: item.client_name || '',
                    pic_name: item.pic_name || item.personnel_name || '',
                    qr_type: item.qr_type || 'project',
                    revoked_reason: null,
                    remainingMs: Math.max(0, expMs - nowMs)
                };
            }
        }

        return {
            hasQr: true,
            exists: true,
            valid: true,
            reason: 'active',
            qr_id: item.qr_id,
            item,
            expires_at: null,
            expires_at_ms: null,
            project_name: item.project_name || '',
            contract_number: item.contract_number || item.project_code || '',
            client_name: item.client_name || '',
            pic_name: item.pic_name || item.personnel_name || '',
            qr_type: item.qr_type || 'project',
            revoked_reason: null,
            remainingMs: null
        };
    }

    function buildGeneralQrRecord() {
        const origin = window.location.origin || '';
        return {
            id: 'qr-general',
            qr_id: 'QR-GENERAL',
            title: 'Tautan Survei Umum (Non-Kontrak)',
            project_name: 'Survei Umum (Non-Kontrak)',
            project_code: 'GENERAL',
            personnel_name: 'Layanan Umum LRS',
            category_id: 'all',
            category: 'all',
            category_name: 'Semua Lingkup',
            url: `${origin}/?qr=qr-general`,
            type: 'general',
            created_at: new Date().toISOString(),
            expires_at: null,
            expires_at_ms: null,
            expiry_preset: 'never',
            qr_type: 'general',
            is_revoked: false,
            revoked_reason: null,
            open_count: 0,
            submit_count: 0,
            last_opened_at: null,
            last_submitted_at: null,
            last_device: null,
            visit_logs: []
        };
    }

    function pushVisitSession(item, sessionEntry) {
        if (!Array.isArray(item.visit_logs)) {
            item.visit_logs = [];
        }
        item.visit_logs.unshift(sessionEntry);
        if (item.visit_logs.length > MAX_VISIT_LOGS) {
            item.visit_logs = item.visit_logs.slice(0, MAX_VISIT_LOGS);
        }
    }

    /**
     * Simpan qr_id & visit_id aktif ke sessionStorage dan lrs_active_session (localStorage).
     */
    function persistActiveQrId(qrId, visitId) {
        if (!qrId) return;
        const cleanId = String(qrId).trim();
        if (!cleanId) return;

        try {
            sessionStorage.setItem(ACTIVE_QR_SESSION_KEY, cleanId);
            if (visitId) {
                sessionStorage.setItem(`lrs_qr_visit_${cleanId}`, String(visitId));
            }
        } catch (e) {}

        try {
            const session = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || '{}');
            if (typeof session === 'object' && session !== null) {
                session.qr_id = cleanId;
                if (visitId) {
                    session.visit_id = String(visitId);
                } else if (!session.visit_id) {
                    const existingVisit = getActiveVisitId(cleanId);
                    if (existingVisit) session.visit_id = existingVisit;
                }
                localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
            }
        } catch (e) {}
    }

    function getActiveVisitId(qrId) {
        const cleanId = String(qrId || getActiveQrId() || '').trim();
        if (cleanId) {
            try {
                const sessVisit = sessionStorage.getItem(`lrs_qr_visit_${cleanId}`);
                if (sessVisit && sessVisit.trim()) {
                    return sessVisit.trim();
                }
            } catch (e) {}
        }

        try {
            const session = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || '{}');
            if (session && session.visit_id && (!cleanId || !session.qr_id || session.qr_id === cleanId)) {
                return String(session.visit_id).trim();
            }
        } catch (e) {}

        return null;
    }

    function clearActiveQrSession(qrId) {
        const cleanId = String(qrId || getActiveQrId() || '').trim();
        try {
            sessionStorage.removeItem(ACTIVE_QR_SESSION_KEY);
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
            if (cleanId) {
                sessionStorage.removeItem(`lrs_qr_visit_${cleanId}`);
                sessionStorage.removeItem(`lrs_qr_opened_${cleanId}`);
            }
        } catch (e) {}
        try {
            localStorage.removeItem(SESSION_STORAGE_KEY);
        } catch (e) {}
    }

    function hydrateProjectSession(qrId, metadata) {
        const cleanId = String(qrId || getActiveQrId() || '').trim();
        const record = findQrRecord(cleanId);
        const project = {
            ...getQrUrlFallback(cleanId, null),
            ...(record || {}),
            ...(metadata && typeof metadata === 'object' ? metadata : {})
        };
        let session = {};
        try {
            session = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || '{}');
            if (!session || typeof session !== 'object' || Array.isArray(session)) session = {};
        } catch (e) {
            session = {};
        }

        if (session.qr_id && cleanId && String(session.qr_id).toUpperCase() !== cleanId.toUpperCase()) {
            session = {};
        }
        session.qr_id = cleanId || session.qr_id || null;
        if (project.project_name) session.project_name = project.project_name;
        if (project.contract_number) {
            session.contract_number = project.contract_number;
            session.project_code = project.contract_number;
        }
        if (project.respondent_name) {
            session.client_name = project.respondent_name;
            session.respondent_name = project.respondent_name;
        } else if (project.client_name) {
            session.client_name = project.client_name;
        }
        if (project.client_institution) {
            session.client_institution = project.client_institution;
        } else if (project.client_name) {
            session.client_institution = project.client_name;
        }
        if (project.client_section) session.client_section = project.client_section;
        if (project.client_role) session.client_role = project.client_role;
        if (project.client_phone) session.client_phone = project.client_phone;
        if (project.pic_name) {
            session.pic_name = project.pic_name;
            session.personnel_name = project.pic_name;
            session.accompanying_personnel = project.pic_name;
        }
        const rawCatVal = project.locked_category || project.category_id || project.category || '';
        const normalizedCat = normalizeCategoryCode(rawCatVal);
        const category = normalizedCat || String(rawCatVal).trim().toUpperCase();
        const isGeneral = project.qr_type === 'general'
            || project.mode === 'general'
            || String(cleanId || '').toUpperCase() === 'QR-GENERAL';
        const lockedCategory = !isGeneral && normalizedCat ? normalizedCat : null;
        if (category) {
            session.category = category;
            session.category_id = category.toLowerCase() === 'all' ? 'all' : category;
        }
        session.locked_category = lockedCategory;
        session.mode = isGeneral ? 'general' : (project.mode || 'project');
        if (project.short_code) session.short_code = project.short_code;
        if (project.qr_type) {
            session.qr_type = project.qr_type;
            session.survey_source = project.qr_type === 'general' ? 'general' : 'contract';
        }

        try {
            localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
        } catch (e) {}
        if (cleanId) persistActiveQrId(cleanId, getActiveVisitId(cleanId));
        return session;
    }

    /**
     * Ambil qr_id aktif dari URL query, sessionStorage, atau lrs_active_session.
     */
    function getActiveQrId() {
        try {
            const params = new URLSearchParams(window.location.search);
            const pathMatch = String(window.location.pathname || '').match(/\/q\/([^/]+)\/?$/i);
            let pathCode = null;
            if (pathMatch) {
                try {
                    pathCode = decodeURIComponent(pathMatch[1]);
                } catch (e) {
                    pathCode = pathMatch[1];
                }
            }
            const urlQrId = params.get('short_code') || params.get('qr_id') || params.get('qr') || pathCode;
            if (urlQrId && urlQrId.trim()) {
                const record = findQrRecord(urlQrId) || findQrRecordByShortCode(urlQrId);
                return String(record?.qr_id || urlQrId).trim();
            }
        } catch (e) {}

        try {
            const sessQr = sessionStorage.getItem(ACTIVE_QR_SESSION_KEY);
            if (sessQr && sessQr.trim()) {
                const record = findQrRecord(sessQr) || findQrRecordByShortCode(sessQr);
                return String(record?.qr_id || sessQr).trim();
            }
        } catch (e) {}

        try {
            const session = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || '{}');
            if (session && session.qr_id) {
                const record = findQrRecord(session.qr_id) || findQrRecordByShortCode(session.qr_id);
                return String(record?.qr_id || session.qr_id).trim();
            }
        } catch (e) {}

        return null;
    }

    /**
     * Catat sesi kunjungan baru (1 tab/sesi = 1 kartu visit_logs) saat tautan QR dibuka/dipindai.
     */
    function trackQrOpened(qrId) {
        const cleanId = String(qrId || '').trim();
        if (!cleanId) return false;

        const accessCheck = evaluateQrAccess(cleanId);
        if (!accessCheck.valid) {
            return false;
        }

        const visitKey = `lrs_qr_visit_${cleanId}`;
        let existingVisitId = null;
        try {
            existingVisitId = sessionStorage.getItem(visitKey);
        } catch (e) {}

        if (existingVisitId) {
            persistActiveQrId(cleanId, existingVisitId);
            return false;
        }

        const visitId = generateVisitId();
        persistActiveQrId(cleanId, visitId);
        try {
            sessionStorage.setItem(`lrs_qr_opened_${cleanId}`, '1');
        } catch (e) {}

        const nowIso = new Date().toISOString();
        const device = detectDeviceType();
        const history = readQrHistory().map(ensureQrTrackingFields);

        let target = history.find(item => item.qr_id === cleanId);
        if (!target && cleanId === 'QR-GENERAL') {
            target = buildGeneralQrRecord();
            history.unshift(target);
        }
        if (!target) {
            return false;
        }

        target.open_count += 1;
        target.last_opened_at = nowIso;
        target.last_device = device;
        pushVisitSession(target, {
            visit_id: visitId,
            status: 'opened',
            opened_at: nowIso,
            submitted_at: null,
            duration_seconds: null,
            device: device,
            respondent_id: null,
            submissions: []
        });

        writeQrHistory(history);
        return true;
    }

    /**
     * Perbarui sesi kunjungan yang sedang berjalan menjadi 'submitted' (atau buat fallback jika belum ada).
     */
    function trackQrSubmitted(qrId, respondentId, submissionDetail) {
        const cleanId = String(qrId || getActiveQrId() || '').trim();
        if (!cleanId) return false;

        const accessCheck = evaluateQrAccess(cleanId);
        if (!accessCheck.valid) {
            return false;
        }

        const nowIso = (submissionDetail && submissionDetail.submitted_at) || new Date().toISOString();
        const device = detectDeviceType();
        const history = readQrHistory().map(ensureQrTrackingFields);

        let target = history.find(item => item.qr_id === cleanId);
        if (!target && cleanId === 'QR-GENERAL') {
            target = buildGeneralQrRecord();
            history.unshift(target);
        }
        if (!target) {
            return false;
        }

        let visitId = getActiveVisitId(cleanId);
        let visitSession = visitId
            ? target.visit_logs.find(v => v && v.visit_id === visitId)
            : null;

        const detailObj = {
            survey_ref: (submissionDetail && submissionDetail.survey_ref) || null,
            category_name: (submissionDetail && submissionDetail.category_name) || target.category_name || 'Survei Layanan LRS',
            submitted_at: nowIso
        };

        if (visitSession) {
            const wasFirstSubmitInVisit = visitSession.status !== 'submitted';
            const openedMs = new Date(visitSession.opened_at || nowIso).getTime();
            const submittedMs = new Date(nowIso).getTime();
            const durationSec = Number.isFinite(openedMs) && Number.isFinite(submittedMs)
                ? Math.max(1, Math.round((submittedMs - openedMs) / 1000))
                : 1;

            visitSession.status = 'submitted';
            visitSession.submitted_at = nowIso;
            visitSession.duration_seconds = durationSec;
            visitSession.device = visitSession.device || device;
            visitSession.respondent_id = respondentId || visitSession.respondent_id || null;
            if (!Array.isArray(visitSession.submissions)) {
                visitSession.submissions = [];
            }
            visitSession.submissions.push(detailObj);

            if (wasFirstSubmitInVisit) {
                target.submit_count += 1;
            }
        } else {
            // Fallback jika sesi dibuka sebelum pelacakan visit_id aktif
            visitId = visitId || generateVisitId();
            persistActiveQrId(cleanId, visitId);
            target.open_count += 1;
            target.submit_count += 1;
            target.last_opened_at = target.last_opened_at || nowIso;
            pushVisitSession(target, {
                visit_id: visitId,
                status: 'submitted',
                opened_at: nowIso,
                submitted_at: nowIso,
                duration_seconds: 1,
                device: device,
                respondent_id: respondentId || null,
                submissions: [detailObj]
            });
        }

        target.last_submitted_at = nowIso;
        target.last_device = device;

        writeQrHistory(history);
        return true;
    }

    window.LrsQrTracker = {
        EXPIRY_PRESET_LABELS,
        detectDeviceType,
        generateUniqueShortCode,
        buildShortUrl,
        ensureQrShortLinks,
        persistActiveQrId,
        getActiveQrId,
        getActiveVisitId,
        clearActiveQrSession,
        hydrateProjectSession,
        normalizeCategoryCode,
        normalizeVisitLogs,
        ensureQrTrackingFields,
        computeExpiryIso,
        formatRemainingDuration,
        findQrRecord,
        findQrRecordByShortCode,
        upsertQrRecord,
        evaluateQrAccess,
        trackQrOpened,
        trackQrSubmitted
    };
})();
