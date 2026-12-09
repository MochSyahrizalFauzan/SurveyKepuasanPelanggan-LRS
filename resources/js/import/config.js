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
 * 54 Kolom Baku Template Resmi Survei (sheet: Data_Survei)
 */
export const SURVEY_TEMPLATE_COLUMNS = [
    // Metadata (10)
    'Tanggal_Survei',
    'Waktu_WIB',
    'Kode_QR',
    'Kode_Proyek',
    'Nama_Proyek',
    'Nama_Responden',
    'Instansi',
    'Bagian',
    'Jabatan',
    'Kategori_Survei',
    // Kepentingan (21)
    ...ALL_INDICATOR_CODES.map((code) => `Kpt_${code}`),
    // Kepuasan (21)
    ...ALL_INDICATOR_CODES.map((code) => `Kps_${code}`),
    // Catatan (2)
    'Alasan_Skor_Rendah',
    'Saran_Masukan',
];

/**
 * 17 Kolom Baku Template Resmi Keluhan (sheet: Data_Keluhan)
 */
export const COMPLAINT_TEMPLATE_COLUMNS = [
    'Tanggal_Keluhan',
    'Waktu_WIB',
    'Kode_QR',
    'Kode_Proyek',
    'Nama_Proyek',
    'Nama_Pelapor',
    'Instansi_Pelapor',
    'Kontak_Pelapor',
    'Jenis_Keluhan',
    'Uraian_Keluhan',
    'Pimpinan_Proyek',
    'Site_Manager',
    'Analisa_Penyebab',
    'Tindakan_Koreksi',
    'Tindakan_Pencegahan',
    'PIC',
    'Status_Keluhan',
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
    TEMPLATE: 'Data_Survei',
    EXPORT: 'Data Survei',
    LEGACY_ALL: 'All',
    MONITORING: 'Monitoring Proyek',
};

export const COMPLAINT_SHEET_NAMES = {
    TEMPLATE: 'Data_Keluhan',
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
    kode_proyek: ['kode_proyek', 'kode proyek', 'project_code', 'no_kontrak'],
    nama_proyek: ['nama_proyek', 'nama proyek', 'proyek', 'project_name', 'project'],
    nama_responden: ['nama_responden', 'nama responden', 'nama', 'client_name', 'responden'],
    instansi: ['instansi', 'perusahaan', 'company', 'klien', 'client_company'],
    bagian: ['bagian', 'divisi', 'unit', 'departemen', 'department'],
    jabatan: ['jabatan', 'posisi', 'role', 'position'],
    kategori: ['kategori_survei', 'kategori', 'category', 'category_id', 'fasa'],
    alasan_rendah: ['alasan_skor_rendah', 'alasan skor rendah', 'alasan', 'low_score_reason'],
    saran: ['saran_masukan', 'saran & masukan', 'saran', 'masukan', 'komentar', 'general_notes', 'catatan'],
};

export const COMPLAINT_HEADER_ALIASES = {
    tanggal: ['tanggal_keluhan', 'tanggal', 'tgl', 'created_at', 'timestamp', 'date'],
    waktu: ['waktu_wib', 'waktu', 'jam', 'time'],
    tahun: ['tahun', 'year'],
    kode_qr: ['kode_qr', 'qr_code', 'qr'],
    kode_proyek: ['kode_proyek', 'kode proyek', 'project_code', 'no_kontrak'],
    nama_proyek: ['nama_proyek', 'nama proyek', 'proyek', 'project_name', 'project'],
    nama_pelapor: ['nama_pelapor', 'nama pelapor', 'pelapor', 'reporter_name', 'nama'],
    instansi_pelapor: ['instansi_pelapor', 'instansi pelapor', 'instansi', 'perusahaan', 'reporter_company'],
    kontak_pelapor: ['kontak_pelapor', 'kontak pelapor', 'kontak', 'email', 'no_hp', 'reporter_contact'],
    jenis_keluhan: ['jenis_keluhan', 'jenis keluhan', 'kategori_keluhan', 'kategori', 'category'],
    uraian_keluhan: ['uraian_keluhan', 'uraian keluhan', 'keluhan', 'deskripsi', 'description', 'masalah'],
    pimpinan_proyek: ['pimpinan_proyek', 'pimpinan proyek', 'pm', 'project_manager'],
    site_manager: ['site_manager', 'site manager', 'sm'],
    admin_proyek: ['admin_proyek', 'admin proyek'],
    analisa_penyebab: ['analisa_penyebab', 'analisa penyebab', 'akar_masalah', 'rca', 'root_cause'],
    tindakan_koreksi: ['tindakan_koreksi', 'tindakan koreksi', 'capa', 'action_taken', 'solusi'],
    tindakan_pencegahan: ['tindakan_pencegahan', 'tindakan pencegahan', 'preventive_action', 'pencegahan'],
    pic: ['pic', 'penanggung_jawab', 'pic_name', 'pic penanganan'],
    status: ['status_keluhan', 'status keluhan', 'status'],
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
    ANONYMOUS_RESPONDENT: 'Responden Anonim',
    HISTORICAL_LOW_SCORE_REASON: 'Data historis hasil import Excel',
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
            dropzoneHint: 'Mendukung Template Resmi (Data_Survei), File Rekap Multi-Sheet LRS (All + tab proyek), & File Export Sistem (.xlsx/.xls/.csv)',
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
            dropzoneHint: 'Mendukung Template Resmi (Data_Keluhan), File Rekap Multi-Sheet LRS (sheet Keluhan), & File Export Sistem (.xlsx/.xls/.csv)',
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
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/g, '');
}
