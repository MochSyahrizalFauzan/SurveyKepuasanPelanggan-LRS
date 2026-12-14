/**
 * KAWAN LRS — Controller UI Import Excel Terpisah (Survei & Keluhan) & Export Gabungan Multi-Sheet
 * Dimuat khusus di halaman Admin Dashboard via Vite. Library `xlsx` dimuat lazy on-demand.
 */

import { IMPORT_UI_TEXT } from './import/config.js';
import { readWorkbookFromInput } from './import/workbookLoader.js';
import { parseSurveyWorkbook } from './import/surveyParser.js';
import { parseComplaintWorkbook } from './import/complaintParser.js';
import { downloadSurveyTemplate, downloadComplaintTemplate } from './import/templateGenerator.js';
import { commitImportBatch, getImportBatchHistory, rollbackImportBatch } from './import/importService.js';
import { exportCombinedExcel } from './export/excelExporter.js';

function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function toast(message) {
    if (typeof window !== 'undefined' && typeof window.showAdminToast === 'function') {
        window.showAdminToast(message);
    }
}

function formatWibDateTime(iso) {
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

const state = {
    activeTab: 'survey', // 'survey' | 'complaint'
    survey: { file: null, workbook: null, XLSX: null, result: null, includeCancelled: false, mode: 'append' },
    complaint: { file: null, workbook: null, XLSX: null, result: null, mode: 'append' },
};

function getTabState(tab = state.activeTab) {
    return tab === 'complaint' ? state.complaint : state.survey;
}

function renderBatchHistory() {
    const container = document.getElementById('kawan-import-batch-list');
    if (!container) return;

    const batches = getImportBatchHistory(state.activeTab);
    if (batches.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4 text-xs text-slate-400">
                Belum ada riwayat batch import untuk tab <strong>${escapeHtml(IMPORT_UI_TEXT.tabs[state.activeTab].label)}</strong>.
            </div>`;
        return;
    }

    container.innerHTML = batches.map((b) => `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${b.type === 'survey' ? 'bg-blue-100 text-[#003B73]' : 'bg-rose-100 text-rose-700'}">
                        ${escapeHtml(b.batch_id)}
                    </span>
                    <span class="text-xs font-bold text-slate-700 truncate">${escapeHtml(b.filename)}</span>
                    <span class="text-[11px] px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 font-semibold">
                        ${escapeHtml(String(b.count))} record · ${b.mode === 'replace' ? 'Simulasi Ganti' : 'Tambah'}
                    </span>
                </div>
                <div class="text-[11px] text-slate-500 mt-1">
                    ${escapeHtml(IMPORT_UI_TEXT.formats[b.format] || b.format)} · Diimpor ${escapeHtml(formatWibDateTime(b.imported_at))}
                </div>
            </div>
            <button type="button"
                    data-permission="import.rollback"
                    data-permission-mode="disable"
                    data-rollback-batch="${escapeHtml(b.batch_id)}"
                    onclick="window.LrsExcelImport.rollback('${escapeHtml(b.batch_id)}')"
                    class="shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer">
                <span>Rollback Batch</span>
            </button>
        </div>
    `).join('');

    if (typeof window !== 'undefined' && window.KawanRbac && typeof window.KawanRbac.can === 'function') {
        const allowRollback = window.KawanRbac.can('import.rollback');
        container.querySelectorAll('[data-permission="import.rollback"]').forEach((btn) => {
            btn.disabled = !allowRollback;
            btn.classList.toggle('opacity-45', !allowRollback);
            btn.classList.toggle('cursor-not-allowed', !allowRollback);
        });
    }
}

function renderTabUi() {
    const tabCfg = IMPORT_UI_TEXT.tabs[state.activeTab];
    const ts = getTabState();

    // Update tab button styles
    ['survey', 'complaint'].forEach((t) => {
        const btn = document.getElementById(`kawan-import-tab-${t}`);
        if (!btn) return;
        const active = t === state.activeTab;
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        btn.className = active
            ? 'flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all bg-[#003B73] text-white shadow-xs cursor-pointer'
            : 'flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 cursor-pointer';
    });

    // Update dropzone texts
    const titleEl = document.getElementById('kawan-import-dropzone-title');
    const hintEl = document.getElementById('kawan-import-dropzone-hint');
    const tplBtnLabel = document.getElementById('kawan-import-template-label');
    const appendLabel = document.getElementById('kawan-import-mode-append-label');
    const replaceLabel = document.getElementById('kawan-import-mode-replace-label');
    const commitLabel = document.getElementById('kawan-import-commit-label');

    if (titleEl) titleEl.textContent = tabCfg.dropzoneTitle;
    if (hintEl) hintEl.textContent = tabCfg.dropzoneHint;
    if (tplBtnLabel) tplBtnLabel.textContent = tabCfg.templateBtn;
    if (appendLabel) appendLabel.textContent = tabCfg.appendLabel;
    if (replaceLabel) replaceLabel.textContent = tabCfg.replaceLabel;
    if (commitLabel) commitLabel.textContent = tabCfg.commitBtn;

    // Sync radio mode
    const modeRadio = document.querySelector(`input[name="kawan_import_mode"][value="${ts.mode}"]`);
    if (modeRadio) modeRadio.checked = true;

    renderPreview();
    renderBatchHistory();
}

function renderPreview() {
    const emptyEl = document.getElementById('kawan-import-preview-empty');
    const panelEl = document.getElementById('kawan-import-preview-panel');
    const commitBtn = document.getElementById('kawan-import-commit-btn');
    const cancelWrap = document.getElementById('kawan-import-cancel-sheet-wrap');
    const cancelCheckbox = document.getElementById('kawan-import-include-cancelled');

    const ts = getTabState();
    const res = ts.result;

    if (!res) {
        if (emptyEl) emptyEl.classList.remove('hidden');
        if (panelEl) panelEl.classList.add('hidden');
        if (commitBtn) commitBtn.disabled = true;
        return;
    }

    if (emptyEl) emptyEl.classList.add('hidden');
    if (panelEl) panelEl.classList.remove('hidden');

    // Tampilkan checkbox opsional AP (cancel) jika terdeteksi di tab survey
    if (cancelWrap && cancelCheckbox) {
        const hasCancel = state.activeTab === 'survey' && res.detection?.cancelSheets?.length > 0;
        cancelWrap.classList.toggle('hidden', !hasCancel);
        cancelCheckbox.checked = Boolean(ts.includeCancelled);
    }

    // Ringkasan format & sheet terdeteksi
    const metaEl = document.getElementById('kawan-import-detection-meta');
    if (metaEl) {
        const formatLabel = IMPORT_UI_TEXT.formats[res.detection.format] || res.detection.format;
        const ignoredCount = (res.detection.ignoredSheets || []).length;
        metaEl.innerHTML = `
            <div class="flex flex-wrap items-center gap-2 text-xs">
                <span class="font-bold text-slate-700">${escapeHtml(ts.file?.name || 'File')}</span>
                <span class="px-2 py-0.5 rounded-full bg-blue-50 text-[#003B73] border border-blue-200 font-bold">${escapeHtml(formatLabel)}</span>
                <span class="text-slate-500">Sheet utama: <strong>${escapeHtml(res.detection.primarySheet || '-')}</strong></span>
                ${ignoredCount > 0 ? `<span class="text-slate-400">(${ignoredCount} sheet olahan diabaikan otomatis)</span>` : ''}
            </div>
        `;
    }

    // Stat cards
    const statTotal = document.getElementById('kawan-import-stat-total');
    const statValid = document.getElementById('kawan-import-stat-valid');
    const statBreakdown = document.getElementById('kawan-import-stat-breakdown');
    const statDup = document.getElementById('kawan-import-stat-dup');
    const statErr = document.getElementById('kawan-import-stat-err');

    if (statTotal) statTotal.textContent = String(res.totalSourceRows);
    if (statValid) statValid.textContent = String(res.validRecords.length);
    if (statDup) statDup.textContent = String(res.skippedDuplicates.length);
    if (statErr) statErr.textContent = String(res.errors.length);

    if (statBreakdown) {
        if (state.activeTab === 'survey') {
            const splitSuffix = (res.splitRowCount || 0) > 0
                ? ` — termasuk ${res.splitRowCount} baris dipecah otomatis`
                : '';
            statBreakdown.textContent = `${res.validRecords.length} record (A: ${res.breakdown.A} · B: ${res.breakdown.B} · C: ${res.breakdown.C})${splitSuffix}`;
        } else {
            statBreakdown.textContent = `Open: ${res.breakdown.Open ?? res.breakdown.OPEN} · In Progress: ${res.breakdown['In Progress'] ?? res.breakdown['IN PROGRESS']} · Resolved: ${res.breakdown.Resolved ?? res.breakdown.CLOSE}`;
        }
    }

    // Panel Penyesuaian Otomatis Diterapkan (Expandable)
    const adjustmentsEl = document.getElementById('kawan-import-adjustments');
    if (adjustmentsEl) {
        const adjList = Array.isArray(res.adjustments) ? res.adjustments : [];
        if (adjList.length === 0) {
            adjustmentsEl.classList.add('hidden');
            adjustmentsEl.innerHTML = '';
        } else {
            const hasWarningAdj = adjList.some((a) => a.severity === 'warning');
            const boxTone = hasWarningAdj
                ? 'bg-amber-50/80 border-amber-200 text-amber-900'
                : 'bg-sky-50/80 border-sky-200 text-sky-900';
            const badgeTone = hasWarningAdj
                ? 'bg-amber-100 text-amber-800 border-amber-300'
                : 'bg-sky-100 text-sky-800 border-sky-300';

            const itemsHtml = adjList.map((adj) => {
                const dotColor = adj.severity === 'warning' ? 'bg-amber-500' : 'bg-sky-500';
                const detailsHtml = Array.isArray(adj.details) && adj.details.length > 0
                    ? `<ul class="mt-1 pl-4 list-disc text-[11px] opacity-80 space-y-0.5">${adj.details.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>`
                    : '';
                return `
                    <li class="flex items-start gap-2">
                        <span class="w-1.5 h-1.5 rounded-full ${dotColor} mt-1.5 shrink-0"></span>
                        <div class="min-w-0">
                            <span>${escapeHtml(adj.label)}</span>
                            ${detailsHtml}
                        </div>
                    </li>`;
            }).join('');

            adjustmentsEl.classList.remove('hidden');
            adjustmentsEl.innerHTML = `
                <details class="rounded-xl border ${boxTone} p-3 text-xs group" open>
                    <summary class="flex items-center justify-between gap-2 font-extrabold cursor-pointer select-none list-none">
                        <span class="flex items-center gap-2">
                            <span>Penyesuaian Otomatis Diterapkan</span>
                            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeTone}">${adjList.length} item</span>
                        </span>
                        <span class="text-[11px] font-semibold opacity-75 group-open:hidden">Tampilkan detail ▾</span>
                        <span class="text-[11px] font-semibold opacity-75 hidden group-open:inline">Sembunyikan ▴</span>
                    </summary>
                    <ul class="mt-2.5 pt-2.5 border-t border-current/15 space-y-1.5">${itemsHtml}</ul>
                </details>`;
        }
    }

    // Warnings & Errors list
    const alertsEl = document.getElementById('kawan-import-alerts');
    if (alertsEl) {
        let html = '';
        if (res.errors.length > 0) {
            const topErrs = res.errors.slice(0, 6).map((e) => `<li>Baris ${escapeHtml(String(e.row))}: ${escapeHtml(e.reason)}</li>`).join('');
            html += `
                <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
                    <div class="font-bold">Error Validasi (${res.errors.length} baris dilewati):</div>
                    <ul class="list-disc pl-4 space-y-0.5">${topErrs}</ul>
                    ${res.errors.length > 6 ? `<div class="text-[11px] text-rose-600">+ ${res.errors.length - 6} error lainnya</div>` : ''}
                </div>`;
        }
        if (state.activeTab !== 'survey' && res.warnings.length > 0) {
            html += `
                <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                    <span class="font-bold">Peringatan (${res.warnings.length}):</span>
                    ${escapeHtml(res.warnings[0].reason)}
                </div>`;
        }
        alertsEl.innerHTML = html;
    }

    // Preview table (maks 8 baris pertama)
    const thead = document.getElementById('kawan-import-preview-thead');
    const tbody = document.getElementById('kawan-import-preview-tbody');
    if (thead && tbody) {
        const sample = res.validRecords.slice(0, 8);
        if (state.activeTab === 'survey') {
            thead.innerHTML = `
                <tr class="text-left text-[11px] uppercase tracking-wider text-slate-500 bg-slate-50 border-b border-slate-200">
                    <th class="px-3 py-2">Tanggal</th>
                    <th class="px-3 py-2">Responden</th>
                    <th class="px-3 py-2">Proyek</th>
                    <th class="px-3 py-2">Kategori</th>
                    <th class="px-3 py-2">Indikator</th>
                </tr>`;
            tbody.innerHTML = sample.length
                ? sample.map((r) => `
                    <tr class="border-b border-slate-100 text-xs text-slate-700">
                        <td class="px-3 py-2 whitespace-nowrap">${escapeHtml((r.submitted_at || '').slice(0, 10))}</td>
                        <td class="px-3 py-2 font-semibold">${escapeHtml(r.client_name)}</td>
                        <td class="px-3 py-2">${escapeHtml(r.project_name)}</td>
                        <td class="px-3 py-2"><span class="px-2 py-0.5 rounded bg-blue-50 text-[#003B73] font-bold">${escapeHtml(r.category_id)}</span></td>
                        <td class="px-3 py-2">${escapeHtml(String((r.answers || []).length))} item</td>
                    </tr>`).join('')
                : '<tr><td colspan="5" class="px-3 py-4 text-center text-xs text-slate-400">Tidak ada baris valid untuk ditampilkan.</td></tr>';
        } else {
            thead.innerHTML = `
                <tr class="text-left text-[11px] uppercase tracking-wider text-slate-500 bg-slate-50 border-b border-slate-200">
                    <th class="px-3 py-2">Tanggal</th>
                    <th class="px-3 py-2">Proyek</th>
                    <th class="px-3 py-2">Jenis</th>
                    <th class="px-3 py-2">Uraian Keluhan</th>
                    <th class="px-3 py-2">Status</th>
                </tr>`;
            tbody.innerHTML = sample.length
                ? sample.map((r) => `
                    <tr class="border-b border-slate-100 text-xs text-slate-700">
                        <td class="px-3 py-2 whitespace-nowrap">${escapeHtml((r.created_at || '').slice(0, 10))}</td>
                        <td class="px-3 py-2 font-semibold">${escapeHtml(r.project_name)}</td>
                        <td class="px-3 py-2 whitespace-nowrap">${escapeHtml(r.jenis_keluhan || r.category)}</td>
                        <td class="px-3 py-2 max-w-xs truncate">${escapeHtml(r.description)}</td>
                        <td class="px-3 py-2 whitespace-nowrap"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">${escapeHtml(r.status || r.status_excel)}</span></td>
                    </tr>`).join('')
                : '<tr><td colspan="5" class="px-3 py-4 text-center text-xs text-slate-400">Tidak ada baris valid untuk ditampilkan.</td></tr>';
        }
    }

    if (commitBtn) {
        commitBtn.disabled = res.validRecords.length === 0;
    }
}

async function handleFileSelect(file) {
    if (!file) return;
    const ts = getTabState();
    const loadingEl = document.getElementById('kawan-import-loading');
    if (loadingEl) loadingEl.classList.remove('hidden');

    try {
        const { XLSX, workbook } = await readWorkbookFromInput(file);
        ts.file = file;
        ts.XLSX = XLSX;
        ts.workbook = workbook;
        reparseCurrentTab();
    } catch (err) {
        toast(`Gagal membaca file Excel: ${err?.message || 'Format tidak didukung'}`);
    } finally {
        if (loadingEl) loadingEl.classList.add('hidden');
    }
}

function reparseCurrentTab() {
    const ts = getTabState();
    if (!ts.workbook || !ts.XLSX) return;
    if (state.activeTab === 'survey') {
        ts.result = parseSurveyWorkbook(ts.XLSX, ts.workbook, {
            includeCancelled: ts.includeCancelled,
        });
    } else {
        ts.result = parseComplaintWorkbook(ts.XLSX, ts.workbook);
    }
    renderPreview();
}

function getActiveDashboardFilters() {
    const yearEl = document.getElementById('filter-overview-year');
    const fromEl = document.getElementById('filter-overview-month-from');
    const toEl = document.getElementById('filter-overview-month-to');
    const projEl = document.getElementById('filter-overview-project');

    return {
        period: {
            year: yearEl ? String(yearEl.value || 'all') : 'all',
            monthFrom: fromEl ? parseInt(fromEl.value || '1', 10) : 1,
            monthTo: toEl ? parseInt(toEl.value || '12', 10) : 12,
        },
        projectFilter: projEl ? String(projEl.value || 'all') : 'all',
    };
}

const LrsExcelImport = {
    openModal(tab = 'survey') {
        state.activeTab = tab === 'complaint' ? 'complaint' : 'survey';
        const modal = document.getElementById('kawan-excel-import-modal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }
        renderTabUi();
    },

    closeModal() {
        const modal = document.getElementById('kawan-excel-import-modal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    },

    switchTab(tab) {
        state.activeTab = tab === 'complaint' ? 'complaint' : 'survey';
        renderTabUi();
    },

    setMode(mode) {
        const ts = getTabState();
        ts.mode = mode === 'replace' ? 'replace' : 'append';
    },

    toggleIncludeCancelled(checked) {
        state.survey.includeCancelled = Boolean(checked);
        reparseCurrentTab();
    },

    onFileInputChange(event) {
        const file = event?.target?.files?.[0];
        if (file) handleFileSelect(file);
        if (event?.target) event.target.value = '';
    },

    onDrop(event) {
        event.preventDefault();
        const zone = document.getElementById('kawan-import-dropzone');
        if (zone) zone.classList.remove('border-[#003B73]', 'bg-blue-50/50');
        const file = event?.dataTransfer?.files?.[0];
        if (file) handleFileSelect(file);
    },

    onDragOver(event) {
        event.preventDefault();
        const zone = document.getElementById('kawan-import-dropzone');
        if (zone) zone.classList.add('border-[#003B73]', 'bg-blue-50/50');
    },

    onDragLeave() {
        const zone = document.getElementById('kawan-import-dropzone');
        if (zone) zone.classList.remove('border-[#003B73]', 'bg-blue-50/50');
    },

    async downloadTemplate() {
        try {
            if (state.activeTab === 'survey') {
                await downloadSurveyTemplate();
                toast(`Template Survei (${IMPORT_UI_TEXT.tabs.survey.templateFilename}) berhasil diunduh.`);
            } else {
                await downloadComplaintTemplate();
                toast(`Template Keluhan (${IMPORT_UI_TEXT.tabs.complaint.templateFilename}) berhasil diunduh.`);
            }
        } catch (err) {
            toast(`Gagal membuat template: ${err?.message || 'Error'}`);
        }
    },

    commit() {
        const ts = getTabState();
        if (!ts.result || ts.result.validRecords.length === 0) {
            toast('Tidak ada data valid untuk diimpor.');
            return;
        }
        try {
            const { batch } = commitImportBatch({
                type: state.activeTab,
                records: ts.result.validRecords,
                mode: ts.mode,
                filename: ts.file?.name || 'import.xlsx',
                format: ts.result.detection?.format || 'generic',
            });
            ts.file = null;
            ts.workbook = null;
            ts.result = null;
            renderTabUi();
            toast(`Import berhasil! ${batch.count} data masuk ke batch ${batch.batch_id}.`);
        } catch (err) {
            toast(`Gagal menyimpan data import: ${err?.message || 'Error'}`);
        }
    },

    rollback(batchId) {
        try {
            const res = rollbackImportBatch(batchId);
            renderBatchHistory();
            toast(`Rollback batch ${res.batchId} berhasil (${res.removedCount} data dihapus).`);
        } catch (err) {
            toast(`Gagal rollback batch: ${err?.message || 'Error'}`);
        }
    },
};

const LrsExcelExport = {
    async exportFromActiveDashboard() {
        try {
            const filters = getActiveDashboardFilters();
            await exportCombinedExcel(filters);
        } catch (err) {
            toast(`Gagal mengekspor Excel: ${err?.message || 'Error'}`);
        }
    },
};

if (typeof window !== 'undefined') {
    window.LrsExcelImport = LrsExcelImport;
    window.LrsExcelExport = LrsExcelExport;
}
