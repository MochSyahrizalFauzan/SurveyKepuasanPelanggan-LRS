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
            const parsed = JSON.parse(localStorage.getItem(QR_STORAGE_KEY) || '[]');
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
        return item;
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
            category_name: 'Semua Lingkup',
            url: `${origin}/form?mode=general&qr_id=QR-GENERAL`,
            created_at: new Date().toISOString(),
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

    /**
     * Ambil qr_id aktif dari URL query, sessionStorage, atau lrs_active_session.
     */
    function getActiveQrId() {
        try {
            const params = new URLSearchParams(window.location.search);
            const urlQrId = params.get('qr_id');
            if (urlQrId && urlQrId.trim()) {
                return urlQrId.trim();
            }
        } catch (e) {}

        try {
            const sessQr = sessionStorage.getItem(ACTIVE_QR_SESSION_KEY);
            if (sessQr && sessQr.trim()) {
                return sessQr.trim();
            }
        } catch (e) {}

        try {
            const session = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || '{}');
            if (session && session.qr_id) {
                return String(session.qr_id).trim();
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
        detectDeviceType,
        persistActiveQrId,
        getActiveQrId,
        getActiveVisitId,
        normalizeVisitLogs,
        trackQrOpened,
        trackQrSubmitted
    };
})();
