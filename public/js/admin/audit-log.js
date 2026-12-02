/**
 * PT Len Railway Systems — Centralized Global Audit Trail Engine
 * Mengelola pencatatan append-only (ISO 9001 & SMAP) di localStorage ('lrs_admin_audit_logs'),
 * 4 KPI ringkasan, filter real-time, tabel desktop + kartu mobile responsif,
 * pagination, ekspor CSV, modal detail log, serta Segmented Tab Switcher #section-settings.
 */
(function () {
    'use strict';

    const STORAGE_KEY = 'lrs_admin_audit_logs';
    const ALLOWED_MODULES = [
        'Survei',
        'Keluhan',
        'Proyek & Personel',
        'Pengaturan',
        'QR & Tautan',
        'Ekspor',
        'Keamanan'
    ];

    const MODULE_BADGES = {
        'Survei': 'bg-blue-50 text-[#003B73] border-blue-200',
        'Keluhan': 'bg-amber-50 text-amber-800 border-amber-200',
        'Proyek & Personel': 'bg-indigo-50 text-indigo-700 border-indigo-200',
        'Pengaturan': 'bg-slate-100 text-slate-700 border-slate-300',
        'QR & Tautan': 'bg-cyan-50 text-cyan-800 border-cyan-200',
        'Ekspor': 'bg-emerald-50 text-emerald-700 border-emerald-200',
        'Keamanan': 'bg-rose-50 text-rose-700 border-rose-200'
    };

    const state = {
        activeTab: 'config',
        searchQuery: '',
        moduleFilter: 'all',
        sortOrder: 'newest',
        page: 1,
        perPage: 10,
        isModalOpen: false,
        modalHideTimer: null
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

    function generateRandom4() {
        return String(Math.floor(1000 + Math.random() * 9000));
    }

    function readRawLogs() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function writeRawLogs(logs) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
            return true;
        } catch (e) {
            console.error('[LrsAuditLog] Gagal menyimpan ke localStorage:', e);
            return false;
        }
    }

    /**
     * Normalisasi entri log agar kompatibel penuh antara format standar baru
     * dan format lama dari survey-metadata-modal (changed_at, changed_by, reference_no).
     */
    function normalizeEntry(raw, idx) {
        if (!raw || typeof raw !== 'object') return null;

        const timestamp = raw.timestamp || raw.changed_at || new Date().toISOString();
        const actor = String(raw.actor || raw.changed_by || 'Admin Portal').trim() || 'Admin Portal';
        const rawModule = String(raw.module || '').trim();
        const moduleName = ALLOWED_MODULES.includes(rawModule) ? rawModule : 'Survei';
        const actionName = String(raw.action || (raw.reference_no ? 'Edit Metadata Responden' : 'Aktivitas Sistem')).trim();
        const targetRef = String(raw.target_ref || raw.reference_no || 'SYSTEM').trim() || 'SYSTEM';
        const reason = String(raw.reason || '-').trim() || '-';
        const changes = Array.isArray(raw.changes)
            ? raw.changes
                .filter(ch => ch && typeof ch === 'object')
                .map(ch => ({
                    field: String(ch.field || '-').trim(),
                    old_value: ch.old_value === null || ch.old_value === undefined || ch.old_value === '' ? '-' : String(ch.old_value),
                    new_value: ch.new_value === null || ch.new_value === undefined || ch.new_value === '' ? '-' : String(ch.new_value)
                }))
            : [];

        return {
            id: String(raw.id || `AUD-${Date.now()}-${String(idx || 0).padStart(4, '0')}`),
            timestamp,
            actor,
            module: moduleName,
            action: actionName,
            target_ref: targetRef,
            reason,
            changes
        };
    }

    function getAllNormalizedLogs() {
        return readRawLogs()
            .map((item, idx) => normalizeEntry(item, idx))
            .filter(Boolean);
    }

    function formatWibDateTime(isoString) {
        if (!isoString) return '-';
        const dt = new Date(isoString);
        if (Number.isNaN(dt.getTime())) return String(isoString);
        try {
            const formatted = new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            }).format(dt);
            return `${formatted} WIB`;
        } catch (e) {
            return `${dt.toISOString().slice(0, 19).replace('T', ' ')} WIB`;
        }
    }

    function nowWibIso(dateInput) {
        const d = dateInput ? new Date(dateInput) : new Date();
        const safeMs = Number.isNaN(d.getTime()) ? Date.now() : d.getTime();
        const wib = new Date(safeMs + 7 * 3600000);
        const pad = (n) => String(n).padStart(2, '0');
        return `${wib.getUTCFullYear()}-${pad(wib.getUTCMonth() + 1)}-${pad(wib.getUTCDate())}T${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())}:${pad(wib.getUTCSeconds())}+07:00`;
    }

    function resolveCurrentActorName() {
        try {
            if (window.LrsAuth && typeof window.LrsAuth.getCurrentUser === 'function') {
                const user = window.LrsAuth.getCurrentUser();
                if (user && user.name) {
                    return user.role_label ? `${user.name} (${user.role_label})` : String(user.name);
                }
            }
        } catch (_) {}
        return 'Admin Portal';
    }

    /**
     * Rekam satu aktivitas audit baru secara append-only ke lrs_admin_audit_logs.
     */
    function record(payload) {
        if (!payload || typeof payload !== 'object') return null;

        const mod = ALLOWED_MODULES.includes(payload.module) ? payload.module : 'Pengaturan';
        const rawActor = String(payload.actor || '').trim();
        const resolvedActor = rawActor || resolveCurrentActorName();
        const entry = {
            id: `AUD-${Date.now()}-${generateRandom4()}`,
            timestamp: payload.timestamp || nowWibIso(),
            actor: resolvedActor,
            module: mod,
            action: String(payload.action || 'Perubahan Data').trim(),
            target_ref: String(payload.target_ref || 'SYSTEM').trim() || 'SYSTEM',
            reason: String(payload.reason || '-').trim() || '-',
            changes: Array.isArray(payload.changes)
                ? payload.changes
                    .filter(ch => ch && typeof ch === 'object')
                    .map(ch => ({
                        field: String(ch.field || '-'),
                        old_value: ch.old_value === null || ch.old_value === undefined || ch.old_value === '' ? '-' : String(ch.old_value),
                        new_value: ch.new_value === null || ch.new_value === undefined || ch.new_value === '' ? '-' : String(ch.new_value)
                    }))
                : []
        };

        const logs = readRawLogs();
        logs.push(entry);
        writeRawLogs(logs);

        if (document.getElementById('audit-log-root')) {
            refresh();
        }

        return entry;
    }

    function getFilteredLogs(allLogs) {
        const q = String(state.searchQuery || '').toLowerCase().trim();
        const mod = String(state.moduleFilter || 'all');

        const filtered = allLogs.filter(log => {
            if (mod !== 'all' && log.module !== mod) {
                return false;
            }
            if (!q) return true;

            const diffText = (log.changes || [])
                .map(c => `${c.field} ${c.old_value} ${c.new_value}`)
                .join(' ');
            const haystack = `${log.id} ${log.target_ref} ${log.module} ${log.action} ${log.actor} ${log.reason} ${diffText}`.toLowerCase();
            return haystack.includes(q);
        });

        filtered.sort((a, b) => {
            const ta = new Date(a.timestamp).getTime() || 0;
            const tb = new Date(b.timestamp).getTime() || 0;
            return state.sortOrder === 'oldest' ? (ta - tb) : (tb - ta);
        });

        return filtered;
    }

    function renderKpis(allLogs) {
        const elTotal = document.getElementById('audit-kpi-total');
        const elSurvey = document.getElementById('audit-kpi-survey');
        const elComplaint = document.getElementById('audit-kpi-complaint');
        const elOps = document.getElementById('audit-kpi-ops');

        let surveyCount = 0;
        let complaintCount = 0;
        let opsCount = 0;

        allLogs.forEach(log => {
            if (log.module === 'Survei') surveyCount++;
            else if (log.module === 'Keluhan') complaintCount++;
            else opsCount++;
        });

        if (elTotal) elTotal.textContent = String(allLogs.length);
        if (elSurvey) elSurvey.textContent = String(surveyCount);
        if (elComplaint) elComplaint.textContent = String(complaintCount);
        if (elOps) elOps.textContent = String(opsCount);
    }

    function buildCompactDiffHtml(changes) {
        if (!Array.isArray(changes) || changes.length === 0) {
            return '<span class="text-[11px] text-slate-400 italic">Tidak ada diff field</span>';
        }

        const first = changes[0];
        const extra = changes.length - 1;
        return `
            <div class="space-y-1">
                <div class="flex flex-wrap items-center gap-1 text-[11px]">
                    <span class="font-bold text-slate-700">${escapeHtml(first.field)}:</span>
                    <span class="text-rose-600 line-through break-all">${escapeHtml(first.old_value)}</span>
                    <svg class="w-3 h-3 text-slate-400 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                    </svg>
                    <span class="text-emerald-700 font-bold break-all">${escapeHtml(first.new_value)}</span>
                </div>
                ${extra > 0 ? `<span class="inline-block text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">+${extra} perubahan lainnya</span>` : ''}
            </div>
        `;
    }

    function buildSmartPaginationHtml(currentPage, totalPages) {
        const btnBase = 'px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer';
        const btnDisabled = 'opacity-40 cursor-not-allowed pointer-events-none';
        let html = `
            <button type="button"
                    onclick="LrsAuditLog.goToPage(${currentPage - 1})"
                    ${currentPage <= 1 ? 'disabled' : ''}
                    class="${btnBase} bg-white border-slate-200 text-slate-600 hover:bg-slate-100 ${currentPage <= 1 ? btnDisabled : ''}">
                Prev
            </button>
        `;

        const pages = [];
        for (let p = 1; p <= totalPages; p++) {
            if (p === 1 || p === totalPages || (p >= currentPage - 1 && p <= currentPage + 1)) {
                pages.push(p);
            } else if (pages[pages.length - 1] !== '...') {
                pages.push('...');
            }
        }

        pages.forEach(p => {
            if (p === '...') {
                html += '<span class="px-1.5 text-slate-400 font-bold">...</span>';
            } else {
                const isActive = p === currentPage;
                html += `
                    <button type="button"
                            onclick="LrsAuditLog.goToPage(${p})"
                            class="${btnBase} ${isActive ? 'bg-[#003B73] text-white border-[#003B73] shadow-2xs' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'}">
                        ${p}
                    </button>
                `;
            }
        });

        html += `
            <button type="button"
                    onclick="LrsAuditLog.goToPage(${currentPage + 1})"
                    ${currentPage >= totalPages ? 'disabled' : ''}
                    class="${btnBase} bg-white border-slate-200 text-slate-600 hover:bg-slate-100 ${currentPage >= totalPages ? btnDisabled : ''}">
                Next
            </button>
        `;
        return html;
    }

    function renderLogsList(filteredLogs) {
        const tableWrap = document.getElementById('audit-logs-table-wrap');
        const tbody = document.getElementById('table-audit-logs-body');
        const mobileList = document.getElementById('mobile-audit-logs-list');
        const emptyState = document.getElementById('audit-logs-empty');
        const pagBar = document.getElementById('audit-logs-pagination-bar');
        const pagInfo = document.getElementById('audit-logs-pagination-info');
        const pagControls = document.getElementById('audit-logs-pagination-controls');

        if (!tbody || !mobileList) return;

        if (filteredLogs.length === 0) {
            tbody.innerHTML = '';
            mobileList.innerHTML = '';
            if (tableWrap) tableWrap.classList.add('hidden');
            mobileList.classList.add('hidden');
            if (emptyState) emptyState.classList.remove('hidden');
            if (pagBar) pagBar.classList.add('hidden');
            return;
        }

        if (tableWrap) tableWrap.classList.remove('hidden');
        mobileList.classList.remove('hidden');
        if (emptyState) emptyState.classList.add('hidden');
        if (pagBar) pagBar.classList.remove('hidden');

        const total = filteredLogs.length;
        const limit = Math.max(1, parseInt(state.perPage, 10) || 10);
        const totalPages = Math.max(1, Math.ceil(total / limit));
        if (state.page > totalPages) state.page = totalPages;
        if (state.page < 1) state.page = 1;

        const startIdx = (state.page - 1) * limit;
        const endIdx = Math.min(total, startIdx + limit);
        const pageItems = filteredLogs.slice(startIdx, endIdx);

        // Render Desktop Rows
        tbody.innerHTML = pageItems.map(log => {
            const modCls = MODULE_BADGES[log.module] || MODULE_BADGES['Pengaturan'];
            const timeWib = formatWibDateTime(log.timestamp);
            const safeId = escapeHtml(log.id);

            return `
                <tr class="hover:bg-slate-50/80 transition-colors">
                    <td class="py-3.5 px-4 whitespace-nowrap align-top">
                        <div class="font-bold text-slate-700 tabular-nums">${escapeHtml(timeWib)}</div>
                        <div class="text-[10px] font-semibold text-slate-400 mt-0.5 tabular-nums">${safeId}</div>
                    </td>
                    <td class="py-3.5 px-4 align-top">
                        <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${modCls}">
                            ${escapeHtml(log.module)}
                        </span>
                        <div class="font-bold text-slate-800 mt-1">${escapeHtml(log.action)}</div>
                    </td>
                    <td class="py-3.5 px-4 whitespace-nowrap align-top">
                        <span class="font-black text-[#003B73] bg-blue-50/80 border border-blue-200/80 px-2 py-0.5 rounded-lg text-[11px]">
                            ${escapeHtml(log.target_ref)}
                        </span>
                    </td>
                    <td class="py-3.5 px-4 align-top max-w-xs">
                        ${buildCompactDiffHtml(log.changes)}
                    </td>
                    <td class="py-3.5 px-4 align-top max-w-xs">
                        <div class="font-bold text-slate-800">${escapeHtml(log.actor)}</div>
                        <p class="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">${escapeHtml(log.reason)}</p>
                    </td>
                    <td class="py-3.5 px-4 text-center whitespace-nowrap align-top">
                        <button type="button"
                                data-audit-id="${safeId}"
                                onclick="LrsAuditLog.openDetailModal(this.dataset.auditId)"
                                title="Lihat Detail Log"
                                aria-label="Lihat detail log ${safeId}"
                                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-[#003B73] bg-blue-50 hover:bg-blue-100 border border-blue-200/80 transition-colors cursor-pointer">
                            <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                            </svg>
                            <span>Detail</span>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        // Render Mobile Vertical Cards
        mobileList.innerHTML = pageItems.map(log => {
            const modCls = MODULE_BADGES[log.module] || MODULE_BADGES['Pengaturan'];
            const timeWib = formatWibDateTime(log.timestamp);
            const safeId = escapeHtml(log.id);

            return `
                <div class="p-4 space-y-2.5 text-xs">
                    <div class="flex items-start justify-between gap-2">
                        <div class="flex flex-wrap items-center gap-1.5">
                            <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${modCls}">
                                ${escapeHtml(log.module)}
                            </span>
                            <span class="font-black text-[#003B73] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200/80 text-[10px]">
                                ${escapeHtml(log.target_ref)}
                            </span>
                        </div>
                        <button type="button"
                                data-audit-id="${safeId}"
                                onclick="LrsAuditLog.openDetailModal(this.dataset.auditId)"
                                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#003B73] bg-blue-50 border border-blue-200 shrink-0 cursor-pointer">
                            <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                            </svg>
                            <span>Detail</span>
                        </button>
                    </div>
                    <div>
                        <div class="font-extrabold text-slate-800">${escapeHtml(log.action)}</div>
                        <div class="text-[11px] text-slate-400 font-semibold mt-0.5 tabular-nums">${escapeHtml(timeWib)} · ${escapeHtml(log.actor)}</div>
                    </div>
                    <p class="text-[11px] text-slate-600 bg-slate-50 rounded-lg px-2.5 py-2 border border-slate-200/70 leading-relaxed">
                        ${escapeHtml(log.reason)}
                    </p>
                    ${Array.isArray(log.changes) && log.changes.length > 0 ? `<div class="pt-0.5">${buildCompactDiffHtml(log.changes)}</div>` : ''}
                </div>
            `;
        }).join('');

        if (pagInfo) {
            pagInfo.textContent = `Menampilkan ${startIdx + 1}–${endIdx} dari ${total} log`;
        }
        if (pagControls) {
            pagControls.innerHTML = buildSmartPaginationHtml(state.page, totalPages);
        }
    }

    function refresh() {
        const allLogs = getAllNormalizedLogs();
        renderKpis(allLogs);
        const filtered = getFilteredLogs(allLogs);
        renderLogsList(filtered);
    }

    function openDetailModal(logId) {
        const log = getAllNormalizedLogs().find(item => item.id === String(logId));
        if (!log) return;

        const modal = document.getElementById('auditLogDetailModal');
        const panel = document.getElementById('audit-detail-modal-panel');
        if (!modal || !panel) return;

        if (state.modalHideTimer) {
            clearTimeout(state.modalHideTimer);
            state.modalHideTimer = null;
        }

        const setTxt = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };

        setTxt('audit-modal-id-badge', log.id);
        setTxt('audit-modal-time', formatWibDateTime(log.timestamp));
        setTxt('audit-modal-actor', log.actor);
        setTxt('audit-modal-action', log.action);
        setTxt('audit-modal-target-ref', log.target_ref);
        setTxt('audit-modal-reason', log.reason);

        const modBadge = document.getElementById('audit-modal-module-badge');
        if (modBadge) {
            const modCls = MODULE_BADGES[log.module] || MODULE_BADGES['Pengaturan'];
            modBadge.className = `px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${modCls}`;
            modBadge.textContent = log.module;
        }

        const changesContainer = document.getElementById('audit-modal-changes');
        if (changesContainer) {
            if (!Array.isArray(log.changes) || log.changes.length === 0) {
                changesContainer.innerHTML = '<div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-400 italic">Aksi ini tidak mengubah pasangan field nilai lama/baru.</div>';
            } else {
                changesContainer.innerHTML = log.changes.map(ch => `
                    <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                        <div class="text-[11px] font-extrabold text-slate-700">${escapeHtml(ch.field)}</div>
                        <div class="flex flex-wrap items-center gap-2 text-xs">
                            <span class="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 line-through break-all">${escapeHtml(ch.old_value)}</span>
                            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6"/>
                            </svg>
                            <span class="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold break-all">${escapeHtml(ch.new_value)}</span>
                        </div>
                    </div>
                `).join('');
            }
        }

        state.isModalOpen = true;
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        document.body.style.overflow = 'hidden';

        requestAnimationFrame(() => {
            modal.classList.remove('opacity-0');
            panel.classList.remove('translate-y-4', 'sm:scale-95');
            panel.classList.add('translate-y-0', 'sm:scale-100');
        });
    }

    function closeDetailModal() {
        const modal = document.getElementById('auditLogDetailModal');
        const panel = document.getElementById('audit-detail-modal-panel');
        if (!modal || !panel || !state.isModalOpen) return;

        state.isModalOpen = false;
        modal.classList.add('opacity-0');
        panel.classList.remove('translate-y-0', 'sm:scale-100');
        panel.classList.add('translate-y-4', 'sm:scale-95');
        document.body.style.overflow = '';

        state.modalHideTimer = setTimeout(() => {
            if (!state.isModalOpen && modal) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }
        }, 200);
    }

    function exportCsv() {
        const allLogs = getAllNormalizedLogs();
        const filtered = getFilteredLogs(allLogs);

        if (filtered.length === 0) {
            if (typeof window.showAdminToast === 'function') {
                window.showAdminToast('Belum ada log aktivitas audit pada filter aktif untuk diekspor.');
            }
            return;
        }

        let csv = '\uFEFF';
        csv += 'PT Len Railway Systems - Log Aktivitas & Audit Sistem (ISO 9001 & SMAP)\n';
        csv += 'ID Log,Waktu (WIB),Pelaku,Modul,Aksi,Referensi Target,Alasan / Keterangan,Perubahan Nilai (Diff)\n';

        filtered.forEach(log => {
            const cleanReason = String(log.reason || '').replace(/"/g, '""');
            const diffStr = (log.changes || [])
                .map(c => `${c.field}: ${c.old_value} -> ${c.new_value}`)
                .join(' | ')
                .replace(/"/g, '""');

            csv += [
                `"${log.id}"`,
                `"${formatWibDateTime(log.timestamp)}"`,
                `"${String(log.actor).replace(/"/g, '""')}"`,
                `"${log.module}"`,
                `"${String(log.action).replace(/"/g, '""')}"`,
                `"${String(log.target_ref).replace(/"/g, '""')}"`,
                `"${cleanReason}"`,
                `"${diffStr || '-'}"`
            ].join(',') + '\n';
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'audit-trail-aktivitas-pt-len-railway-systems.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast('Log Aktivitas & Audit berhasil diekspor ke CSV.');
        }
    }

    function switchTab(tabKey) {
        const hasSettings = window.LrsAuth && typeof window.LrsAuth.can === 'function'
            ? window.LrsAuth.can('settings.manage')
            : true;
        const hasAudit = window.LrsAuth && typeof window.LrsAuth.can === 'function'
            ? window.LrsAuth.can('audit.view')
            : true;
        let normalized = (tabKey === 'audit' || tabKey === 'notifications') ? tabKey : 'config';
        if (normalized === 'config' && !hasSettings && hasAudit) normalized = 'audit';
        if (normalized === 'audit' && !hasAudit) normalized = hasSettings ? 'config' : 'notifications';
        if (normalized === 'notifications' && !hasSettings) normalized = hasAudit ? 'audit' : 'config';
        state.activeTab = normalized;

        const tabConfig = [
            { key: 'config', btnId: 'tab-btn-settings-config', panelId: 'panel-settings-config' },
            { key: 'audit', btnId: 'tab-btn-settings-audit', panelId: 'panel-settings-audit' },
            { key: 'notifications', btnId: 'tab-btn-settings-notifications', panelId: 'panel-settings-notifications' }
        ];

        const activeCls = 'px-3.5 sm:px-4 py-2 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 bg-[#003B73] text-white shadow-xs cursor-pointer';
        const inactiveCls = 'px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-white/80 cursor-pointer';

        tabConfig.forEach(item => {
            const btn = document.getElementById(item.btnId);
            const panel = document.getElementById(item.panelId);
            const isSelected = item.key === normalized;

            if (btn) {
                btn.className = isSelected ? activeCls : inactiveCls;
                btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            }
            if (panel) {
                if (isSelected) {
                    panel.classList.remove('hidden');
                    requestAnimationFrame(() => panel.classList.remove('opacity-0'));
                } else {
                    panel.classList.add('hidden', 'opacity-0');
                }
            }
        });

        if (normalized === 'audit') {
            refresh();
        } else if (normalized === 'notifications' && typeof window.renderNotificationLogs === 'function') {
            window.renderNotificationLogs();
        }
    }

    function onFilterChange() {
        const elSearch = document.getElementById('audit-filter-search');
        const elMod = document.getElementById('audit-filter-module');
        const elSort = document.getElementById('audit-filter-sort');

        state.searchQuery = elSearch ? elSearch.value : '';
        state.moduleFilter = elMod ? elMod.value : 'all';
        state.sortOrder = elSort ? elSort.value : 'newest';
        state.page = 1;
        refresh();
    }

    function onPerPageChange() {
        const elPer = document.getElementById('audit-logs-per-page');
        state.perPage = Math.max(1, parseInt(elPer?.value || '10', 10) || 10);
        state.page = 1;
        refresh();
    }

    function goToPage(targetPage) {
        state.page = Math.max(1, parseInt(targetPage, 10) || 1);
        refresh();
    }

    function bindEvents() {
        const modal = document.getElementById('auditLogDetailModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    closeDetailModal();
                }
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && state.isModalOpen) {
                closeDetailModal();
            }
        });

        window.addEventListener('storage', (e) => {
            if (e.key === STORAGE_KEY && document.getElementById('audit-log-root')) {
                refresh();
            }
        });
    }

    window.switchSettingsSubTab = switchTab;
    window.LrsAuditLog = {
        STORAGE_KEY,
        record,
        getAll: getAllNormalizedLogs,
        refresh,
        switchTab,
        onFilterChange,
        onPerPageChange,
        goToPage,
        openDetailModal,
        closeDetailModal,
        exportCsv
    };

    document.addEventListener('DOMContentLoaded', () => {
        bindEvents();
        if (document.getElementById('audit-log-root')) {
            refresh();
        }
    });
})();
