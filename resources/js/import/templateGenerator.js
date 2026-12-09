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
 * Bangun workbook Template Resmi Survei (sheet: Data_Survei + Panduan_&_Referensi).
 */
export async function buildSurveyTemplateWorkbook() {
    const XLSX = await loadXlsx();

    const sampleA = rowFromMap(SURVEY_TEMPLATE_COLUMNS, {
        Tanggal_Survei: '2026-03-10',
        Waktu_WIB: '09:30',
        Kode_QR: 'QR-2026-001',
        Kode_Proyek: 'CTR-LRS-2026-001',
        Nama_Proyek: 'Sistem Persinyalan Elektrik Lintas Manggarai - Bekasi',
        Nama_Responden: 'Budi Santoso, S.T.',
        Instansi: 'PT Kereta Api Indonesia (Persero)',
        Bagian: 'Divisi Sintelis',
        Jabatan: 'Manajer Operasi',
        Kategori_Survei: 'A',
        Kpt_A1: 5, Kpt_A2: 5, Kpt_A3: 4, Kpt_A4: 5, Kpt_A5: 4,
        Kps_A1: 5, Kps_A2: 4, Kps_A3: 4, Kps_A4: 5, Kps_A5: 4,
        Alasan_Skor_Rendah: '',
        Saran_Masukan: 'Respon tim layanan teknis sangat cepat dan komunikatif.',
    });

    const sampleB = rowFromMap(SURVEY_TEMPLATE_COLUMNS, {
        Tanggal_Survei: '2026-03-12',
        Waktu_WIB: '14:15',
        Kode_QR: 'QR-2026-002',
        Kode_Proyek: 'CTR-LRS-2025-032',
        Nama_Proyek: 'Pemasangan Platform Screen Door (PSD) Stasiun MRT Fase 2',
        Nama_Responden: 'Siti Rahmawati, M.T.',
        Instansi: 'PT MRT Jakarta (Perseroda)',
        Bagian: 'Divisi Sistem Stasiun',
        Jabatan: 'Project Coordinator',
        Kategori_Survei: 'B',
        Kpt_B1: 5, Kpt_B2: 5, Kpt_B3: 5, Kpt_B4: 4, Kpt_B5: 4, Kpt_B6: 5, Kpt_B7: 5, Kpt_B8: 5, Kpt_B9: 5, Kpt_B10: 5, Kpt_B11: 4,
        Kps_B1: 3, Kps_B2: 4, Kps_B3: 5, Kps_B4: 4, Kps_B5: 4, Kps_B6: 4, Kps_B7: 4, Kps_B8: 5, Kps_B9: 5, Kps_B10: 5, Kps_B11: 4,
        Alasan_Skor_Rendah: 'B1: Pengiriman sensor pintu sempat tertunda 1 minggu dari jadwal awal.',
        Saran_Masukan: 'Kepatuhan K3L dan penggunaan APD di lapangan sangat baik.',
    });

    const sampleC = rowFromMap(SURVEY_TEMPLATE_COLUMNS, {
        Tanggal_Survei: '2026-03-15',
        Waktu_WIB: '11:00',
        Kode_QR: 'QR-GENERAL',
        Kode_Proyek: 'GENERAL',
        Nama_Proyek: 'Survei Umum (Non-Kontrak)',
        Nama_Responden: 'Agus Setiawan',
        Instansi: 'Ditjen Perkeretaapian Kemenhub',
        Bagian: 'Unit Pemeliharaan Fasilitas',
        Jabatan: 'Kepala Seksi Perawatan',
        Kategori_Survei: 'C',
        Kpt_C1: 5, Kpt_C2: 4, Kpt_C3: 5, Kpt_C4: 5, Kpt_C5: 4,
        Kps_C1: 5, Kps_C2: 4, Kps_C3: 4, Kps_C4: 5, Kps_C5: 4,
        Alasan_Skor_Rendah: '',
        Saran_Masukan: 'Ketersediaan suku cadang dan dukungan purna jual sangat memuaskan.',
    });

    const dataAoa = [SURVEY_TEMPLATE_COLUMNS, sampleA, sampleB, sampleC];

    const guideAoa = [
        ['PANDUAN PENGISIAN TEMPLATE IMPORT SURVEI — KAWAN LRS'],
        ['PT Len Railway Systems (FRM-QOP-06-02)'],
        [],
        ['Aturan Umum', 'Keterangan'],
        ['Sheet Data Utama', 'Isi data pada sheet "Data_Survei". Jangan ubah urutan atau nama header pada baris 1.'],
        ['Format Tanggal_Survei', 'Gunakan YYYY-MM-DD (mis. 2026-03-10) atau DD/MM/YYYY.'],
        ['Format Waktu_WIB', 'Opsional, format HH:mm (mis. 09:30). Default 09:00 WIB.'],
        ['Kategori_Survei', 'Isi A (Layanan & Dukungan), B (Pelaksanaan Proyek), atau C (Masa Pemeliharaan).'],
        ['Skala Nilai Kpt / Kps', 'Bilangan bulat 1 s/d 5. Kosongkan kolom indikator di luar kategori yang diisi.'],
        ['Alasan_Skor_Rendah', 'Disarankan diisi bila ada Kps < 4 dengan format "B1: alasan; B5: alasan".'],
        [],
        ['Kode Indikator', 'Deskripsi Indikator'],
        ...Object.entries(INDICATOR_TITLES).map(([code, title]) => [code, title]),
    ];

    const wb = XLSX.utils.book_new();
    const wsData = XLSX.utils.aoa_to_sheet(dataAoa);
    wsData['!cols'] = computeAutoCols(dataAoa);
    XLSX.utils.book_append_sheet(wb, wsData, SURVEY_SHEET_NAMES.TEMPLATE);

    const wsGuide = XLSX.utils.aoa_to_sheet(guideAoa);
    wsGuide['!cols'] = [{ wch: 28 }, { wch: 76 }];
    XLSX.utils.book_append_sheet(wb, wsGuide, 'Panduan_&_Referensi');

    return { XLSX, wb };
}

/**
 * Bangun workbook Template Resmi Keluhan (sheet: Data_Keluhan + Panduan_&_Referensi).
 */
export async function buildComplaintTemplateWorkbook() {
    const XLSX = await loadXlsx();

    const sample1 = rowFromMap(COMPLAINT_TEMPLATE_COLUMNS, {
        Tanggal_Keluhan: '2026-03-08',
        Waktu_WIB: '10:15',
        Kode_QR: 'QR-2026-001',
        Kode_Proyek: 'CTR-LRS-2026-001',
        Nama_Proyek: 'Sistem Persinyalan Elektrik Lintas Manggarai - Bekasi',
        Nama_Pelapor: 'Hendra Wijaya, S.T.',
        Instansi_Pelapor: 'PT Kereta Api Indonesia (Persero)',
        Kontak_Pelapor: 'hendra.wijaya@kai.id',
        Jenis_Keluhan: 'Teknis',
        Uraian_Keluhan: 'Indikasi lampu sinyal keluar jalur 3 sempat berkedip tidak stabil saat hujan lebat.',
        Pimpinan_Proyek: 'Ir. Dwi Suryanto, S.T.',
        Site_Manager: 'Budi Santoso, Dipl.Eng.',
        Analisa_Penyebab: 'Konektor kabel junction box mengalami kelembapan.',
        Tindakan_Koreksi: 'Penggantian seal karet tahan air dan pengecekan isolasi kabel.',
        Tindakan_Pencegahan: 'Jadwal inspeksi kekedapan junction box menjelang musim hujan.',
        PIC: 'Ir. Dwi Suryanto, S.T.',
        Status_Keluhan: 'OPEN',
    });

    const sample2 = rowFromMap(COMPLAINT_TEMPLATE_COLUMNS, {
        Tanggal_Keluhan: '2026-03-11',
        Waktu_WIB: '13:40',
        Kode_QR: 'QR-2026-002',
        Kode_Proyek: 'CTR-LRS-2026-014',
        Nama_Proyek: 'Upgrade Jaringan Telekomunikasi Operasi KRL Jabodetabek',
        Nama_Pelapor: 'Dian Pertiwi, S.T.',
        Instansi_Pelapor: 'PT KAI Commuter',
        Kontak_Pelapor: 'dian.pertiwi@krl.co.id',
        Jenis_Keluhan: 'Non Teknis',
        Uraian_Keluhan: 'Revisi dokumen berita acara uji terima redundansi fiber belum diterima tim pengawas.',
        Pimpinan_Proyek: 'Reza Firmansyah, S.T.',
        Site_Manager: 'Annisa Rahmadani, M.T.',
        Analisa_Penyebab: 'Menunggu penandatanganan lembar verifikasi dari pengawas lapangan.',
        Tindakan_Koreksi: 'Koordinasi percepatan tanda tangan dan distribusi salinan digital.',
        Tindakan_Pencegahan: 'Standarisasi checklist serah terima dokumen H+2 setelah pengujian.',
        PIC: 'Reza Firmansyah, S.T.',
        Status_Keluhan: 'IN PROGRESS',
    });

    const sample3 = rowFromMap(COMPLAINT_TEMPLATE_COLUMNS, {
        Tanggal_Keluhan: '2026-02-20',
        Waktu_WIB: '08:50',
        Kode_QR: 'QR-2025-078',
        Kode_Proyek: 'CTR-LRS-2025-078',
        Nama_Proyek: 'Pemeliharaan Berkala Interlocking & Gardu Traksi Lintas Jawa',
        Nama_Pelapor: 'Drs. Bambang Priyono',
        Instansi_Pelapor: 'Ditjen Perkeretaapian Kemenhub',
        Kontak_Pelapor: 'bambang.priyono@dephub.go.id',
        Jenis_Keluhan: 'Teknis',
        Uraian_Keluhan: 'Pelindung kabel sementara di koridor ruang relay perlu dirapikan demi keselamatan kerja.',
        Pimpinan_Proyek: 'Fajar Nugraha, S.T.',
        Site_Manager: 'Budi Santoso, Dipl.Eng.',
        Analisa_Penyebab: 'Kabel pengujian belum dipasang pelindung kabel lantai pasca uji fungsi.',
        Tindakan_Koreksi: 'Pemasangan cable protector standar K3L pada seluruh koridor akses.',
        Tindakan_Pencegahan: 'Audit housekeeping K3L wajib sebelum tim meninggalkan lokasi kerja.',
        PIC: 'Fajar Nugraha, S.T.',
        Status_Keluhan: 'CLOSE',
    });

    const dataAoa = [COMPLAINT_TEMPLATE_COLUMNS, sample1, sample2, sample3];

    const guideAoa = [
        ['PANDUAN PENGISIAN TEMPLATE IMPORT KELUHAN — KAWAN LRS'],
        ['PT Len Railway Systems'],
        [],
        ['Kolom', 'Aturan Pengisian'],
        ['Sheet Data Utama', 'Isi data pada sheet "Data_Keluhan". Jangan ubah urutan atau nama header pada baris 1.'],
        ['Nama_Proyek & Uraian_Keluhan', 'WAJIB diisi. Baris tanpa keduanya akan ditandai error saat pratinjau.'],
        ['Tanggal_Keluhan', 'Format YYYY-MM-DD (mis. 2026-03-08) atau DD/MM/YYYY.'],
        ['Jenis_Keluhan', 'Isi "Teknis" atau "Non Teknis".'],
        ['Status_Keluhan', 'Isi "OPEN", "IN PROGRESS", atau "CLOSE".'],
    ];

    const wb = XLSX.utils.book_new();
    const wsData = XLSX.utils.aoa_to_sheet(dataAoa);
    wsData['!cols'] = computeAutoCols(dataAoa);
    XLSX.utils.book_append_sheet(wb, wsData, COMPLAINT_SHEET_NAMES.TEMPLATE);

    const wsGuide = XLSX.utils.aoa_to_sheet(guideAoa);
    wsGuide['!cols'] = [{ wch: 30 }, { wch: 76 }];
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
