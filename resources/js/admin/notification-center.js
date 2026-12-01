/**
 * PT Len Railway Systems — Centralized Notification & Deep-Link Navigation Center
 * Mengelola badge unread lonceng topbar, isi dropdown notifikasi (Survei & Keluhan),
 * sinkronisasi is_read dua arah (lrs_survey_data <-> lrs_complaint_data <-> lrs_notification_logs),
 * real-time sync antar-tab/dalam-tab, serta deep-link navigasi ke modal rincian terkait.
 */
(function () {
    'use strict';

    const SURVEY_KEY = 'lrs_survey_data';
    const COMPLAINT_KEY = 'lrs_complaint_data';
    const NOTIF_LOG_KEY = 'lrs_notification_logs';
    const DISMISSED_KEY = 'lrs_dismissed_notifications';
    const NEW_THRESHOLD_MS = 15 * 60 * 1000;

    let drawerFilterMode = 'all';

    /**
     * Penyimpanan target yang baru masuk pada sesi aktif (Map<'entity:REF', timestampMs>).
     */
    const sessionNewTargets = new Map();
    const lastBadgeCounts = {
        survey: null,
        complaint: null
    };

    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function readArray(key) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function writeArray(key, arr) {
        try {
            localStorage.setItem(key, JSON.stringify(arr));
            return true;
        } catch (e) {
            console.error(`[LrsNotificationCenter] Gagal menyimpan ${key}:`, e);
            return false;
        }
    }

    function normalizeRef(ref) {
        return String(ref || '').trim().toUpperCase().replace(/^#/, '');
    }

    function makeTargetKey(entityType, targetRef) {
        const cleanRef = normalizeRef(targetRef);
        const typePart = String(entityType || 'unknown').toLowerCase();
        return cleanRef ? `${typePart}:${cleanRef}` : '';
    }

    function parseTimestampMs(ts) {
        if (!ts) return NaN;
        if (typeof ts === 'number') return Number.isFinite(ts) ? ts : NaN;
        const raw = String(ts).trim();
        if (!raw) return NaN;
        // Tangani format 'YYYY-MM-DD HH:mm' atau ISO 8601
        const normalized = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(raw)
            ? raw.replace(' ', 'T')
            : raw;
        const ms = new Date(normalized).getTime();
        return Number.isNaN(ms) ? NaN : ms;
    }

    function pruneExpiredSessionTargets(nowMs) {
        const current = typeof nowMs === 'number' ? nowMs : Date.now();
        sessionNewTargets.forEach((recordedAt, key) => {
            if (current - recordedAt > NEW_THRESHOLD_MS) {
                sessionNewTargets.delete(key);
            }
        });
    }

    function formatDismissKey(entityType, targetRef) {
        const cleanRef = normalizeRef(targetRef);
        const typePart = String(entityType || '').toLowerCase();
        if (!cleanRef || (typePart !== 'survey' && typePart !== 'complaint')) return '';
        return typePart === 'complaint' ? `complaint:#${cleanRef}` : `survey:${cleanRef}`;
    }

    function normalizeDismissEntry(entry) {
        const raw = String(entry || '').trim();
        const colonIdx = raw.indexOf(':');
        if (colonIdx <= 0) return '';
        const typePart = raw.slice(0, colonIdx).trim().toLowerCase();
        const refPart = normalizeRef(raw.slice(colonIdx + 1));
        return refPart ? `${typePart}:${refPart}` : '';
    }

    function getDismissedKeys() {
        return readArray(DISMISSED_KEY).filter(item => typeof item === 'string' && item.includes(':'));
    }

    function getDismissedKeySet() {
        const set = new Set();
        getDismissedKeys().forEach(entry => {
            const norm = normalizeDismissEntry(entry);
            if (norm) set.add(norm);
        });
        return set;
    }

    function saveDismissedKeys(keys) {
        return writeArray(DISMISSED_KEY, Array.isArray(keys) ? keys : []);
    }

    function undismissTargets(targetEntries) {
        const toRestore = new Set((Array.isArray(targetEntries) ? targetEntries : []).map(normalizeDismissEntry).filter(Boolean));
        if (toRestore.size === 0) return false;

        const existing = getDismissedKeys();
        const next = existing.filter(entry => !toRestore.has(normalizeDismissEntry(entry)));
        if (next.length !== existing.length) {
            saveDismissedKeys(next);
            return true;
        }
        return false;
    }

    function registerNewArrival(entityType, targetRef, recordedAtMs) {
        const cleanRef = normalizeRef(targetRef);
        if (!cleanRef) return;
        const resolvedType = entityType || resolveNotifLogMeta({ target_ref: targetRef }).entityType;
        const key = makeTargetKey(resolvedType, cleanRef);
        if (key) {
            sessionNewTargets.set(key, typeof recordedAtMs === 'number' ? recordedAtMs : Date.now());
            // Pastikan notifikasi baru yang masuk kembali tampil di laci
            undismissTargets([formatDismissKey(resolvedType, cleanRef)]);
        }
    }

    function clearSessionNewTarget(entityType, targetRef) {
        const cleanRef = normalizeRef(targetRef);
        if (!cleanRef) return;
        if (entityType) {
            sessionNewTargets.delete(makeTargetKey(entityType, cleanRef));
        } else {
            sessionNewTargets.delete(makeTargetKey('survey', cleanRef));
            sessionNewTargets.delete(makeTargetKey('complaint', cleanRef));
            sessionNewTargets.delete(makeTargetKey('unknown', cleanRef));
        }
    }

    /**
     * Klasifikasi status notifikasi terpusat: 'new' | 'unread' | 'read'.
     */
    function getNotificationState(item, referenceNowMs) {
        if (!item || typeof item !== 'object') return 'read';
        const nowMs = typeof referenceNowMs === 'number' ? referenceNowMs : Date.now();
        pruneExpiredSessionTargets(nowMs);

        let isRead = true;
        if (item.isRead !== undefined && item.isRead !== null) {
            isRead = Boolean(item.isRead);
        } else if (item.is_read !== undefined && item.is_read !== null) {
            isRead = Boolean(item.is_read);
        } else if (item.entityType === 'complaint' || item.ticket_id) {
            isRead = String(item.status || 'Open').toLowerCase() !== 'open';
        }

        if (isRead) return 'read';

        const meta = (item.entityType && item.targetRef !== undefined)
            ? { entityType: item.entityType, targetRef: item.targetRef }
            : resolveNotifLogMeta(item);
        const targetKey = makeTargetKey(meta.entityType, meta.targetRef);

        if (targetKey && sessionNewTargets.has(targetKey)) {
            const recordedAt = sessionNewTargets.get(targetKey);
            if (nowMs - recordedAt <= NEW_THRESHOLD_MS) {
                return 'new';
            }
            sessionNewTargets.delete(targetKey);
        }

        const itemTimeMs = parseTimestampMs(item.timestamp || item.submitted_at || item.created_at);
        if (!Number.isNaN(itemTimeMs)) {
            const ageMs = nowMs - itemTimeMs;
            if (ageMs >= -60000 && ageMs <= NEW_THRESHOLD_MS) {
                return 'new';
            }
        }

        return 'unread';
    }

    /**
     * Parsing backward-compatible untuk entri lrs_notification_logs lama
     * yang mungkin belum memiliki entity_type / target_ref / is_read / severity.
     */
    function resolveNotifLogMeta(log) {
        if (!log || typeof log !== 'object') {
            return { entityType: null, targetRef: '', isRead: true, severity: 'normal' };
        }

        const rawRef = String(log.target_ref || log.reference_no || '').trim();
        let targetRef = rawRef;
        if (!targetRef) {
            const textPool = `${log.type || ''} ${log.recipient || ''} ${log.message || ''}`;
            const srvMatch = textPool.match(/\bSRV-[A-Z0-9-]+\b/i);
            const tktMatch = textPool.match(/#?TKT-[A-Z0-9-]+\b/i);
            if (srvMatch) targetRef = srvMatch[0].toUpperCase();
            else if (tktMatch) targetRef = tktMatch[0].toUpperCase();
        }

        let entityType = log.entity_type || null;
        if (!entityType && targetRef) {
            const clean = normalizeRef(targetRef);
            if (clean.startsWith('SRV-')) entityType = 'survey';
            else if (clean.startsWith('TKT-')) entityType = 'complaint';
        }
        if (!entityType) {
            const typeLower = String(log.type || '').toLowerCase();
            if (typeLower.includes('keluhan') || typeLower.includes('tiket')) entityType = 'complaint';
            else if (typeLower.includes('survei')) entityType = 'survey';
        }

        const severity = log.severity || 'normal';
        const isRead = log.is_read === undefined || log.is_read === null ? true : Boolean(log.is_read);

        return {
            entityType,
            targetRef,
            isRead,
            severity
        };
    }

    function getRelativeTime(isoString) {
        if (!isoString) return 'Baru saja';
        const past = new Date(isoString).getTime();
        if (Number.isNaN(past)) return 'Baru saja';
        const diffSec = Math.floor((Date.now() - past) / 1000);

        if (diffSec < 60) return 'Baru saja';
        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return `${diffMin} menit lalu`;
        const diffHour = Math.floor(diffMin / 60);
        if (diffHour < 24) return `${diffHour} jam lalu`;
        const diffDay = Math.floor(diffHour / 24);
        if (diffDay < 7) return `${diffDay} hari lalu`;

        try {
            return new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            }).format(new Date(past)) + ' WIB';
        } catch (e) {
            return `${diffDay} hari lalu`;
        }
    }

    function getSurveyLowScoreCount(survey) {
        if (!survey || !Array.isArray(survey.answers)) return 0;
        return survey.answers.filter(a => Number(a.kepuasan) > 0 && Number(a.kepuasan) < 4).length;
    }

    function getCombinedNotifications() {
        const surveys = readArray(SURVEY_KEY);
        const complaints = readArray(COMPLAINT_KEY);
        const items = [];

        surveys.forEach((s, idx) => {
            if (!s || typeof s !== 'object') return;
            const refNo = s.reference_no || `SRV-${String(idx + 1).padStart(4, '0')}`;
            const lowCount = getSurveyLowScoreCount(s);
            items.push({
                entityType: 'survey',
                targetRef: refNo,
                title: s.category_name || `Kategori ${s.category_id || 'B'}`,
                actorLabel: s.client_name || s.respondent_id || 'Responden Klien',
                projectLabel: s.project_name || 'Proyek LRS',
                timestamp: s.submitted_at || null,
                isRead: s.is_read !== false,
                severity: lowCount > 0 ? 'warning' : 'normal',
                lowScoreCount: lowCount,
                urgency: null
            });
        });

        complaints.forEach((c, idx) => {
            if (!c || typeof c !== 'object') return;
            const tktRef = c.ticket_id || c.ticket_number || c.id || `TKT-${String(idx + 1).padStart(4, '0')}`;
            const urg = String(c.urgency || 'Sedang');
            const urgLower = urg.toLowerCase();
            const isCritical = urgLower === 'kritis' || urgLower === 'tinggi' || urgLower === 'high' || urgLower === 'critical';
            const statusLower = String(c.status || 'Open').toLowerCase();
            // Kompatibilitas data lama: jika is_read belum ada pada status Open, anggap belum dibaca
            const isRead = c.is_read !== undefined && c.is_read !== null
                ? Boolean(c.is_read)
                : (statusLower !== 'open');

            items.push({
                entityType: 'complaint',
                targetRef: tktRef,
                title: c.title || c.subject || c.category || 'Keluhan Klien',
                actorLabel: c.reporter_name || c.client_name || 'Klien Portal',
                projectLabel: c.project_name || 'Proyek LRS',
                timestamp: c.created_at || c.submitted_at || null,
                isRead,
                severity: isCritical ? 'critical' : 'warning',
                lowScoreCount: 0,
                urgency: urg
            });
        });

        items.sort((a, b) => {
            const ta = a.timestamp ? new Date(a.timestamp).getTime() : 0;
            const tb = b.timestamp ? new Date(b.timestamp).getTime() : 0;
            return tb - ta;
        });

        return items;
    }

    function getUrgencyBadgeClass(urgency) {
        const u = String(urgency || '').toLowerCase();
        if (u === 'kritis' || u === 'critical') return 'bg-rose-50 text-rose-700 border-rose-200';
        if (u === 'tinggi' || u === 'high') return 'bg-amber-50 text-amber-800 border-amber-200';
        if (u === 'rendah' || u === 'low') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        return 'bg-blue-50 text-[#003B73] border-blue-200';
    }

    function applyBadgeElement(el, count, shouldPulse, isFlexBadge) {
        if (!el) return;
        const formatted = count > 99 ? '99+' : String(count);
        if (count > 0) {
            el.textContent = formatted;
            el.classList.remove('hidden');
            if (isFlexBadge) el.classList.add('flex');
            if (shouldPulse) {
                el.classList.add('scale-125', 'ring-2', 'ring-sky-300/70');
                setTimeout(() => {
                    el.classList.remove('scale-125', 'ring-2', 'ring-sky-300/70');
                }, 320);
            }
        } else {
            el.textContent = '0';
            el.classList.add('hidden');
            if (isFlexBadge) el.classList.remove('flex');
        }
    }

    /**
     * Sinkronkan badge unread pada Sidebar (Data Survei & Keluhan) untuk Desktop Expanded,
     * Desktop Collapsed (Focus Mode), dan Mobile Drawer.
     */
    function syncSidebarBadges(precomputedItems) {
        const items = Array.isArray(precomputedItems) ? precomputedItems : getCombinedNotifications();
        let unreadSurveyCount = 0;
        let unreadComplaintCount = 0;

        items.forEach(item => {
            if (!item || item.isRead) return;
            if (item.entityType === 'survey') unreadSurveyCount++;
            else if (item.entityType === 'complaint') unreadComplaintCount++;
        });

        const surveyChanged = lastBadgeCounts.survey !== null && lastBadgeCounts.survey !== unreadSurveyCount;
        const complaintChanged = lastBadgeCounts.complaint !== null && lastBadgeCounts.complaint !== unreadComplaintCount;
        lastBadgeCounts.survey = unreadSurveyCount;
        lastBadgeCounts.complaint = unreadComplaintCount;

        applyBadgeElement(document.getElementById('tab-survey-badge'), unreadSurveyCount, surveyChanged, false);
        applyBadgeElement(document.getElementById('tab-survey-badge-collapsed'), unreadSurveyCount, surveyChanged, true);
        applyBadgeElement(document.getElementById('mobile-survey-badge'), unreadSurveyCount, false, false);

        applyBadgeElement(document.getElementById('tab-complaint-badge'), unreadComplaintCount, complaintChanged, false);
        applyBadgeElement(document.getElementById('tab-complaint-badge-collapsed'), unreadComplaintCount, complaintChanged, true);
        applyBadgeElement(document.getElementById('mobile-complaint-badge'), unreadComplaintCount, false, false);
    }

    function renderStateBadgeHtml(state) {
        if (state === 'new') {
            return `
                <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-black bg-sky-600 text-white shadow-2xs shrink-0">
                    <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                    <span>Baru</span>
                </span>
            `;
        }
        if (state === 'unread') {
            return `
                <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold bg-blue-50 text-[#003B73] border border-blue-200 shrink-0">
                    <span class="w-1.5 h-1.5 rounded-full bg-[#003B73]"></span>
                    <span>Belum Dibaca</span>
                </span>
            `;
        }
        return `
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-slate-100 text-slate-400 border border-slate-200/80 shrink-0">
                <svg class="w-2.5 h-2.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
                <span>Dibaca</span>
            </span>
        `;
    }

    function getDrawerItems(precomputedItems) {
        const items = Array.isArray(precomputedItems) ? precomputedItems : getCombinedNotifications();
        const dismissedSet = getDismissedKeySet();
        return items.filter(item => !dismissedSet.has(makeTargetKey(item.entityType, item.targetRef)));
    }

    function syncDrawerFilterUI(drawerAllCount, drawerUnreadCount, drawerReadCount) {
        const allBtn = document.getElementById('notif-filter-all');
        const unreadBtn = document.getElementById('notif-filter-unread');
        const allCountEl = document.getElementById('notif-filter-count-all');
        const unreadCountEl = document.getElementById('notif-filter-count-unread');
        const clearBtn = document.getElementById('btn-clear-read-notifications');

        if (allCountEl) allCountEl.textContent = String(drawerAllCount);
        if (unreadCountEl) unreadCountEl.textContent = String(drawerUnreadCount);

        const activeBtnCls = ['bg-[#003B73]', 'text-white', 'shadow-2xs'];
        const inactiveBtnCls = ['bg-white', 'text-slate-600', 'hover:text-slate-900', 'border', 'border-slate-200'];
        const activeBadgeCls = ['bg-white/20', 'text-white'];
        const inactiveBadgeCls = ['bg-slate-100', 'text-slate-700'];

        if (allBtn && unreadBtn) {
            const isUnreadMode = drawerFilterMode === 'unread';
            allBtn.setAttribute('aria-selected', isUnreadMode ? 'false' : 'true');
            unreadBtn.setAttribute('aria-selected', isUnreadMode ? 'true' : 'false');

            if (isUnreadMode) {
                allBtn.classList.remove(...activeBtnCls);
                allBtn.classList.add(...inactiveBtnCls);
                unreadBtn.classList.remove(...inactiveBtnCls);
                unreadBtn.classList.add(...activeBtnCls);
                if (allCountEl) { allCountEl.classList.remove(...activeBadgeCls); allCountEl.classList.add(...inactiveBadgeCls); }
                if (unreadCountEl) { unreadCountEl.classList.remove(...inactiveBadgeCls); unreadCountEl.classList.add(...activeBadgeCls); }
            } else {
                unreadBtn.classList.remove(...activeBtnCls);
                unreadBtn.classList.add(...inactiveBtnCls);
                allBtn.classList.remove(...inactiveBtnCls);
                allBtn.classList.add(...activeBtnCls);
                if (unreadCountEl) { unreadCountEl.classList.remove(...activeBadgeCls); unreadCountEl.classList.add(...inactiveBadgeCls); }
                if (allCountEl) { allCountEl.classList.remove(...inactiveBadgeCls); allCountEl.classList.add(...activeBadgeCls); }
            }
        }

        if (clearBtn) {
            if (drawerReadCount === 0) {
                clearBtn.setAttribute('aria-disabled', 'true');
                clearBtn.classList.add('opacity-45', 'text-slate-400');
                clearBtn.classList.remove('text-slate-600');
            } else {
                clearBtn.setAttribute('aria-disabled', 'false');
                clearBtn.classList.remove('opacity-45', 'text-slate-400');
                clearBtn.classList.add('text-slate-600');
            }
        }
    }

    /**
     * Render badge unread & isi dropdown lonceng topbar admin serta sinkronkan badge sidebar.
     */
    function updateBellUI() {
        const badgeEl = document.getElementById('bell-unread-badge');
        const listContainer = document.getElementById('notification-list-container');
        const countTextEl = document.getElementById('notif-unread-count-text');

        const nowMs = Date.now();
        const items = getCombinedNotifications();
        let newCount = 0;
        let unreadOnlyCount = 0;

        items.forEach(item => {
            const st = getNotificationState(item, nowMs);
            item._state = st;
            if (st === 'new') newCount++;
            else if (st === 'unread') unreadOnlyCount++;
        });

        const unreadCount = newCount + unreadOnlyCount;

        if (badgeEl) {
            const countSpan = document.getElementById('bell-unread-count');
            const pingSpan = document.getElementById('bell-unread-ping');
            const countText = unreadCount > 99 ? '99+' : String(unreadCount);

            if (unreadCount > 0) {
                if (countSpan) countSpan.textContent = countText;
                else badgeEl.textContent = countText;
                badgeEl.classList.remove('hidden');
                badgeEl.classList.add('flex');
                if (pingSpan) pingSpan.classList.remove('hidden');
            } else {
                badgeEl.classList.add('hidden');
                badgeEl.classList.remove('flex');
                if (pingSpan) pingSpan.classList.add('hidden');
            }
        }

        if (countTextEl) {
            if (newCount > 0 && unreadOnlyCount > 0) {
                countTextEl.textContent = `${newCount} Baru · ${unreadOnlyCount} Belum Dibaca`;
            } else if (newCount > 0) {
                countTextEl.textContent = `${newCount} Baru`;
            } else if (unreadOnlyCount > 0) {
                countTextEl.textContent = `${unreadOnlyCount} Belum Dibaca`;
            } else {
                countTextEl.textContent = 'Semua sudah dibaca';
            }
        }

        syncSidebarBadges(items);

        const drawerItems = getDrawerItems(items);
        const drawerUnreadItems = drawerItems.filter(item => !item.isRead);
        const drawerReadCount = drawerItems.length - drawerUnreadItems.length;
        syncDrawerFilterUI(drawerItems.length, drawerUnreadItems.length, drawerReadCount);

        if (!listContainer) return;

        const visibleItems = drawerFilterMode === 'unread' ? drawerUnreadItems : drawerItems;

        if (visibleItems.length === 0) {
            const isUnreadFilterEmpty = drawerFilterMode === 'unread' && drawerItems.length > 0;
            listContainer.innerHTML = `
                <div class="p-6 text-center text-slate-400 space-y-2">
                    <div class="w-9 h-9 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                            ${isUnreadFilterEmpty
                                ? '<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>'
                                : '<path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>'}
                        </svg>
                    </div>
                    <p class="text-xs font-bold text-slate-600">
                        ${isUnreadFilterEmpty
                            ? 'Tidak ada notifikasi belum dibaca di laci.'
                            : 'Laci notifikasi sudah bersih.'}
                    </p>
                    <p class="text-[11px] text-slate-400 leading-relaxed max-w-[260px] mx-auto">
                        Riwayat lengkap tetap tersimpan di menu <button type="button" onclick="LrsNotificationCenter.openHistoryTab()" class="font-bold text-[#003B73] hover:underline cursor-pointer">Pengaturan &rarr; Riwayat Notifikasi</button>.
                    </p>
                    ${isUnreadFilterEmpty
                        ? '<button type="button" onclick="LrsNotificationCenter.setDrawerFilter(\'all\')" class="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer">Tampilkan Semua</button>'
                        : ''}
                </div>
            `;
            return;
        }

        listContainer.innerHTML = visibleItems.slice(0, 15).map(item => {
            const state = item._state || getNotificationState(item, nowMs);
            const relTime = getRelativeTime(item.timestamp);
            const isComplaint = item.entityType === 'complaint';
            const isAlertSeverity = item.severity === 'critical' || (!isComplaint && item.lowScoreCount > 0);

            let rowClass = 'bg-white hover:bg-slate-50/70';
            let titleClass = 'font-normal text-slate-500';
            let indicatorHtml = `
                <svg class="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                </svg>
            `;

            if (state === 'new') {
                rowClass = isAlertSeverity
                    ? 'bg-rose-50/80 hover:bg-rose-100/80 border-l-4 border-l-rose-500'
                    : 'bg-sky-50/90 hover:bg-sky-100/80 border-l-4 border-l-[#003B73]';
                titleClass = 'font-bold text-slate-900';
                indicatorHtml = `<span class="w-2.5 h-2.5 rounded-full ${isAlertSeverity ? 'bg-rose-500 ring-4 ring-rose-100' : 'bg-sky-500 ring-4 ring-sky-100'} animate-pulse"></span>`;
            } else if (state === 'unread') {
                rowClass = 'bg-slate-50/80 hover:bg-slate-100/80 border-l-2 border-l-slate-300';
                titleClass = 'font-semibold text-slate-800';
                indicatorHtml = '<span class="w-2.5 h-2.5 rounded-full bg-[#003B73]"></span>';
            }

            const typeBadge = isComplaint
                ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold border ${getUrgencyBadgeClass(item.urgency)}">Keluhan · ${escapeHtml(item.urgency)}</span>`
                : `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold border bg-blue-50 text-[#003B73] border-blue-200">Survei</span>`;

            const lowScoreBadge = !isComplaint && item.lowScoreCount > 0
                ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                       <svg class="w-2.5 h-2.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                           <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z"/>
                       </svg>
                       <span>${item.lowScoreCount} Skor &lt; 4</span>
                   </span>`
                : '';

            return `
                <div data-notif-drawer-item="true"
                     data-entity-type="${escapeHtml(item.entityType)}"
                     data-target-ref="${escapeHtml(item.targetRef)}"
                     class="group/notif flex items-stretch transition-colors ${rowClass}">
                    <button type="button"
                            data-entity-type="${escapeHtml(item.entityType)}"
                            data-target-ref="${escapeHtml(item.targetRef)}"
                            data-notif-state="${escapeHtml(state)}"
                            onclick="LrsNotificationCenter.openTarget(this.dataset.entityType, this.dataset.targetRef)"
                            class="flex-1 min-w-0 text-left p-3.5 pl-4 pr-2 cursor-pointer flex items-start gap-3 select-none">
                        <div class="mt-1.5 shrink-0 flex items-center justify-center w-4 h-4">
                            ${indicatorHtml}
                        </div>
                        <div class="flex-1 min-w-0 space-y-1">
                            <div class="flex items-center justify-between gap-2">
                                <div class="flex flex-wrap items-center gap-1 min-w-0">
                                    ${renderStateBadgeHtml(state)}
                                    ${typeBadge}
                                    ${lowScoreBadge}
                                </div>
                                <span class="text-[10px] font-semibold text-slate-400 shrink-0 tabular-nums">${escapeHtml(relTime)}</span>
                            </div>
                            <div class="text-xs ${titleClass} truncate">
                                ${escapeHtml(item.title)}
                            </div>
                            <p class="text-[11px] text-slate-600 truncate">
                                <span class="font-semibold text-slate-700">${escapeHtml(item.actorLabel)}</span> · <span class="text-slate-500">${escapeHtml(item.projectLabel)}</span>
                            </p>
                        </div>
                    </button>
                    <div class="flex items-start sm:items-center pr-2.5 pt-3 sm:pt-0 shrink-0">
                        <button type="button"
                                data-dismiss-entity="${escapeHtml(item.entityType)}"
                                data-dismiss-ref="${escapeHtml(item.targetRef)}"
                                onclick="LrsNotificationCenter.dismissItem(this.dataset.dismissEntity, this.dataset.dismissRef, event)"
                                aria-label="Hilangkan dari laci"
                                title="Hilangkan dari laci"
                                class="min-w-[28px] min-h-[28px] w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 opacity-90 sm:opacity-55 sm:group-hover/notif:opacity-100 focus:opacity-100 transition-all cursor-pointer">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * Sinkronkan is_read = true di lrs_survey_data, lrs_complaint_data, dan lrs_notification_logs
     * berdasarkan entityType + targetRef (atau notifId).
     */
    function markByTarget(entityType, targetRef, notifId) {
        const cleanTarget = normalizeRef(targetRef);
        let changed = false;

        clearSessionNewTarget(entityType, targetRef);

        if ((!entityType || entityType === 'survey') && cleanTarget) {
            const surveys = readArray(SURVEY_KEY);
            let sChanged = false;
            surveys.forEach(s => {
                if (!s) return;
                const refMatch = normalizeRef(s.reference_no) === cleanTarget || normalizeRef(s.id) === cleanTarget;
                if (refMatch && s.is_read !== true) {
                    s.is_read = true;
                    sChanged = true;
                }
            });
            if (sChanged) {
                writeArray(SURVEY_KEY, surveys);
                changed = true;
            }
        }

        if ((!entityType || entityType === 'complaint') && cleanTarget) {
            const complaints = readArray(COMPLAINT_KEY);
            let cChanged = false;
            complaints.forEach(c => {
                if (!c) return;
                const refMatch = normalizeRef(c.ticket_id) === cleanTarget
                    || normalizeRef(c.ticket_number) === cleanTarget
                    || normalizeRef(c.id) === cleanTarget;
                if (refMatch && c.is_read !== true) {
                    c.is_read = true;
                    cChanged = true;
                }
            });
            if (cChanged) {
                writeArray(COMPLAINT_KEY, complaints);
                changed = true;
            }
        }

        const logs = readArray(NOTIF_LOG_KEY);
        let lChanged = false;
        logs.forEach(log => {
            if (!log) return;
            const meta = resolveNotifLogMeta(log);
            const matchById = notifId && String(log.id) === String(notifId);
            const matchByRef = cleanTarget && normalizeRef(meta.targetRef) === cleanTarget;
            if ((matchById || matchByRef) && log.is_read !== true) {
                log.is_read = true;
                lChanged = true;
            }
        });
        if (lChanged) {
            writeArray(NOTIF_LOG_KEY, logs);
            changed = true;
        }

        updateBellUI();
        if (typeof window.renderNotificationLogs === 'function') {
            window.renderNotificationLogs();
        }
        if (typeof window.dismissAdminToastByTarget === 'function' && cleanTarget) {
            window.dismissAdminToastByTarget(entityType, targetRef);
        }
        if (changed) {
            window.dispatchEvent(new CustomEvent('lrs:notifications-updated', {
                detail: { entityType, targetRef, notifId }
            }));
        }
    }

    function markAllAsRead() {
        sessionNewTargets.clear();

        const surveys = readArray(SURVEY_KEY);
        surveys.forEach(s => { if (s) s.is_read = true; });
        writeArray(SURVEY_KEY, surveys);

        const complaints = readArray(COMPLAINT_KEY);
        complaints.forEach(c => { if (c) c.is_read = true; });
        writeArray(COMPLAINT_KEY, complaints);

        const logs = readArray(NOTIF_LOG_KEY);
        logs.forEach(l => { if (l) l.is_read = true; });
        writeArray(NOTIF_LOG_KEY, logs);

        if (typeof window.dismissAllNotificationToasts === 'function') {
            window.dismissAllNotificationToasts();
        }

        refresh();
        window.dispatchEvent(new CustomEvent('lrs:notifications-updated', { detail: { all: true } }));

        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast('Semua notifikasi survei dan keluhan telah ditandai dibaca.');
        }
    }

    function closeDropdown() {
        const dropdown = document.getElementById('notification-dropdown');
        if (dropdown) {
            dropdown.classList.add('hidden');
        }
    }

    function highlightSurveyTableRow(targetRef) {
        const cleanTarget = normalizeRef(targetRef);
        if (!cleanTarget) return;
        const rows = document.querySelectorAll('#table-surveys-body tr[data-survey-ref]');
        rows.forEach(row => {
            if (normalizeRef(row.dataset.surveyRef) === cleanTarget) {
                row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                row.classList.add('bg-blue-50/90', 'ring-2', 'ring-[#003B73]/40');
                setTimeout(() => {
                    row.classList.remove('bg-blue-50/90', 'ring-2', 'ring-[#003B73]/40');
                }, 2600);
            }
        });
    }

    function ensureSurveyRowVisibleAndHighlight(targetRef) {
        const cleanTarget = normalizeRef(targetRef);
        let rowFound = Array.from(document.querySelectorAll('#table-surveys-body tr[data-survey-ref]'))
            .some(r => normalizeRef(r.dataset.surveyRef) === cleanTarget);

        if (!rowFound) {
            const searchEl = document.getElementById('filter-surveys-search');
            const projEl = document.getElementById('filter-surveys-project');
            const catEl = document.getElementById('filter-surveys-category');
            const lowEl = document.getElementById('filter-surveys-low-score');
            let resetNeeded = false;

            if (searchEl && searchEl.value) { searchEl.value = ''; resetNeeded = true; }
            if (projEl && projEl.value !== 'all') { projEl.value = 'all'; resetNeeded = true; }
            if (catEl && catEl.value !== 'all') { catEl.value = 'all'; resetNeeded = true; }
            if (lowEl && lowEl.value !== 'all') { lowEl.value = 'all'; resetNeeded = true; }

            if (resetNeeded && typeof window.onSurveyFilterChange === 'function') {
                window.onSurveyFilterChange();
            }
        }

        requestAnimationFrame(() => highlightSurveyTableRow(targetRef));
    }

    /**
     * Deep-link navigasi terpusat saat notifikasi diklik (dropdown lonceng, toast, atau Tab Riwayat Notifikasi).
     */
    function openTarget(entityType, targetRef, notifId) {
        closeDropdown();

        const resolvedType = entityType || resolveNotifLogMeta({ target_ref: targetRef }).entityType;
        const cleanTarget = normalizeRef(targetRef);

        if (typeof window.dismissAdminToastByTarget === 'function' && cleanTarget) {
            window.dismissAdminToastByTarget(resolvedType, targetRef);
        }

        markByTarget(resolvedType, targetRef, notifId);

        if (resolvedType === 'survey') {
            const surveys = readArray(SURVEY_KEY);
            const idx = surveys.findIndex(s => s && (
                normalizeRef(s.reference_no) === cleanTarget || normalizeRef(s.id) === cleanTarget
            ));

            if (idx < 0) {
                if (typeof window.showAdminToast === 'function') {
                    window.showAdminToast('Data survei terkait sudah tidak ditemukan atau telah dihapus.');
                }
                return false;
            }

            if (typeof window.switchAdminSection === 'function') {
                window.switchAdminSection('data-survei');
            }
            if (typeof window.switchSurveysSubTab === 'function') {
                window.switchSurveysSubTab('recap');
            }

            ensureSurveyRowVisibleAndHighlight(surveys[idx].reference_no || targetRef);

            if (typeof window.openSurveyDetailModal === 'function') {
                window.openSurveyDetailModal(idx);
                const lowSection = document.getElementById('modal-survey-low-score-section');
                if (lowSection && !lowSection.classList.contains('hidden')) {
                    requestAnimationFrame(() => {
                        lowSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    });
                }
            }
            return true;
        }

        if (resolvedType === 'complaint') {
            const complaints = readArray(COMPLAINT_KEY);
            const complaint = complaints.find(c => c && (
                normalizeRef(c.ticket_id) === cleanTarget
                || normalizeRef(c.ticket_number) === cleanTarget
                || normalizeRef(c.id) === cleanTarget
            ));

            if (!complaint) {
                if (typeof window.showAdminToast === 'function') {
                    window.showAdminToast('Data keluhan terkait sudah tidak ditemukan atau telah dihapus.');
                }
                return false;
            }

            if (typeof window.switchAdminSection === 'function') {
                window.switchAdminSection('keluhan');
            }

            if (typeof window.openTicketModal === 'function') {
                window.openTicketModal(complaint.ticket_id);
            }
            return true;
        }

        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast('Referensi target notifikasi tidak dapat dibuka.');
        }
        return false;
    }

    function dismissItem(entityType, targetRef, event) {
        if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
        if (event && typeof event.preventDefault === 'function') event.preventDefault();

        const resolvedType = entityType || resolveNotifLogMeta({ target_ref: targetRef }).entityType;
        const dismissKey = formatDismissKey(resolvedType, targetRef);
        if (!dismissKey) return false;

        const existing = getDismissedKeys();
        const normNew = normalizeDismissEntry(dismissKey);
        if (!existing.some(k => normalizeDismissEntry(k) === normNew)) {
            existing.push(dismissKey);
            saveDismissedKeys(existing);
        }

        // Otomatis tandai sudah dibaca & tutup toast aktif terkait
        markByTarget(resolvedType, targetRef);
        updateBellUI();

        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast('Notifikasi dihilangkan dari laci.', {
                actionLabel: 'Urungkan',
                onAction: function () {
                    restoreDismissed([dismissKey]);
                }
            });
        }
        return true;
    }

    function clearReadItems() {
        const drawerItems = getDrawerItems();
        const readKeys = [];
        const existingSet = getDismissedKeySet();
        const existing = getDismissedKeys();

        drawerItems.forEach(item => {
            if (!item || !item.isRead) return;
            const key = formatDismissKey(item.entityType, item.targetRef);
            const norm = normalizeDismissEntry(key);
            if (key && norm && !existingSet.has(norm)) {
                existingSet.add(norm);
                existing.push(key);
                readKeys.push(key);
            }
        });

        if (readKeys.length === 0) {
            if (typeof window.showAdminToast === 'function') {
                window.showAdminToast('Tidak ada notifikasi yang sudah dibaca untuk dibersihkan.');
            }
            return 0;
        }

        saveDismissedKeys(existing);
        refresh();
        window.dispatchEvent(new CustomEvent('lrs:notifications-updated', { detail: { cleared: readKeys } }));

        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast(`${readKeys.length} notifikasi yang sudah dibaca dibersihkan.`, {
                actionLabel: 'Urungkan',
                onAction: function () {
                    restoreDismissed(readKeys);
                }
            });
        }
        return readKeys.length;
    }

    function restoreDismissed(keysArray) {
        if (!Array.isArray(keysArray) || keysArray.length === 0) return false;
        const restored = undismissTargets(keysArray);
        refresh();
        if (restored) {
            window.dispatchEvent(new CustomEvent('lrs:notifications-updated', { detail: { restored: keysArray } }));
        }
        return restored;
    }

    function setDrawerFilter(filterMode) {
        drawerFilterMode = filterMode === 'unread' ? 'unread' : 'all';
        updateBellUI();
    }

    function openHistoryTab() {
        closeDropdown();
        if (typeof window.switchAdminSection === 'function') {
            window.switchAdminSection('pengaturan');
        }
        if (typeof window.switchSettingsSubTab === 'function') {
            window.switchSettingsSubTab('notifications');
        }
        if (typeof window.renderNotificationLogs === 'function') {
            window.renderNotificationLogs();
        }
    }

    function refresh() {
        updateBellUI();
        if (typeof window.renderNotificationLogs === 'function') {
            window.renderNotificationLogs();
        }
    }

    function bindEvents() {
        window.addEventListener('lrs:notifications-updated', refresh);
        window.addEventListener('storage', (e) => {
            if (e.key === SURVEY_KEY || e.key === COMPLAINT_KEY || e.key === NOTIF_LOG_KEY || e.key === DISMISSED_KEY) {
                refresh();
            }
        });
    }

    window.LrsNotificationCenter = {
        updateBell: updateBellUI,
        refresh,
        syncSidebarBadges,
        openTarget,
        markByTarget,
        markAllAsRead,
        dismissItem,
        clearReadItems,
        restoreDismissed,
        setDrawerFilter,
        openHistoryTab,
        resolveNotifLogMeta,
        getNotificationState,
        registerNewArrival,
        getCombinedNotifications
    };

    document.addEventListener('DOMContentLoaded', () => {
        bindEvents();
        updateBellUI();
    });
})();
