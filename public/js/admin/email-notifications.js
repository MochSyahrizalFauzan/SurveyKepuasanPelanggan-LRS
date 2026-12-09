/**
 * KAWAN LRS — Controller Frontend Pengaturan Notifikasi Email (/admin#notifikasi)
 * Dilengkapi filter, pencarian, dan pagination seragam untuk tabel Penerima & Riwayat Log.
 */
(function () {
    'use strict';

    const API_BASE = '/api/admin/notification-recipients';
    const API_LOGS_CLEAR = '/api/admin/notification-logs';

    let cachedRecipients = [];
    let cachedLogs = [];
    const paging = {
        recipientsPage: 1,
        recipientsPerPage: 10,
        logsPage: 1,
        logsPerPage: 10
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

    function getCsrfToken() {
        const meta = document.querySelector('meta[name="csrf-token"]');
        return meta ? meta.getAttribute('content') || '' : '';
    }

    function toast(msg) {
        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast(msg);
        }
    }

    function formatWib(iso) {
        if (!iso) return '-';
        const dt = new Date(iso);
        if (Number.isNaN(dt.getTime())) return String(iso);
        try {
            return new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }).format(dt) + ' WIB';
        } catch (_) {
            return dt.toISOString().slice(0, 16).replace('T', ' ');
        }
    }

    function renderPaginationBar(infoElId, controlsElId, total, page, perPage, unitLabel, onPageFnName) {
        const infoEl = document.getElementById(infoElId);
        const ctrlEl = document.getElementById(controlsElId);
        const totalPages = Math.max(1, Math.ceil(total / perPage));
        const safePage = Math.min(Math.max(1, page), totalPages);
        const start = total === 0 ? 0 : (safePage - 1) * perPage + 1;
        const end = Math.min(total, safePage * perPage);

        if (infoEl) {
            infoEl.textContent = `Menampilkan ${start}–${end} dari ${total} ${unitLabel}`;
        }
        if (!ctrlEl) return safePage;

        if (total === 0) {
            ctrlEl.innerHTML = '';
            return safePage;
        }

        const btnBase = 'px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer';
        const btnIdle = 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100';
        const btnActive = 'bg-[#003B73] border-[#003B73] text-white shadow-2xs';
        const btnDisabled = 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60';

        let html = `<button type="button" ${safePage <= 1 ? 'disabled' : ''} onclick="window.LrsEmailNotifications.${onPageFnName}(${safePage - 1})" class="${btnBase} ${safePage <= 1 ? btnDisabled : btnIdle}">Sebelumnya</button>`;

        const maxVisible = 5;
        let pStart = Math.max(1, safePage - Math.floor(maxVisible / 2));
        let pEnd = Math.min(totalPages, pStart + maxVisible - 1);
        if (pEnd - pStart + 1 < maxVisible) {
            pStart = Math.max(1, pEnd - maxVisible + 1);
        }

        for (let p = pStart; p <= pEnd; p++) {
            html += `<button type="button" onclick="window.LrsEmailNotifications.${onPageFnName}(${p})" class="${btnBase} ${p === safePage ? btnActive : btnIdle}">${p}</button>`;
        }

        html += `<button type="button" ${safePage >= totalPages ? 'disabled' : ''} onclick="window.LrsEmailNotifications.${onPageFnName}(${safePage + 1})" class="${btnBase} ${safePage >= totalPages ? btnDisabled : btnIdle}">Berikutnya</button>`;
        ctrlEl.innerHTML = html;
        return safePage;
    }

    async function apiFetch(url, options) {
        const opts = options || {};
        const headers = Object.assign({
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-CSRF-TOKEN': getCsrfToken()
        }, opts.headers || {});

        if (opts.body && typeof opts.body === 'object') {
            headers['Content-Type'] = 'application/json';
            opts.body = JSON.stringify(opts.body);
        }

        const res = await fetch(url, Object.assign({}, opts, { headers }));
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            const firstErr = data?.errors ? Object.values(data.errors).flat()[0] : null;
            throw new Error(firstErr || data?.message || `HTTP ${res.status}`);
        }
        return data;
    }

    function renderEventPill(id, field, label, enabled, isActive) {
        const activeClasses = enabled
            ? (isActive
                ? 'bg-[#003B73]/10 text-[#003B73] border-[#003B73]/30 hover:bg-[#003B73]/20'
                : 'bg-slate-100 text-slate-400 border-slate-200')
            : 'bg-white text-slate-400 border-slate-200 hover:bg-slate-50 line-through';

        return `<button type="button"
                        onclick="window.LrsEmailNotifications.toggleField('${escapeHtml(id)}', '${field}', ${!enabled})"
                        title="Klik untuk ${enabled ? 'matikan' : 'aktifkan'} event ${escapeHtml(label)}"
                        class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${activeClasses}">
                    <span class="w-1.5 h-1.5 rounded-full ${enabled ? (isActive ? 'bg-[#003B73]' : 'bg-slate-300') : 'bg-slate-300'}"></span>
                    <span>${escapeHtml(label)}</span>
                </button>`;
    }

    function renderRecipients() {
        const tbody = document.getElementById('notif-recipients-tbody');
        const countEl = document.getElementById('notif-recipients-count');
        const q = String(document.getElementById('notif-recipients-search')?.value || '').trim().toLowerCase();
        const statusFilter = String(document.getElementById('notif-recipients-filter-status')?.value || 'all');
        const eventFilter = String(document.getElementById('notif-recipients-filter-event')?.value || 'all');

        const filtered = cachedRecipients.filter((r) => {
            if (statusFilter === 'active' && !r.is_active) return false;
            if (statusFilter === 'inactive' && r.is_active) return false;
            if (eventFilter !== 'all' && !r[eventFilter]) return false;
            if (q) {
                const hay = `${r.name || ''} ${r.email || ''} ${r.notes || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        if (countEl) countEl.textContent = String(filtered.length);
        paging.recipientsPage = renderPaginationBar(
            'notif-recipients-pagination-info',
            'notif-recipients-pagination-controls',
            filtered.length,
            paging.recipientsPage,
            paging.recipientsPerPage,
            'penerima',
            'goToRecipientsPage'
        );

        if (!tbody) return;
        if (filtered.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="4" class="px-4 py-8 text-center text-slate-400">
                        Tidak ada penerima email yang cocok dengan filter saat ini.
                    </td>
                </tr>`;
            return;
        }

        const startIdx = (paging.recipientsPage - 1) * paging.recipientsPerPage;
        const pageItems = filtered.slice(startIdx, startIdx + paging.recipientsPerPage);

        tbody.innerHTML = pageItems.map((r) => {
            const active = Boolean(r.is_active);
            const rowFade = active ? '' : 'opacity-65 bg-slate-50/50';
            return `
                <tr class="transition-colors hover:bg-slate-50/70 ${rowFade}">
                    <td class="px-4 py-3">
                        <div class="font-extrabold text-slate-800">${escapeHtml(r.name)}</div>
                        <div class="font-mono text-[11px] text-slate-500">${escapeHtml(r.email)}</div>
                        ${r.notes ? `<div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(r.notes)}</div>` : ''}
                    </td>
                    <td class="px-4 py-3 text-center">
                        <button type="button"
                                role="switch"
                                aria-checked="${active ? 'true' : 'false'}"
                                onclick="window.LrsEmailNotifications.toggleField('${escapeHtml(r.id)}', 'is_active', ${!active})"
                                class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${active ? 'bg-emerald-500' : 'bg-slate-300'}">
                            <span class="inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${active ? 'translate-x-6' : 'translate-x-1'}"></span>
                        </button>
                    </td>
                    <td class="px-4 py-3">
                        <div class="flex flex-wrap gap-1.5">
                            ${renderEventPill(r.id, 'notify_survey', 'Survei', Boolean(r.notify_survey), active)}
                            ${renderEventPill(r.id, 'notify_low_score', 'Skor < 4', Boolean(r.notify_low_score), active)}
                            ${renderEventPill(r.id, 'notify_complaint', 'Keluhan', Boolean(r.notify_complaint), active)}
                        </div>
                    </td>
                    <td class="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                        <button type="button"
                                onclick="window.LrsEmailNotifications.sendTest('${escapeHtml(r.id)}')"
                                class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-[#003B73] bg-blue-50 hover:bg-blue-100 border border-blue-200 cursor-pointer">
                            Test
                        </button>
                        <button type="button"
                                onclick="window.LrsEmailNotifications.editRecipient('${escapeHtml(r.id)}')"
                                class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 cursor-pointer">
                            Edit
                        </button>
                        <button type="button"
                                onclick="window.LrsEmailNotifications.deleteRecipient('${escapeHtml(r.id)}')"
                                class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer">
                            Hapus
                        </button>
                    </td>
                </tr>`;
        }).join('');
    }

    function renderLogs() {
        const tbody = document.getElementById('notif-logs-tbody');
        const countEl = document.getElementById('notif-logs-count');
        const q = String(document.getElementById('notif-logs-search')?.value || '').trim().toLowerCase();
        const eventFilter = String(document.getElementById('notif-logs-filter-event')?.value || 'all');
        const statusFilter = String(document.getElementById('notif-logs-filter-status')?.value || 'all');

        const filtered = cachedLogs.filter((log) => {
            if (eventFilter !== 'all' && log.event_type !== eventFilter) return false;
            if (statusFilter !== 'all' && log.status !== statusFilter) return false;
            if (q) {
                const hay = `${log.recipient_email || ''} ${log.subject || ''} ${log.payload_summary || ''} ${log.error_message || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        if (countEl) countEl.textContent = String(filtered.length);
        paging.logsPage = renderPaginationBar(
            'notif-logs-pagination-info',
            'notif-logs-pagination-controls',
            filtered.length,
            paging.logsPage,
            paging.logsPerPage,
            'log',
            'goToLogsPage'
        );

        if (!tbody) return;
        if (filtered.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5" class="px-4 py-8 text-center text-slate-400">
                        Tidak ada riwayat pengiriman email yang cocok.
                    </td>
                </tr>`;
            return;
        }

        const eventLabels = {
            survey_submitted: 'Survei Baru',
            survey_low_score: 'Alert Skor < 4',
            complaint_submitted: 'Keluhan Baru',
            test_email: 'Uji Coba'
        };

        const statusBadge = (status) => {
            if (status === 'sent') return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">Terkirim</span>';
            if (status === 'logged') return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200">Log Lokal</span>';
            return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">Gagal</span>';
        };

        const startIdx = (paging.logsPage - 1) * paging.logsPerPage;
        const pageItems = filtered.slice(startIdx, startIdx + paging.logsPerPage);

        tbody.innerHTML = pageItems.map((log) => `
            <tr class="hover:bg-slate-50/70">
                <td class="px-4 py-3 whitespace-nowrap text-slate-600">${escapeHtml(formatWib(log.sent_at))}</td>
                <td class="px-4 py-3 whitespace-nowrap font-bold text-slate-700">${escapeHtml(eventLabels[log.event_type] || log.event_type)}</td>
                <td class="px-4 py-3 font-mono text-[11px] text-slate-700">${escapeHtml(log.recipient_email)}</td>
                <td class="px-4 py-3 whitespace-nowrap">${statusBadge(log.status)}</td>
                <td class="px-4 py-3 text-slate-600">
                    <div>${escapeHtml(log.payload_summary || log.subject || '-')}</div>
                    ${log.error_message ? `<div class="text-[11px] text-rose-600 mt-0.5">${escapeHtml(log.error_message)}</div>` : ''}
                </td>
            </tr>`).join('');
    }

    function showFormError(msg) {
        const el = document.getElementById('notif-form-error');
        if (!el) return;
        if (!msg) {
            el.classList.add('hidden');
            el.textContent = '';
        } else {
            el.classList.remove('hidden');
            el.textContent = msg;
        }
    }

    const LrsEmailNotifications = {
        async load() {
            try {
                const data = await apiFetch(API_BASE);
                cachedRecipients = Array.isArray(data.recipients) ? data.recipients : [];
                cachedLogs = Array.isArray(data.logs) ? data.logs : [];
                renderRecipients();
                renderLogs();
            } catch (err) {
                toast(`Gagal memuat pengaturan notifikasi: ${err.message}`);
            }
        },

        onRecipientsFilterChange() {
            paging.recipientsPage = 1;
            renderRecipients();
        },

        onRecipientsPerPageChange() {
            const val = parseInt(document.getElementById('notif-recipients-per-page')?.value || '10', 10);
            paging.recipientsPerPage = Number.isFinite(val) && val > 0 ? val : 10;
            paging.recipientsPage = 1;
            renderRecipients();
        },

        goToRecipientsPage(page) {
            paging.recipientsPage = Math.max(1, parseInt(page, 10) || 1);
            renderRecipients();
        },

        onLogsFilterChange() {
            paging.logsPage = 1;
            renderLogs();
        },

        onLogsPerPageChange() {
            const val = parseInt(document.getElementById('notif-logs-per-page')?.value || '10', 10);
            paging.logsPerPage = Number.isFinite(val) && val > 0 ? val : 10;
            paging.logsPage = 1;
            renderLogs();
        },

        goToLogsPage(page) {
            paging.logsPage = Math.max(1, parseInt(page, 10) || 1);
            renderLogs();
        },

        resetForm() {
            const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
            const setChk = (id, val) => { const el = document.getElementById(id); if (el) el.checked = val; };
            setVal('notif-recipient-id', '');
            setVal('notif-recipient-name', '');
            setVal('notif-recipient-email', '');
            setVal('notif-recipient-notes', '');
            setChk('notif-recipient-active', true);
            setChk('notif-flag-notify_survey', true);
            setChk('notif-flag-notify_low_score', true);
            setChk('notif-flag-notify_complaint', true);

            const heading = document.getElementById('notif-form-heading');
            const submitLabel = document.getElementById('notif-form-submit-label');
            const cancelBtn = document.getElementById('notif-form-cancel-btn');
            if (heading) heading.querySelector('span').textContent = 'Tambah Penerima Email';
            if (submitLabel) submitLabel.textContent = 'Simpan Penerima';
            if (cancelBtn) cancelBtn.classList.add('hidden');
            showFormError('');
        },

        editRecipient(id) {
            const target = cachedRecipients.find((r) => r.id === id);
            if (!target) return;

            const setVal = (elId, val) => { const el = document.getElementById(elId); if (el) el.value = val; };
            const setChk = (elId, val) => { const el = document.getElementById(elId); if (el) el.checked = Boolean(val); };

            setVal('notif-recipient-id', target.id);
            setVal('notif-recipient-name', target.name || '');
            setVal('notif-recipient-email', target.email || '');
            setVal('notif-recipient-notes', target.notes || '');
            setChk('notif-recipient-active', target.is_active);
            setChk('notif-flag-notify_survey', target.notify_survey);
            setChk('notif-flag-notify_low_score', target.notify_low_score);
            setChk('notif-flag-notify_complaint', target.notify_complaint);

            const heading = document.getElementById('notif-form-heading');
            const submitLabel = document.getElementById('notif-form-submit-label');
            const cancelBtn = document.getElementById('notif-form-cancel-btn');
            if (heading) heading.querySelector('span').textContent = 'Edit Penerima Email';
            if (submitLabel) submitLabel.textContent = 'Perbarui Penerima';
            if (cancelBtn) cancelBtn.classList.remove('hidden');
            showFormError('');
        },

        async submitForm(event) {
            event.preventDefault();
            showFormError('');

            const id = (document.getElementById('notif-recipient-id')?.value || '').trim();
            const payload = {
                name: (document.getElementById('notif-recipient-name')?.value || '').trim(),
                email: (document.getElementById('notif-recipient-email')?.value || '').trim(),
                notes: (document.getElementById('notif-recipient-notes')?.value || '').trim(),
                is_active: Boolean(document.getElementById('notif-recipient-active')?.checked),
                notify_survey: Boolean(document.getElementById('notif-flag-notify_survey')?.checked),
                notify_low_score: Boolean(document.getElementById('notif-flag-notify_low_score')?.checked),
                notify_complaint: Boolean(document.getElementById('notif-flag-notify_complaint')?.checked)
            };

            try {
                if (id) {
                    const res = await apiFetch(`${API_BASE}/${encodeURIComponent(id)}`, { method: 'PUT', body: payload });
                    toast(res.message || 'Penerima diperbarui.');
                } else {
                    const res = await apiFetch(API_BASE, { method: 'POST', body: payload });
                    toast(res.message || 'Penerima ditambahkan.');
                }
                this.resetForm();
                await this.load();
            } catch (err) {
                showFormError(err.message);
            }
        },

        async toggleField(id, field, nextVal) {
            try {
                const body = {};
                body[field] = Boolean(nextVal);
                const res = await apiFetch(`${API_BASE}/${encodeURIComponent(id)}/toggle`, { method: 'PATCH', body });
                toast(res.message || 'Status diperbarui.');
                await this.load();
            } catch (err) {
                toast(`Gagal memperbarui status: ${err.message}`);
            }
        },

        async sendTest(id) {
            try {
                const res = await apiFetch(`${API_BASE}/${encodeURIComponent(id)}/test`, { method: 'POST' });
                toast(res.message || 'Email uji coba dikirim.');
                await this.load();
            } catch (err) {
                toast(`Gagal mengirim email uji coba: ${err.message}`);
            }
        },

        async deleteRecipient(id) {
            const target = cachedRecipients.find((r) => r.id === id);
            const label = target ? `${target.name} (${target.email})` : id;
            if (!window.confirm(`Hapus penerima notifikasi "${label}"?`)) return;

            try {
                const res = await apiFetch(`${API_BASE}/${encodeURIComponent(id)}`, { method: 'DELETE' });
                toast(res.message || 'Penerima dihapus.');
                await this.load();
            } catch (err) {
                toast(`Gagal menghapus penerima: ${err.message}`);
            }
        },

        async clearLogs() {
            if (!window.confirm('Bersihkan seluruh riwayat log pengiriman email?')) return;
            try {
                const res = await apiFetch(API_LOGS_CLEAR, { method: 'DELETE' });
                toast(res.message || 'Log dibersihkan.');
                await this.load();
            } catch (err) {
                toast(`Gagal membersihkan log: ${err.message}`);
            }
        }
    };

    window.LrsEmailNotifications = LrsEmailNotifications;
})();
