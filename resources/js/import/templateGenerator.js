/**
 * KAWAN LRS — Generator Template Resmi Excel (.xlsx) untuk Survei & Keluhan
 * Menggunakan SheetJS secara lazy via loadXlsx().
 */

import {
    COMPLAINT_SHEET_NAMES,
    COMPLAINT_TEMPLATE_COLUMNS,
    IMPORT_UI_TEXT,
    INDICATOR_TITLES,
    SURVEY_SHEET_NAMES,
    SURVEY_TEMPLATE_COLUMNS,
} from './config.js';
import { loadXlsx } from './workbookLoader.js';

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
        cols.push({ wch: Math.min(46, Math.max(12, maxLen + 3)) });
    }
    return cols;
}

function rowFromMap(columns, valuesMap) {
    return columns.map((col) => (valuesMap[col] !== undefined ? valuesMap[col] : ''));
}

/**
 * Bangun workbook Template Resmi Survei (Sheet 1: "Import Survei" + Sheet 2: "Panduan_&_Referensi").
 */
export async function buildSurveyTemplateWorkbook() {
    const XLSX = await loadXlsx();

    const sampleA = rowFromMap(SURVEY_TEMPLATE_COLUMNS, {
        'Tanggal Survei': '2026-03-10',
        'Nama Responden': 'Budi Santoso, S.T.',
        Instansi: 'PT Kereta Api Indonesia (Persero)',
        Proyek: 'Sistem Persinyalan Elektrik Lintas Manggarai - Bekasi',
        Kategori: 'A',
        'Kode Proyek': 'CTR-LRS-2026-001',
        Bagian: 'Divisi Sintelis',
        Jabatan: 'Manajer Operasi',
        'Personel Pendamping': 'Ir. Dwi Suryanto, S.T.',
        'Kpt A1': 5, 'Kps A1': 5,
        'Kpt A2': 5, 'Kps A2': 4,
        'Kpt A3': 4, 'Kps A3': 4,
        'Kpt A4': 5, 'Kps A4': 5,
        'Kpt A5': 4, 'Kps A5': 4,
        'Alasan Skor < 4': '',
        'Saran / Masukan': 'Respon tim layanan teknis sangat cepat dan komunikatif.',
    });

    const sampleB = rowFromMap(SURVEY_TEMPLATE_COLUMNS, {
        'Tanggal Survei': '2026-03-12',
        'Nama Responden': 'Siti Rahmawati, M.T.',
        Instansi: 'PT MRT Jakarta (Perseroda)',
        Proyek: 'Pemasangan Platform Screen Door (PSD) Stasiun MRT Fase 2',
        Kategori: 'B',
        'Kode Proyek': 'CTR-LRS-2025-032',
        Bagian: 'Divisi Sistem Stasiun',
        Jabatan: 'Project Coordinator',
        'Personel Pendamping': 'Reza Firmansyah, S.T.',
        'Kpt B1': 5, 'Kps B1': 3,
        'Kpt B2': 5, 'Kps B2': 4,
        'Kpt B3': 5, 'Kps B3': 5,
        'Kpt B4': 4, 'Kps B4': 4,
        'Kpt B5': 4, 'Kps B5': 4,
        'Kpt B6': 5, 'Kps B6': 4,
        'Kpt B7': 5, 'Kps B7': 4,
        'Kpt B8': 5, 'Kps B8': 5,
        'Kpt B9': 5, 'Kps B9': 5,
        'Kpt B10': 5, 'Kps B10': 5,
        'Kpt B11': 4, 'Kps B11': 4,
        'Alasan Skor < 4': 'B1: Pengiriman sensor pintu sempat tertunda 1 minggu dari jadwal awal.',
        'Saran / Masukan': 'Kepatuhan K3L dan penggunaan APD di lapangan sangat baik.',
    });

    const sampleC = rowFromMap(SURVEY_TEMPLATE_COLUMNS, {
        'Tanggal Survei': '2026-03-15',
        'Nama Responden': 'Agus Setiawan',
        Instansi: 'Ditjen Perkeretaapian Kemenhub',
        Proyek: 'Survei Umum (Non-Kontrak)',
        Kategori: 'C',
        'Kode Proyek': 'GENERAL',
        Bagian: 'Unit Pemeliharaan Fasilitas',
        Jabatan: 'Kepala Seksi Perawatan',
        'Personel Pendamping': 'Tim Layanan LRS',
        'Kpt C1': 5, 'Kps C1': 5,
        'Kpt C2': 4, 'Kps C2': 4,
        'Kpt C3': 5, 'Kps C3': 4,
        'Kpt C4': 5, 'Kps C4': 5,
        'Kpt C5': 4, 'Kps C5': 4,
        'Alasan Skor < 4': '',
        'Saran / Masukan': 'Ketersediaan suku cadang dan dukungan purna jual sangat memuaskan.',
    });

    const dataAoa = [SURVEY_TEMPLATE_COLUMNS, sampleA, sampleB, sampleC];

    const guideAoa = [
        ['PANDUAN PENGISIAN TEMPLATE IMPORT SURVEI — KAWAN LRS'],
        ['PT Len Railway Systems (FRM-QOP-06-02)'],
        [],
        ['Aturan Umum', 'Keterangan'],
        ['Sheet Data Utama (Sheet 1)', 'Isi data pada sheet "Import Survei" dengan header di Baris 1.'],
        ['Kolom Inti & Skor', '"Tanggal Survei", "Nama Responden", "Instansi", "Proyek", serta pasangan skor "Kpt" & "Kps" (1–5) sesuai indikator kategori.'],
        ['Kategori (Opsional)', 'Boleh dikosongkan — sistem deteksi otomatis dari kolom skor Kpt/Kps yang terisi (A1–A5, B1–B11, C1–C5). Baris multi-kategori dipecah otomatis.'],
        ['Format Tanggal Survei', 'Mendukung Excel serial date, JS Date, ISO YYYY-MM-DD, DD/MM/YYYY, M/D/YYYY, atau tahun saja (mis. 2025).'],
        ['Kolom OPSIONAL (boleh kosong)', '"Kategori", "Kode Proyek", "Bagian", "Jabatan", "Personel Pendamping", "Alasan Skor < 4", "Saran / Masukan".'],
        ['Alasan Skor < 4', 'Opsional; bila diisi untuk skor Kps < 4 disarankan format "B1: alasan; B5: alasan".'],
        [],
        ['Kode Indikator', 'Deskripsi Indikator'],
        ...Object.entries(INDICATOR_TITLES).map(([code, title]) => [code, title]),
    ];

    const wb = XLSX.utils.book_new();
    const wsData = XLSX.utils.aoa_to_sheet(dataAoa);
    wsData['!cols'] = computeAutoCols(dataAoa);
    XLSX.utils.book_append_sheet(wb, wsData, SURVEY_SHEET_NAMES.TEMPLATE);

    const wsGuide = XLSX.utils.aoa_to_sheet(guideAoa);
    wsGuide['!cols'] = [{ wch: 30 }, { wch: 80 }];
    XLSX.utils.book_append_sheet(wb, wsGuide, 'Panduan_&_Referensi');

    return { XLSX, wb };
}

/**
 * Bangun workbook Template Resmi Keluhan (Sheet 1: "Import Keluhan" + Sheet 2: "Panduan_&_Referensi").
 */
export async function buildComplaintTemplateWorkbook() {
    const XLSX = await loadXlsx();

    const sample1 = rowFromMap(COMPLAINT_TEMPLATE_COLUMNS, {
        'Tanggal Keluhan': '2026-03-08',
        'Kode Proyek': 'CTR-LRS-2026-001',
        'Nama Proyek': 'Sistem Persinyalan Elektrik Lintas Manggarai - Bekasi',
        'Jenis Keluhan': 'Teknis',
        'Uraian Keluhan': 'Indikasi lampu sinyal keluar jalur 3 sempat berkedip tidak stabil saat hujan lebat.',
        'Status Keluhan': 'Open',
        Urgensi: 'Tinggi',
        PIC: 'Ir. Dwi Suryanto, S.T.',
        'Pimpinan Proyek': 'Ir. Dwi Suryanto, S.T.',
        'Site Manager': 'Budi Santoso, Dipl.Eng.',
        'Admin Proyek': 'Rina Kartika, S.E.',
        'Analisa Penyebab (RCA)': 'Konektor kabel junction box mengalami kelembapan.',
        'Tindakan Koreksi': 'Penggantian seal karet tahan air dan pengecekan isolasi kabel.',
        'Tindakan Pencegahan (CAPA)': 'Jadwal inspeksi kekedapan junction box menjelang musim hujan.',
    });

    const sample2 = rowFromMap(COMPLAINT_TEMPLATE_COLUMNS, {
        'Tanggal Keluhan': '2026-03-11',
        'Kode Proyek': 'CTR-LRS-2026-014',
        'Nama Proyek': 'Upgrade Jaringan Telekomunikasi Operasi KRL Jabodetabek',
        'Jenis Keluhan': 'Non Teknis',
        'Uraian Keluhan': 'Revisi dokumen berita acara uji terima redundansi fiber belum diterima tim pengawas.',
        'Status Keluhan': 'In Progress',
        Urgensi: 'Sedang',
        PIC: 'Reza Firmansyah, S.T.',
        'Pimpinan Proyek': 'Reza Firmansyah, S.T.',
        'Site Manager': 'Annisa Rahmadani, M.T.',
        'Admin Proyek': 'Dedi Kurniawan',
        'Analisa Penyebab (RCA)': 'Menunggu penandatanganan lembar verifikasi dari pengawas lapangan.',
        'Tindakan Koreksi': 'Koordinasi percepatan tanda tangan dan distribusi salinan digital.',
        'Tindakan Pencegahan (CAPA)': 'Standarisasi checklist serah terima dokumen H+2 setelah pengujian.',
    });

    const sample3 = rowFromMap(COMPLAINT_TEMPLATE_COLUMNS, {
        'Tanggal Keluhan': '2026-02-20',
        'Kode Proyek': 'CTR-LRS-2025-078',
        'Nama Proyek': 'Pemeliharaan Berkala Interlocking & Gardu Traksi Lintas Jawa',
        'Jenis Keluhan': 'Teknis',
        'Uraian Keluhan': 'Pelindung kabel sementara di koridor ruang relay perlu dirapikan demi keselamatan kerja.',
        'Status Keluhan': 'Resolved',
        Urgensi: 'Rendah',
        PIC: 'Fajar Nugraha, S.T.',
        'Pimpinan Proyek': 'Fajar Nugraha, S.T.',
        'Site Manager': 'Budi Santoso, Dipl.Eng.',
        'Admin Proyek': '',
        'Analisa Penyebab (RCA)': 'Kabel pengujian belum dipasang pelindung kabel lantai pasca uji fungsi.',
        'Tindakan Koreksi': 'Pemasangan cable protector standar K3L pada seluruh koridor akses.',
        'Tindakan Pencegahan (CAPA)': 'Audit housekeeping K3L wajib sebelum tim meninggalkan lokasi kerja.',
    });

    const dataAoa = [COMPLAINT_TEMPLATE_COLUMNS, sample1, sample2, sample3];

    const guideAoa = [
        ['PANDUAN PENGISIAN TEMPLATE IMPORT KELUHAN — KAWAN LRS'],
        ['PT Len Railway Systems'],
        [],
        ['Kolom', 'Aturan Pengisian'],
        ['Sheet Data Utama (Sheet 1)', 'Isi data pada sheet "Import Keluhan" dengan header di Baris 1.'],
        ['Kolom WAJIB (5 Kolom)', '"Tanggal Keluhan", "Nama Proyek", "Jenis Keluhan", "Uraian Keluhan", dan "Status Keluhan".'],
        ['Tanggal Keluhan', 'Mendukung Excel serial date, JS Date, atau YYYY-MM-DD (mis. 2026-03-08).'],
        ['Jenis Keluhan', 'Isi "Teknis" atau "Non Teknis".'],
        ['Status Keluhan', 'Isi "Open", "In Progress", atau "Resolved" ("CLOSE"/"Closed" otomatis dikonversi ke "Resolved").'],
        ['Kolom OPSIONAL (boleh kosong)', '"Kode Proyek", "Urgensi" (default "Sedang"), "PIC", "Pimpinan Proyek", "Site Manager", "Admin Proyek", "Analisa Penyebab (RCA)", "Tindakan Koreksi", "Tindakan Pencegahan (CAPA)".'],
    ];

    const wb = XLSX.utils.book_new();
    const wsData = XLSX.utils.aoa_to_sheet(dataAoa);
    wsData['!cols'] = computeAutoCols(dataAoa);
    XLSX.utils.book_append_sheet(wb, wsData, COMPLAINT_SHEET_NAMES.TEMPLATE);

    const wsGuide = XLSX.utils.aoa_to_sheet(guideAoa);
    wsGuide['!cols'] = [{ wch: 30 }, { wch: 80 }];
    XLSX.utils.book_append_sheet(wb, wsGuide, 'Panduan_&_Referensi');

    return { XLSX, wb };
}

export async function downloadSurveyTemplate() {
    const { XLSX, wb } = await buildSurveyTemplateWorkbook();
    XLSX.writeFile(wb, IMPORT_UI_TEXT.tabs.survey.templateFilename);
}

export async function downloadComplaintTemplate() {
    const { XLSX, wb } = await buildComplaintTemplateWorkbook();
    XLSX.writeFile(wb, IMPORT_UI_TEXT.tabs.complaint.templateFilename);
}
