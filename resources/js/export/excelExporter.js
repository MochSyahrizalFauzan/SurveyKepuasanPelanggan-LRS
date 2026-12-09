/**
 * KAWAN LRS — Generator Export Gabungan 1 File Excel Multi-Sheet (.xlsx)
 * Menghasilkan 3 sheet terstruktur yang 100% sinkron dengan CSI Engine Dashboard
 * serta kompatibel untuk diimpor kembali (round-trip):
 *  1. Ringkasan & CSI
 *  2. Data Survei
 *  3. Data Keluhan
 */

import {
    ALL_INDICATOR_CODES,
    IMPORT_CATEGORIES,
    STORAGE_KEYS,
} from '../import/config.js';
import { loadXlsx } from '../import/workbookLoader.js';
import {
    EXPORT_COMPLAINT_COLUMNS,
    EXPORT_HEADER_TEXT,
    EXPORT_MONTH_FULL,
    EXPORT_SHEETS,
    EXPORT_SURVEY_COLUMNS,
    buildExportFilename,
    buildPeriodLabel,
} from './exportConfig.js';

function safeNum(val, fallback = 0) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
}

function readStorageArray(key) {
    if (typeof localStorage === 'undefined') return [];
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
        return [];
    }
}

function matchesPeriod(isoDate, period) {
    const year = String(period?.year || 'all').trim();
    if (!year || year === 'all') return true;
    if (!isoDate) return false;
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return false;
    const mFrom = Math.min(12, Math.max(1, parseInt(period?.monthFrom || 1, 10) || 1));
    const mTo = Math.min(12, Math.max(1, parseInt(period?.monthTo || 12, 10) || 12));
    const start = new Date(Number(year), mFrom - 1, 1, 0, 0, 0, 0);
    const end = new Date(Number(year), mTo, 0, 23, 59, 59, 999);
    return d.getTime() >= start.getTime() && d.getTime() <= end.getTime();
}

function matchesProject(item, projectFilter) {
    const pf = String(projectFilter || 'all').trim();
    if (!pf || pf === 'all') return true;
    if (pf === 'GENERAL') {
        return item.survey_source === 'general'
            || String(item.project_code || '').toUpperCase() === 'GENERAL'
            || String(item.project_name || '').toLowerCase().includes('survei umum');
    }
    return String(item.project_name || '').trim().toLowerCase() === pf.toLowerCase();
}

function formatWibDateParts(isoDate) {
    if (!isoDate) return { date: '', time: '', year: '', monthName: '' };
    const dt = new Date(isoDate);
    if (Number.isNaN(dt.getTime())) return { date: '', time: '', year: '', monthName: '' };
    try {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Asia/Jakarta',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).formatToParts(dt);
        const get = (type) => parts.find((p) => p.type === type)?.value || '';
        const yr = get('year');
        const mo = get('month');
        const dy = get('day');
        const hr = get('hour');
        const mn = get('minute');
        return {
            date: `${yr}-${mo}-${dy}`,
            time: `${hr}:${mn}`,
            year: Number(yr),
            monthName: EXPORT_MONTH_FULL[Math.max(0, parseInt(mo, 10) - 1)] || '',
        };
    } catch (_) {
        const yr = dt.getFullYear();
        const mo = dt.getMonth() + 1;
        return {
            date: dt.toISOString().slice(0, 10),
            time: dt.toISOString().slice(11, 16),
            year: yr,
            monthName: EXPORT_MONTH_FULL[mo - 1] || '',
        };
    }
}

function formatExportNowWib() {
    try {
        return `${new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Jakarta',
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }).format(new Date())} WIB`;
    } catch (_) {
        return new Date().toISOString();
    }
}

/**
 * Predikat Mutu CSI — selaras 100% dengan LrsCsiEngine.getQualityTier()
 */
export function getCsiPredicate(csiPct, hasData) {
    if (!hasData) return 'Belum Ada Data';
    if (csiPct >= 81.25) return 'Sangat Puas';
    if (csiPct >= 62.5) return 'Puas';
    if (csiPct >= 43.75) return 'Cukup';
    return 'Kurang';
}

/**
 * Hitung CSI persis sama dengan rumus window.LrsCsiEngine:
 * Untuk setiap indikator:
 *   indexI = (sum(score * pct_score)) / 5  [skala 0..100]
 *   indexS = (sum(score * pct_score)) / 5  [skala 0..100]
 *   impSatisf = indexI * indexS
 * CSI (%) = sum(impSatisf) / sum(indexI)
 */
export function computeExactCsiStats(surveys, indicatorCodes = ALL_INDICATOR_CODES) {
    const buckets = {};
    let totalImpSum = 0;
    let totalImpCount = 0;
    let totalSatSum = 0;
    let totalSatCount = 0;

    (surveys || []).forEach((s) => {
        (Array.isArray(s.answers) ? s.answers : []).forEach((a) => {
            const qId = String(a?.question_id || '').trim().toUpperCase();
            if (!indicatorCodes.includes(qId)) return;
            if (!buckets[qId]) {
                buckets[qId] = {
                    imp: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, count: 0 },
                    sat: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, count: 0 },
                };
            }
            const imp = parseInt(a.kepentingan ?? a.importance ?? a.imp, 10);
            const sat = parseInt(a.kepuasan ?? a.satisfaction ?? a.sat, 10);
            if (Number.isInteger(imp) && imp >= 1 && imp <= 5) {
                buckets[qId].imp[imp]++;
                buckets[qId].imp.count++;
                totalImpSum += imp;
                totalImpCount++;
            }
            if (Number.isInteger(sat) && sat >= 1 && sat <= 5) {
                buckets[qId].sat[sat]++;
                buckets[qId].sat.count++;
                totalSatSum += sat;
                totalSatCount++;
            }
        });
    });

    let sumI = 0;
    let sumIxS = 0;
    let ratedIndicators = 0;

    indicatorCodes.forEach((code) => {
        const b = buckets[code];
        if (!b || (b.imp.count === 0 && b.sat.count === 0)) return;
        let wImp = 0;
        let wSat = 0;
        for (let sc = 1; sc <= 5; sc++) {
            const pI = b.imp.count > 0 ? (b.imp[sc] / b.imp.count) * 100 : 0;
            const pS = b.sat.count > 0 ? (b.sat[sc] / b.sat.count) * 100 : 0;
            wImp += sc * pI;
            wSat += sc * pS;
        }
        const indexI = b.imp.count > 0 ? wImp / 5 : 0;
        const indexS = b.sat.count > 0 ? wSat / 5 : 0;
        sumI += indexI;
        sumIxS += indexI * indexS;
        ratedIndicators++;
    });

    const hasData = ratedIndicators > 0 && sumI > 0;
    const csiPct = hasData ? Number((sumIxS / sumI).toFixed(2)) : 0;
    const avgImp = totalImpCount > 0 ? Number((totalImpSum / totalImpCount).toFixed(2)) : 0;
    const avgSat = totalSatCount > 0 ? Number((totalSatSum / totalSatCount).toFixed(2)) : 0;

    return {
        respondents: (surveys || []).length,
        avgImp,
        avgSat,
        csiPct,
        predicate: getCsiPredicate(csiPct, hasData),
        hasData,
    };
}

function mapInternalStatusToExcel(status) {
    const low = String(status || '').trim().toLowerCase();
    if (low === 'resolved' || low === 'close' || low === 'closed' || low === 'selesai') return 'CLOSE';
    if (low === 'in progress' || low === 'progress' || low === 'diproses') return 'IN PROGRESS';
    return 'OPEN';
}

function computeAutoCols(aoa) {
    if (!Array.isArray(aoa) || aoa.length === 0) return [];
    const colCount = aoa.reduce((m, row) => Math.max(m, (row || []).length), 0);
    const cols = [];
    for (let c = 0; c < colCount; c++) {
        let maxLen = 10;
        for (let r = 0; r < aoa.length; r++) {
            const val = aoa[r]?.[c];
            const len = val === null || val === undefined ? 0 : String(val).length;
            if (len > maxLen) maxLen = len;
        }
        cols.push({ wch: Math.min(48, Math.max(12, maxLen + 3)) });
    }
    return cols;
}

/**
 * Bangun workbook gabungan 3 sheet ('Ringkasan & CSI', 'Data Survei', 'Data Keluhan').
 * @param {object} options { period?: { year, monthFrom, monthTo }, projectFilter?: string, surveys?: Array, complaints?: Array }
 */
export async function buildCombinedExcelWorkbook(options = {}) {
    const XLSX = await loadXlsx();

    const period = options.period || { year: 'all', monthFrom: 1, monthTo: 12 };
    const projectFilter = options.projectFilter || 'all';

    const allSurveys = Array.isArray(options.surveys) ? options.surveys : readStorageArray(STORAGE_KEYS.SURVEYS);
    const allComplaints = Array.isArray(options.complaints) ? options.complaints : readStorageArray(STORAGE_KEYS.COMPLAINTS);

    const surveys = allSurveys.filter(
        (s) => s && matchesPeriod(s.submitted_at || s.created_at || s.date, period) && matchesProject(s, projectFilter)
    );
    const complaints = allComplaints.filter(
        (c) => c && matchesPeriod(c.created_at || c.submitted_at || c.date, period) && matchesProject(c, projectFilter)
    );

    // =========================================================================
    // SHEET 1: Ringkasan & CSI
    // =========================================================================
    const overallCsi = computeExactCsiStats(surveys, ALL_INDICATOR_CODES);
    const catCountA = surveys.filter((s) => String(s.category_id || '').toUpperCase() === 'A').length;
    const catCountB = surveys.filter((s) => String(s.category_id || '').toUpperCase() === 'B').length;
    const catCountC = surveys.filter((s) => String(s.category_id || '').toUpperCase() === 'C').length;

    const compOpen = complaints.filter((c) => mapInternalStatusToExcel(c.status) === 'OPEN').length;
    const compProgress = complaints.filter((c) => mapInternalStatusToExcel(c.status) === 'IN PROGRESS').length;
    const compClose = complaints.filter((c) => mapInternalStatusToExcel(c.status) === 'CLOSE').length;
    const compNonTeknis = complaints.filter((c) => String(c.category || c.jenis_keluhan || '').toLowerCase().includes('non')).length;
    const compTeknis = complaints.length - compNonTeknis;

    const summaryAoa = [
        [EXPORT_HEADER_TEXT.company],
        [EXPORT_HEADER_TEXT.reportTitle],
        ['Kode Formulir', EXPORT_HEADER_TEXT.formCode],
        ['Periode Filter Aktif', buildPeriodLabel(period)],
        ['Filter Proyek', projectFilter === 'all' ? 'Semua Proyek' : projectFilter],
        ['Tanggal & Waktu Ekspor', formatExportNowWib()],
        [],
        [EXPORT_HEADER_TEXT.sectionKpi],
        ['Indikator KPI', 'Nilai'],
        ['Total Responden Survei', surveys.length],
        ['  - Kategori A (Layanan & Dukungan)', catCountA],
        ['  - Kategori B (Pelaksanaan Proyek)', catCountB],
        ['  - Kategori C (Masa Pemeliharaan)', catCountC],
        ['Nilai CSI Keseluruhan (%)', overallCsi.hasData ? `${overallCsi.csiPct}%` : '-'],
        ['Predikat Mutu Keseluruhan', overallCsi.predicate],
        ['Total Keluhan Pelanggan', complaints.length],
        ['  - Status OPEN', compOpen],
        ['  - Status IN PROGRESS', compProgress],
        ['  - Status CLOSE', compClose],
        ['  - Jenis Teknis', compTeknis],
        ['  - Jenis Non Teknis', compNonTeknis],
        [],
        [EXPORT_HEADER_TEXT.sectionCsiCategory],
        ['Kode', 'Kategori Survei', 'Jumlah Responden', 'Rata-rata Kepentingan (1–5)', 'Rata-rata Kepuasan (1–5)', 'Nilai CSI (%)', 'Predikat Mutu'],
    ];

    ['A', 'B', 'C'].forEach((catCode) => {
        const cat = IMPORT_CATEGORIES[catCode];
        const catSurveys = surveys.filter((s) => String(s.category_id || '').toUpperCase() === catCode);
        const stats = computeExactCsiStats(catSurveys, cat.indicators);
        summaryAoa.push([
            cat.code,
            cat.name,
            stats.respondents,
            stats.hasData ? stats.avgImp : '-',
            stats.hasData ? stats.avgSat : '-',
            stats.hasData ? stats.csiPct : '-',
            stats.predicate,
        ]);
    });

    summaryAoa.push([
        'TOTAL',
        'Keseluruhan (A + B + C)',
        overallCsi.respondents,
        overallCsi.hasData ? overallCsi.avgImp : '-',
        overallCsi.hasData ? overallCsi.avgSat : '-',
        overallCsi.hasData ? overallCsi.csiPct : '-',
        overallCsi.predicate,
    ]);

    summaryAoa.push([]);
    summaryAoa.push([EXPORT_HEADER_TEXT.sectionCsiProject]);
    summaryAoa.push(['No', 'Nama Proyek', 'Kode Proyek', 'Jumlah Responden', 'Rata-rata Kepentingan (1–5)', 'Rata-rata Kepuasan (1–5)', 'Nilai CSI (%)', 'Predikat Mutu']);

    const projectMap = new Map();
    surveys.forEach((s) => {
        const pName = String(s.project_name || 'Survei Umum (Non-Kontrak)').trim();
        const key = pName.toLowerCase();
        if (!projectMap.has(key)) {
            projectMap.set(key, { name: pName, code: s.project_code || '', items: [] });
        }
        projectMap.get(key).items.push(s);
    });

    let pIdx = 1;
    projectMap.forEach((entry) => {
        const stats = computeExactCsiStats(entry.items, ALL_INDICATOR_CODES);
        summaryAoa.push([
            pIdx++,
            entry.name,
            entry.code || '-',
            stats.respondents,
            stats.hasData ? stats.avgImp : '-',
            stats.hasData ? stats.avgSat : '-',
            stats.hasData ? stats.csiPct : '-',
            stats.predicate,
        ]);
    });

    // =========================================================================
    // SHEET 2: Data Survei (Round-Trip Compatible — 58 kolom)
    // =========================================================================
    const surveyAoa = [EXPORT_SURVEY_COLUMNS];
    surveys.forEach((s) => {
        const dt = formatWibDateParts(s.submitted_at || s.created_at);
        const answerByCode = {};
        const lowReasons = [];
        (Array.isArray(s.answers) ? s.answers : []).forEach((a) => {
            const code = String(a?.question_id || '').toUpperCase();
            if (!code) return;
            answerByCode[code] = a;
            if (safeNum(a.kepuasan, 5) < 4 && a.reason) {
                lowReasons.push(`${code}: ${String(a.reason).trim()}`);
            }
        });

        const rowMap = {
            ID_Survei: s.reference_no || s.respondent_id || '',
            Tahun: dt.year || '',
            Bulan: dt.monthName || '',
            Sumber_Data: s.source === 'excel_import' ? `excel_import (${s.import_batch_id || ''})` : 'form_portal',
            Tanggal_Survei: dt.date,
            Waktu_WIB: dt.time,
            Kode_QR: s.qr_code || (s.survey_source === 'general' ? 'QR-GENERAL' : ''),
            Kode_Proyek: s.project_code || '',
            Nama_Proyek: s.project_name || '',
            Nama_Responden: s.client_name || '',
            Instansi: s.client_company || '',
            Bagian: s.client_department || '',
            Jabatan: s.client_position || s.client_role || '',
            Kategori_Survei: String(s.category_id || '').toUpperCase(),
            Alasan_Skor_Rendah: lowReasons.join('; '),
            Saran_Masukan: s.general_notes || '',
        };

        ALL_INDICATOR_CODES.forEach((code) => {
            const a = answerByCode[code];
            rowMap[`Kpt_${code}`] = a && a.kepentingan ? a.kepentingan : '';
            rowMap[`Kps_${code}`] = a && a.kepuasan ? a.kepuasan : '';
        });

        surveyAoa.push(EXPORT_SURVEY_COLUMNS.map((col) => (rowMap[col] !== undefined ? rowMap[col] : '')));
    });

    // =========================================================================
    // SHEET 3: Data Keluhan (Round-Trip Compatible — 21 kolom)
    // =========================================================================
    const complaintAoa = [EXPORT_COMPLAINT_COLUMNS];
    complaints.forEach((c) => {
        const dt = formatWibDateParts(c.created_at || c.submitted_at);
        const rowMap = {
            ID_Keluhan: c.ticket_id || '',
            Tahun: dt.year || '',
            Bulan: dt.monthName || '',
            Sumber_Data: c.source === 'excel_import' ? `excel_import (${c.import_batch_id || ''})` : 'form_portal',
            Tanggal_Keluhan: dt.date,
            Waktu_WIB: dt.time,
            Kode_QR: c.qr_code || '',
            Kode_Proyek: c.project_code || '',
            Nama_Proyek: c.project_name || '',
            Nama_Pelapor: c.reporter_name || c.client_name || '',
            Instansi_Pelapor: c.reporter_company || '',
            Kontak_Pelapor: c.reporter_contact || '',
            Jenis_Keluhan: c.jenis_keluhan || c.category || 'Teknis',
            Uraian_Keluhan: c.description || c.title || '',
            Pimpinan_Proyek: c.pimpinan_proyek || '',
            Site_Manager: c.site_manager || '',
            Analisa_Penyebab: c.rca || c.root_cause || '',
            Tindakan_Koreksi: c.capa || c.action_taken || '',
            Tindakan_Pencegahan: c.preventive_action || c.tindakan_pencegahan || '',
            PIC: c.pic || c.pic_name || '',
            Status_Keluhan: mapInternalStatusToExcel(c.status),
        };
        complaintAoa.push(EXPORT_COMPLAINT_COLUMNS.map((col) => (rowMap[col] !== undefined ? rowMap[col] : '')));
    });

    const wb = XLSX.utils.book_new();

    const wsSummary = XLSX.utils.aoa_to_sheet(summaryAoa);
    wsSummary['!cols'] = computeAutoCols(summaryAoa);
    XLSX.utils.book_append_sheet(wb, wsSummary, EXPORT_SHEETS.SUMMARY_CSI);

    const wsSurveys = XLSX.utils.aoa_to_sheet(surveyAoa);
    wsSurveys['!cols'] = computeAutoCols(surveyAoa);
    XLSX.utils.book_append_sheet(wb, wsSurveys, EXPORT_SHEETS.SURVEYS);

    const wsComplaints = XLSX.utils.aoa_to_sheet(complaintAoa);
    wsComplaints['!cols'] = computeAutoCols(complaintAoa);
    XLSX.utils.book_append_sheet(wb, wsComplaints, EXPORT_SHEETS.COMPLAINTS);

    const filename = buildExportFilename(period);

    return {
        XLSX,
        wb,
        filename,
        counts: {
            surveys: surveys.length,
            complaints: complaints.length,
        },
        overallCsi,
    };
}

/**
 * Ekspor & unduh file Excel gabungan multi-sheet sesuai filter periode aktif di Dashboard Admin.
 */
export async function exportCombinedExcel(options = {}) {
    const result = await buildCombinedExcelWorkbook(options);
    if (result.counts.surveys === 0 && result.counts.complaints === 0) {
        if (typeof window !== 'undefined' && typeof window.showAdminToast === 'function') {
            window.showAdminToast('Tidak ada data survei maupun keluhan pada periode terpilih untuk diekspor.');
        }
        return { exported: false, ...result };
    }

    result.XLSX.writeFile(result.wb, result.filename);

    if (typeof window !== 'undefined') {
        if (window.LrsAuditLog && typeof window.LrsAuditLog.record === 'function') {
            window.LrsAuditLog.record({
                module: 'Ekspor',
                action: 'Export Gabungan Excel Multi-Sheet (.xlsx)',
                target_ref: result.filename,
                reason: `${result.counts.surveys} survei & ${result.counts.complaints} keluhan diekspor.`,
            });
        }
        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast(`Berhasil mengunduh ${result.filename} (${result.counts.surveys} survei, ${result.counts.complaints} keluhan).`);
        }
    }

    return { exported: true, ...result };
}
