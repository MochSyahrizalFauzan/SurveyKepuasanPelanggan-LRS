/**
 * KAWAN LRS — Konfigurasi Terpusat Export Gabungan 1 File Excel Multi-Sheet (.xlsx)
 * Seluruh nama sheet, urutan kolom baku (round-trip compatible), format nama file,
 * dan teks header dipusatkan di sini.
 */

import {
    COMPLAINT_TEMPLATE_COLUMNS,
    SURVEY_TEMPLATE_COLUMNS,
} from '../import/config.js';

export const EXPORT_SHEETS = {
    SUMMARY_CSI: 'Ringkasan & CSI',
    SURVEYS: 'Data Survei',
    COMPLAINTS: 'Data Keluhan',
};

export const EXPORT_HEADER_TEXT = {
    company: 'PT Len Railway Systems — KAWAN LRS',
    reportTitle: 'Laporan Gabungan Kepuasan Pelanggan (CSI) & Penanganan Keluhan',
    formCode: 'FRM-QOP-06-02',
    sectionKpi: 'RINGKASAN KPI PERIODE AKTIF',
    sectionCsiCategory: 'KALKULASI CSI PER KATEGORI',
    sectionCsiProject: 'KALKULASI CSI PER PROYEK',
};

export const EXPORT_MONTH_SHORT = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export const EXPORT_MONTH_FULL = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

/**
 * 58 Kolom Baku Sheet 'Data Survei' (4 kolom sistem + 54 kolom baku round-trip compatible)
 */
export const EXPORT_SURVEY_COLUMNS = [
    'ID_Survei',
    'Tahun',
    'Bulan',
    'Sumber_Data',
    ...SURVEY_TEMPLATE_COLUMNS,
];

/**
 * 21 Kolom Baku Sheet 'Data Keluhan' (4 kolom sistem + 17 kolom baku round-trip compatible)
 */
export const EXPORT_COMPLAINT_COLUMNS = [
    'ID_Keluhan',
    'Tahun',
    'Bulan',
    'Sumber_Data',
    ...COMPLAINT_TEMPLATE_COLUMNS,
];

/**
 * Bangun nama file dinamis sesuai filter periode aktif.
 * Contoh:
 *  - Semua tahun -> KAWAN-LRS_Laporan_Semua-Tahun.xlsx
 *  - 2025 Jan-Des -> KAWAN-LRS_Laporan_2025_Jan-Des.xlsx
 *  - 2025 Mar-Mar -> KAWAN-LRS_Laporan_2025_Mar.xlsx
 */
export function buildExportFilename({ year = 'all', monthFrom = 1, monthTo = 12 } = {}) {
    const cleanYear = String(year || 'all').trim();
    if (!cleanYear || cleanYear === 'all') {
        return 'KAWAN-LRS_Laporan_Semua-Tahun.xlsx';
    }
    const mFrom = Math.min(12, Math.max(1, parseInt(monthFrom, 10) || 1));
    const mTo = Math.min(12, Math.max(1, parseInt(monthTo, 10) || 12));
    const rangeTag = mFrom === mTo
        ? EXPORT_MONTH_SHORT[mFrom - 1]
        : `${EXPORT_MONTH_SHORT[mFrom - 1]}-${EXPORT_MONTH_SHORT[mTo - 1]}`;
    return `KAWAN-LRS_Laporan_${cleanYear}_${rangeTag}.xlsx`;
}

export function buildPeriodLabel({ year = 'all', monthFrom = 1, monthTo = 12 } = {}) {
    const cleanYear = String(year || 'all').trim();
    if (!cleanYear || cleanYear === 'all') {
        return 'Semua Tahun (Seluruh Periode)';
    }
    const mFrom = Math.min(12, Math.max(1, parseInt(monthFrom, 10) || 1));
    const mTo = Math.min(12, Math.max(1, parseInt(monthTo, 10) || 12));
    if (mFrom === 1 && mTo === 12) {
        return `Tahun ${cleanYear} (Januari – Desember)`;
    }
    if (mFrom === mTo) {
        return `${EXPORT_MONTH_FULL[mFrom - 1]} ${cleanYear}`;
    }
    return `${EXPORT_MONTH_FULL[mFrom - 1]} – ${EXPORT_MONTH_FULL[mTo - 1]} ${cleanYear}`;
}
