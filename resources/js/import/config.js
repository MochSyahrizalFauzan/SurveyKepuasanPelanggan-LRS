/**
 * KAWAN LRS — Konfigurasi Terpusat Import Excel (Survei & Keluhan)
 * SATU sumber kebenaran untuk nama kolom baku, alias kolom mentah,
 * pemetaan indikator historis (D1-D4 -> B8-B11, C1-C6 -> C1-C5), dan teks UI.
 */

export const STORAGE_KEYS = {
    SURVEYS: 'lrs_survey_data',
    COMPLAINTS: 'lrs_complaint_data',
    PROJECTS: 'lrs_projects_data',
    IMPORT_BATCHES: 'lrs_import_batches',
};

export const IMPORT_CATEGORIES = {
    A: {
        code: 'A',
        name: 'Layanan & Dukungan',
        indicators: ['A1', 'A2', 'A3', 'A4', 'A5'],
    },
    B: {
        code: 'B',
        name: 'Pelaksanaan Proyek',
        indicators: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'B11'],
    },
    C: {
        code: 'C',
        name: 'Masa Pemeliharaan',
        indicators: ['C1', 'C2', 'C3', 'C4', 'C5'],
    },
};

export const INDICATOR_TITLES = {
    A1: 'Keramahan personal PT Len Railway Systems',
    A2: 'Kemampuan komunikasi personal PT Len Railway Systems',
    A3: 'Pemahaman kebutuhan pelanggan',
    A4: 'Kualitas dan relevansi solusi/saran yang ditawarkan',
    A5: 'Kejelasan penjelasan teknis',
    B1: 'Ketepatan waktu pelaksanaan proyek',
    B2: 'Kerjasama dan koordinasi tim proyek',
    B3: 'Kompetensi teknis tim proyek',
    B4: 'Kerapihan pekerjaan tim proyek',
    B5: 'Tingkat kesalahan/pengulangan pekerjaan',
    B6: 'Kecepatan dalam menangani kendala di lapangan',
    B7: 'Komunikasi dan pelaporan progres',
    B8: 'Budaya K3L PT Len Railway Systems',
    B9: 'Kelengkapan dan kepatuhan penggunaan APD',
    B10: 'Sosialisasi aturan K3L di lokasi kerja',
    B11: 'Kompetensi K3L personil PT Len Railway Systems',
    C1: 'Fungsi produk sesuai harapan',
    C2: 'Kemudahan dalam pengoperasian produk',
    C3: 'Kemudahan proses pemeliharaan',
    C4: 'Respon dan kecepatan layanan after sales',
    C5: 'Ketahanan/durabilitas produk',
};

export const ALL_INDICATOR_CODES = [
    ...IMPORT_CATEGORIES.A.indicators,
    ...IMPORT_CATEGORIES.B.indicators,
    ...IMPORT_CATEGORIES.C.indicators,
];

/**
 * 53 Kolom Baku Template Resmi Survei (sheet: "Import Survei", header di Baris 1)
 * - 5 Kolom Wajib: Tanggal Survei, Nama Responden, Instansi, Proyek, Kategori (+ pasangan Kpt/Kps sesuai kategori)
 * - 6 Kolom Opsional: Kode Proyek, Bagian, Jabatan, Personel Pendamping, Alasan Skor < 4, Saran / Masukan
 */
export const SURVEY_TEMPLATE_COLUMNS = [
    // 5 Kolom Inti Wajib
    'Tanggal Survei',
    'Nama Responden',
    'Instansi',
    'Proyek',
    'Kategori',
    // Kolom Metadata Opsional
    'Kode Proyek',
    'Bagian',
    'Jabatan',
    'Personel Pendamping',
    // Pasangan Skor Kepentingan (Kpt) & Kepuasan (Kps) 1-5 sesuai Kategori (A1-A5, B1-B11, C1-C5)
    ...ALL_INDICATOR_CODES.flatMap((code) => [`Kpt ${code}`, `Kps ${code}`]),
    // Catatan Opsional
    'Alasan Skor < 4',
    'Saran / Masukan',
];

/**
 * 14 Kolom Baku Template Resmi Keluhan (sheet: "Import Keluhan", header di Baris 1)
 * - 5 Kolom Wajib: Tanggal Keluhan, Nama Proyek, Jenis Keluhan, Uraian Keluhan, Status Keluhan
 * - 9 Kolom Opsional: Kode Proyek, Urgensi, PIC, Pimpinan Proyek, Site Manager, Admin Proyek,
 *   Analisa Penyebab (RCA), Tindakan Koreksi, Tindakan Pencegahan (CAPA)
 */
export const COMPLAINT_TEMPLATE_COLUMNS = [
    'Tanggal Keluhan',
    'Kode Proyek',
    'Nama Proyek',
    'Jenis Keluhan',
    'Uraian Keluhan',
    'Status Keluhan',
    'Urgensi',
    'PIC',
    'Pimpinan Proyek',
    'Site Manager',
    'Admin Proyek',
    'Analisa Penyebab (RCA)',
    'Tindakan Koreksi',
    'Tindakan Pencegahan (CAPA)',
];

/**
 * Pemetaan Indikator Historis File Rekap Lama LRS -> Indikator Sistem KAWAN LRS
 * - D1..D4 (K3L) digabung menjadi B8..B11
 * - C1..C6 dipetakan ke C1..C5 (C5 & C6 digabung ke C5)
 */
export const LEGACY_INDICATOR_MAP = {
    D1: 'B8',
    D2: 'B9',
    D3: 'B10',
    D4: 'B11',
    C1: 'C1',
    C2: 'C2',
    C3: 'C3',
    C4: 'C4',
    C5: 'C5',
    C6: 'C5',
};

/**
 * Nama sheet olahan yang otomatis diabaikan saat membaca file multi-sheet lama LRS
 */
export const LEGACY_IGNORED_SHEETS = [
    'resume',
    'resume2024',
    'copy of resume',
    'analisa',
    'analisa kategori',
    'jumlahresponden',
    'fu responden',
    'kalkulator bulanan',
    'kotretan',
    'ringkasan_validasi',
    'panduan_&_referensi',
    'monitoring proyek',
    'keluhan',
];

export const LEGACY_CANCEL_SHEETS = ['ap (cancel)'];

export const SURVEY_SHEET_NAMES = {
    TEMPLATE: 'Import Survei',
    LEGACY_TEMPLATE: 'Data_Survei',
    EXPORT: 'Data Survei',
    LEGACY_ALL: 'All',
    MONITORING: 'Monitoring Proyek',
};

export const COMPLAINT_SHEET_NAMES = {
    TEMPLATE: 'Import Keluhan',
    LEGACY_TEMPLATE: 'Data_Keluhan',
    EXPORT: 'Data Keluhan',
    LEGACY: 'Keluhan',
};

/**
 * Alias kolom untuk pencocokan header secara fleksibel (case-insensitive, trim, underscore/spasi)
 */
export const SURVEY_HEADER_ALIASES = {
    tanggal: ['tanggal_survei', 'tanggal', 'tgl', 'timestamp', 'waktu_submit', 'submitted_at', 'date'],
    waktu: ['waktu_wib', 'waktu', 'jam', 'time'],
    tahun: ['tahun', 'year'],
    kode_qr: ['kode_qr', 'qr_code', 'qr'],
    kode_proyek: ['kode_proyek', 'project_code', 'no_kontrak'],
    nama_proyek: ['proyek', 'nama_proyek', 'project_name', 'project'],
    nama_responden: ['nama_responden', 'nama', 'client_name', 'responden'],
    instansi: ['instansi', 'perusahaan', 'company', 'klien', 'client_company'],
    bagian: ['bagian', 'divisi', 'unit', 'departemen', 'department'],
    jabatan: ['jabatan', 'posisi', 'role', 'position'],
    personel_pendamping: ['personel_pendamping', 'pendamping', 'accompanying_personnel', 'pic_pendamping', 'personel'],
    kategori: ['kategori', 'kategori_survei', 'category', 'category_id', 'fasa'],
    alasan_rendah: ['alasan_skor_4', 'alasan_skor_rendah', 'alasan', 'low_score_reason'],
    saran: ['saran_masukan', 'saran', 'masukan', 'komentar', 'general_notes', 'catatan'],
};

export const COMPLAINT_HEADER_ALIASES = {
    tanggal: ['tanggal_keluhan', 'tanggal', 'tgl', 'created_at', 'timestamp', 'date'],
    waktu: ['waktu_wib', 'waktu', 'jam', 'time'],
    tahun: ['tahun', 'year'],
    kode_qr: ['kode_qr', 'qr_code', 'qr'],
    kode_proyek: ['kode_proyek', 'project_code', 'no_kontrak'],
    nama_proyek: ['nama_proyek', 'proyek', 'project_name', 'project'],
    nama_pelapor: ['nama_pelapor', 'pelapor', 'reporter_name', 'nama'],
    instansi_pelapor: ['instansi_pelapor', 'instansi', 'perusahaan', 'reporter_company'],
    kontak_pelapor: ['kontak_pelapor', 'kontak', 'email', 'no_hp', 'reporter_contact'],
    jenis_keluhan: ['jenis_keluhan', 'kategori_keluhan', 'kategori', 'category'],
    uraian_keluhan: ['uraian_keluhan', 'keluhan', 'deskripsi', 'description', 'masalah'],
    urgensi: ['urgensi', 'urgency', 'prioritas', 'priority'],
    pimpinan_proyek: ['pimpinan_proyek', 'pm', 'project_manager'],
    site_manager: ['site_manager', 'sm'],
    admin_proyek: ['admin_proyek'],
    analisa_penyebab: ['analisa_penyebab_rca', 'analisa_penyebab', 'akar_masalah', 'rca', 'root_cause'],
    tindakan_koreksi: ['tindakan_koreksi', 'action_taken', 'solusi', 'koreksi'],
    tindakan_pencegahan: ['tindakan_pencegahan_capa', 'tindakan_pencegahan', 'capa', 'preventive_action', 'pencegahan'],
    pic: ['pic', 'penanggung_jawab', 'pic_name', 'pic_penanganan'],
    status: ['status_keluhan', 'status'],
};

export const COMPLAINT_STATUS_MAP = {
    open: { internal: 'Open', excel: 'OPEN', label: 'Baru Masuk' },
    baru: { internal: 'Open', excel: 'OPEN', label: 'Baru Masuk' },
    'baru masuk': { internal: 'Open', excel: 'OPEN', label: 'Baru Masuk' },
    'in progress': { internal: 'In Progress', excel: 'IN PROGRESS', label: 'Diproses' },
    'on progress': { internal: 'In Progress', excel: 'IN PROGRESS', label: 'Diproses' },
    progress: { internal: 'In Progress', excel: 'IN PROGRESS', label: 'Diproses' },
    diproses: { internal: 'In Progress', excel: 'IN PROGRESS', label: 'Diproses' },
    proses: { internal: 'In Progress', excel: 'IN PROGRESS', label: 'Diproses' },
    close: { internal: 'Resolved', excel: 'CLOSE', label: 'Selesai' },
    closed: { internal: 'Resolved', excel: 'CLOSE', label: 'Selesai' },
    resolved: { internal: 'Resolved', excel: 'CLOSE', label: 'Selesai' },
    selesai: { internal: 'Resolved', excel: 'CLOSE', label: 'Selesai' },
    done: { internal: 'Resolved', excel: 'CLOSE', label: 'Selesai' },
};

export const FALLBACK_TEXT = {
    ANONYMOUS_RESPONDENT: 'NN (Anonim)',
    HISTORICAL_LOW_SCORE_REASON: '(Data impor historis — tanpa keterangan tertulis)',
    ANONYMOUS_REPORTER: 'Pelapor Historis (Import Excel)',
    GENERAL_PROJECT_NAME: 'Survei Umum (Non-Kontrak)',
    GENERAL_PROJECT_CODE: 'GENERAL',
    DEFAULT_PERSONNEL: 'Tim Layanan LRS',
};

export const IMPORT_UI_TEXT = {
    modalTitle: 'Import Data Excel',
    modalSubtitle: 'Unggah file .xlsx, .xls, atau .csv secara terpisah untuk Survei Kepuasan dan Keluhan Pelanggan.',
    tabs: {
        survey: {
            label: 'Import Survei',
            templateBtn: 'Download Template Survei (.xlsx)',
            templateFilename: 'Template_Import_Survei_KAWAN_LRS.xlsx',
            dropzoneTitle: 'Tarik & lepas file Excel Survei di sini',
            dropzoneHint: 'Mendukung Template Resmi (sheet "Import Survei"), File Rekap Multi-Sheet LRS (All + tab proyek), & File Export Sistem (.xlsx/.xls/.csv)',
            appendLabel: 'Tambahkan ke Data Survei Eksisting (Default)',
            replaceLabel: 'Ganti Data Survei Sementara (Simulasi Uji)',
            commitBtn: 'Impor Data Survei',
            batchPrefix: 'IMP-SRV',
        },
        complaint: {
            label: 'Import Keluhan',
            templateBtn: 'Download Template Keluhan (.xlsx)',
            templateFilename: 'Template_Import_Keluhan_KAWAN_LRS.xlsx',
            dropzoneTitle: 'Tarik & lepas file Excel Keluhan di sini',
            dropzoneHint: 'Mendukung Template Resmi (sheet "Import Keluhan"), File Rekap Multi-Sheet LRS (sheet Keluhan), & File Export Sistem (.xlsx/.xls/.csv)',
            appendLabel: 'Tambahkan ke Data Keluhan Eksisting (Default)',
            replaceLabel: 'Ganti Data Keluhan Sementara (Simulasi Uji)',
            commitBtn: 'Impor Data Keluhan',
            batchPrefix: 'IMP-KLH',
        },
    },
    formats: {
        template: 'Template Resmi KAWAN LRS',
        legacy_lrs: 'File Rekap Multi-Sheet Lama LRS',
        system_export: 'File Export Gabungan Sistem (Round-Trip)',
        generic: 'Spreadsheet / CSV Umum',
    },
};

export function normalizeHeaderKey(raw) {
    return String(raw || '')
        .trim()
        .toLowerCase()
        .replace(/[\r\n]+/g, ' ')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
}
