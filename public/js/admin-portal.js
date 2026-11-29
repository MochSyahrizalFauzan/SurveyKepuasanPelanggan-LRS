/**
 * PT Len Railway Systems — Admin Portal & Pemantauan Kepuasan Layanan
 * Logika Interaktif Vanilla JS + Chart.js + QRCode.js + LocalStorage
 *
 * 6 Section Utama (SPA Hash Navigation):
 * 1. #ringkasan       : Overview CSI, Gauge Chart, Grafik Kepentingan dan Kepuasan, 3 Kartu Kategori, 4 Metrik, Area Prioritas Perbaikan
 * 2. #data-survei     : Rekapitulasi Data Survei Klien, Filter Proyek/Kategori/Pencarian, Rincian Modal, Ekspor CSV
 * 3. #keluhan         : Daftar Keluhan Klien, Switcher Tabel & Kanban, Inline Status Change, Tindak Lanjut Modal
 * 4. #qr-tautan       : Tautan Survei Umum (Non-Kontrak), Generator QR Code Dinamis & Tautan Survei, Kartu Cetak PNG, Riwayat QR
 * 5. #proyek-personel : Kelola Master Data Proyek & Personel Pendamping LRS (CRUD Lengkap)
 * 6. #pengaturan      : Target Mutu Kepuasan, Toggle Audio Chime & Simulasi WhatsApp, Log Notifikasi, Reset Demo
 */

(function () {
    'use strict';

    // Global State & Chart Instances
    let csiChartInstance = null;
    let ipaChartInstance = null;
    let activeTicketId = null;
    let activeQrInstance = null;
    let generalQrInstance = null;
    let pendingQrId = null;
    let activeQrActivityId = null;
    let activeQrModalUrl = '';
    let qrHistoryPage = 1;
    let qrHistoryPerPage = 5;
    let qrModalLogFilter = 'all';
    let qrModalLogPage = 1;
    const QR_MODAL_LOG_PER_PAGE = 5;
    let surveysRecapPage = 1;
    let surveysRecapPerPage = 10;
    let complaintsPage = 1;
    let complaintsPerPage = 10;
    let projectsPage = 1;
    let projectsPerPage = 5;
    let personnelPage = 1;
    let personnelPerPage = 5;
    let notifLogsPage = 1;
    let notifLogsPerPage = 5;
    let activeDetailSurveyIdx = null;
    let surveyModalAnswersPage = 1;
    let surveyModalAnswersPerPage = 5;
    let surveyModalIndicatorFilter = 'all';

    const DEFAULT_TARGET_SCORE = 80.0;
    const TARGET_TOTAL_PIC = 12;
    const TARGET_TOTAL_PROYEK = 5;

    /**
     * Helper Escape HTML untuk Mencegah Serangan XSS pada data localStorage
     */
    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /**
     * Helper Sanitasi URL (Hanya izinkan http:, https:, atau relative path)
     */
    function sanitizeUrl(url) {
        if (!url) return '#';
        const trimmed = String(url).trim();
        if (/^(https?:\/\/|\/)/i.test(trimmed)) {
            return trimmed;
        }
        return '#';
    }

    /**
     * Konversi Skor Skala 1-5 ke Angka Persentase (0-100)
     */
    function toPercentNum(scoreOutOf5) {
        return (parseFloat(scoreOutOf5) / 5) * 100;
    }

    /**
     * Konversi Skor Skala 1-5 ke Format Persentase 1 Desimal (contoh: "82.4%")
     */
    function toPercentStr(scoreOutOf5) {
        return toPercentNum(scoreOutOf5).toFixed(1) + '%';
    }

    /**
     * Cek apakah item survei/keluhan termasuk Survei Umum (Non-Kontrak)
     */
    function isGeneralSurveyItem(item) {
        if (!item) return false;
        return item.survey_source === 'general' || item.project_code === 'GENERAL';
    }

    /**
     * Cek kesesuaian periode tanggal ISO terhadap filter periode
     */
    function matchesPeriodFilter(isoDate, periodFilter) {
        if (!periodFilter || periodFilter === 'all') return true;
        if (!isoDate) return periodFilter === '2026-YTD';
        const d = new Date(isoDate);
        if (Number.isNaN(d.getTime())) return true;

        const year = d.getUTCFullYear();
        const month = d.getUTCMonth() + 1;

        if (periodFilter === '2025') return year === 2025;
        if (periodFilter === '2026-YTD') return year === 2026;
        if (periodFilter === '2026-Q1') return year === 2026 && month >= 1 && month <= 3;
        if (periodFilter === '2026-Q2') return year === 2026 && month >= 4 && month <= 6;
        return true;
    }

    // Mapping Kategori Sesuai PRD.md
    const CATEGORY_NAMES = {
        'A': 'Layanan & Dukungan',
        'B': 'Pelaksanaan Proyek',
        'C': 'Masa Pemeliharaan'
    };

    // Mapping 21 Indikator Lengkap Sesuai PRD.md
    const INDICATOR_MAP = {
        'A1': { code: 'A1', cat: 'Layanan & Dukungan', title: 'Kecepatan Respon Tim Teknis' },
        'A2': { code: 'A2', cat: 'Layanan & Dukungan', title: 'Keramahan & Komunikasi Personel' },
        'A3': { code: 'A3', cat: 'Layanan & Dukungan', title: 'Kejelasan Solusi Teknis' },
        'A4': { code: 'A4', cat: 'Layanan & Dukungan', title: 'Ketersediaan Personel Saat Dibutuhkan' },
        'A5': { code: 'A5', cat: 'Layanan & Dukungan', title: 'Kemudahan Menghubungi Personel' },
        'B1': { code: 'B1', cat: 'Pelaksanaan Proyek', title: 'Ketepatan Waktu Pelaksanaan' },
        'B2': { code: 'B2', cat: 'Pelaksanaan Proyek', title: 'Kesesuaian Spesifikasi Teknis' },
        'B3': { code: 'B3', cat: 'Pelaksanaan Proyek', title: 'Kerapian Standar Pemasangan' },
        'B4': { code: 'B4', cat: 'Pelaksanaan Proyek', title: 'Kepatuhan Standar K3L Lokasi' },
        'B5': { code: 'B5', cat: 'Pelaksanaan Proyek', title: 'Kelengkapan Dokumen Pengujian' },
        'B6': { code: 'B6', cat: 'Pelaksanaan Proyek', title: 'Kemampuan Koordinasi Lapangan' },
        'B7': { code: 'B7', cat: 'Pelaksanaan Proyek', title: 'Kecepatan Penanganan Kendala Proyek' },
        'B8': { code: 'B8', cat: 'Pelaksanaan Proyek', title: 'Kualitas Uji Fungsi Commissioning' },
        'B9': { code: 'B9', cat: 'Pelaksanaan Proyek', title: 'Kebersihan & Penataan Limbah Kerja' },
        'B10': { code: 'B10', cat: 'Pelaksanaan Proyek', title: 'Disiplin Penggunaan APD' },
        'B11': { code: 'B11', cat: 'Pelaksanaan Proyek', title: 'Transparansi Laporan Progres' },
        'C1': { code: 'C1', cat: 'Masa Pemeliharaan', title: 'Kecepatan Respon Masa Garansi' },
        'C2': { code: 'C2', cat: 'Masa Pemeliharaan', title: 'Ketersediaan Suku Cadang' },
        'C3': { code: 'C3', cat: 'Masa Pemeliharaan', title: 'Ketepatan Analisis Perbaikan Gangguan' },
        'C4': { code: 'C4', cat: 'Masa Pemeliharaan', title: 'Pemeriksaan Berkala Fasilitas' },
        'C5': { code: 'C5', cat: 'Masa Pemeliharaan', title: 'Pelatihan & Alih Pengetahuan Teknisi' }
    };

    /**
     * =========================================================================
     * 1. SEED DEFAULT FALLBACK DATA (Jika LocalStorage Kosong)
     * =========================================================================
     */
    function seedFallbackData(forceReset = false) {
        // A. Pengaturan Admin
        if (forceReset || !localStorage.getItem('lrs_admin_settings')) {
            const defaultSettings = {
                target_score: DEFAULT_TARGET_SCORE,
                audio_notification_enabled: true,
                enable_sound: true,
                enable_wa_simulation: true
            };
            localStorage.setItem('lrs_admin_settings', JSON.stringify(defaultSettings));
        }

        // B. Data Proyek
        if (forceReset || !localStorage.getItem('lrs_projects_data')) {
            const defaultProjects = [
                {
                    id: 'proj-1',
                    code: 'CTR-LRS-2025-001',
                    name: 'Kereta Cepat Jakarta-Bandung',
                    client: 'PT Kereta Cepat Indonesia China (KCIC)',
                    target_pic: 12,
                    status: 'Aktif'
                },
                {
                    id: 'proj-2',
                    code: 'CTR-LRS-2025-014',
                    name: 'LRT Jakarta Fase 1B (Velodrome-Manggarai)',
                    client: 'PT Jakarta Propertindo (Jakpro)',
                    target_pic: 8,
                    status: 'Aktif'
                },
                {
                    id: 'proj-3',
                    code: 'CTR-LRS-2024-089',
                    name: 'Modernisasi Gardu Traksi Manggarai',
                    client: 'Balai Teknik Perkeretaapian Wilayah Jakarta-Banten',
                    target_pic: 6,
                    status: 'Aktif'
                },
                {
                    id: 'proj-4',
                    code: 'CTR-LRS-2024-052',
                    name: 'Sistem Persinyalan Elektrik Solo-Semarang',
                    client: 'Ditjen Perkeretaapian Kemenhub',
                    target_pic: 10,
                    status: 'Selesai'
                },
                {
                    id: 'proj-5',
                    code: 'CTR-LRS-2023-118',
                    name: 'Depo Lokomotif Cipinang',
                    client: 'PT Kereta Api Indonesia (Persero)',
                    target_pic: 5,
                    status: 'Selesai'
                }
            ];
            localStorage.setItem('lrs_projects_data', JSON.stringify(defaultProjects));
        }

        // C. Data Personel Pendamping LRS
        if (forceReset || !localStorage.getItem('lrs_personnel_data')) {
            const defaultPersonnel = [
                {
                    id: 'pers-1',
                    name: 'Ir. Dwi Suryanto, S.T.',
                    division: 'Divisi Rekayasa & Sistem Persinyalan',
                    whatsapp: '081234567801',
                    email: 'dwi.suryanto@lrs.co.id'
                },
                {
                    id: 'pers-2',
                    name: 'Annisa Rahmadani, M.T.',
                    division: 'Divisi Jaminan Kualitas & Layanan',
                    whatsapp: '081234567802',
                    email: 'annisa.r@lrs.co.id'
                },
                {
                    id: 'pers-3',
                    name: 'Fajar Nugraha, S.T.',
                    division: 'Divisi Pemeliharaan Fasilitas Operasi',
                    whatsapp: '081234567803',
                    email: 'fajar.nugraha@lrs.co.id'
                },
                {
                    id: 'pers-4',
                    name: 'Rian Kusuma, S.T.',
                    division: 'Divisi Manajemen Proyek & Konstruksi',
                    whatsapp: '081234567804',
                    email: 'rian.kusuma@lrs.co.id'
                }
            ];
            localStorage.setItem('lrs_personnel_data', JSON.stringify(defaultPersonnel));
        }

        // D. Data Survei Kepuasan
        const existingSurveys = localStorage.getItem('lrs_survey_data');
        if (forceReset || !existingSurveys || JSON.parse(existingSurveys).length === 0) {
            const seedSurveys = [
                {
                    reference_no: 'SRV-20260214-8041',
                    respondent_id: 'PIC-804192',
                    client_name: 'Ir. Bambang Trihatmojo',
                    client_role: 'Project Director',
                    project_name: 'Kereta Cepat Jakarta-Bandung',
                    category_id: 'B',
                    category_name: 'Pelaksanaan Proyek',
                    accompanying_personnel: 'Ir. Dwi Suryanto, S.T.',
                    personnel_wa_status: 'Terkirim',
                    submitted_at: '2026-02-14T09:30:00Z',
                    attachment_name: 'Dokumentasi_Uji_Coba_Halim.pdf',
                    general_notes: 'Koordinasi tim persinyalan sangat memuaskan, pertahankan respon cepat saat uji coba kecepatan tinggi.',
                    is_read: false,
                    answers: [
                        { question_id: 'B1', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                        { question_id: 'B2', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                        { question_id: 'B3', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                        { question_id: 'B4', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 },
                        { question_id: 'B5', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                        { question_id: 'B6', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 3, reason: 'Koordinasi tindak lanjut kendala sinyal saat uji lintas pagi masih memerlukan eskalasi lebih cepat.' },
                        { question_id: 'B7', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 }
                    ]
                },
                {
                    reference_no: 'SRV-20260212-7731',
                    respondent_id: 'PIC-773105',
                    client_name: 'Drs. Hendro Wibowo',
                    client_role: 'Operations Lead',
                    project_name: 'LRT Jakarta Fase 1B (Velodrome-Manggarai)',
                    category_id: 'A',
                    category_name: 'Layanan & Dukungan',
                    accompanying_personnel: 'Annisa Rahmadani, M.T.',
                    personnel_wa_status: 'Terkirim',
                    submitted_at: '2026-02-12T14:15:00Z',
                    attachment_name: null,
                    general_notes: 'Penyampaian jadwal teknisi lapangan perlu lebih teratur agar tidak berbenturan dengan uji dinamis trainset.',
                    is_read: true,
                    answers: [
                        { question_id: 'A1', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 4 },
                        { question_id: 'A2', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 5 },
                        { question_id: 'A3', category: 'Layanan & Dukungan', kepentingan: 4, kepuasan: 4 },
                        { question_id: 'A4', category: 'Layanan & Dukungan', kepentingan: 4, kepuasan: 4 },
                        { question_id: 'A5', category: 'Layanan & Dukungan', kepentingan: 4, kepuasan: 4 }
                    ]
                },
                {
                    reference_no: 'SRV-20260210-6512',
                    respondent_id: 'PIC-651299',
                    client_name: 'Ir. Ahmad Zarkasih',
                    client_role: 'Substation Manager',
                    project_name: 'Modernisasi Gardu Traksi Manggarai',
                    category_id: 'C',
                    category_name: 'Masa Pemeliharaan',
                    accompanying_personnel: 'Fajar Nugraha, S.T.',
                    personnel_wa_status: 'Terkirim',
                    submitted_at: '2026-02-10T11:00:00Z',
                    attachment_name: 'Temuan_Pentanahan_Kabel.jpg',
                    general_notes: 'Harap perhatikan penataan kabel grounding dekat kabinet kontrol.',
                    is_read: true,
                    answers: [
                        { question_id: 'C1', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 4 },
                        { question_id: 'C2', category: 'Masa Pemeliharaan', kepentingan: 4, kepuasan: 3, reason: 'Panduan pengoperasian panel monitoring jarak jauh perlu dilengkapi ringkasan cepat berbahasa Indonesia.' },
                        { question_id: 'C3', category: 'Masa Pemeliharaan', kepentingan: 4, kepuasan: 4 },
                        { question_id: 'C4', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 4 },
                        { question_id: 'C5', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 4 }
                    ]
                }
            ];
            localStorage.setItem('lrs_survey_data', JSON.stringify(seedSurveys));
        } else {
            // Normalisasi data lama
            try {
                const parsedSurveys = JSON.parse(existingSurveys);
                let isUpdated = false;
                parsedSurveys.forEach((item, idx) => {
                    if (item.is_read === undefined || item.is_read === null) {
                        item.is_read = true;
                        isUpdated = true;
                    }
                    if (!item.reference_no) {
                        item.reference_no = `SRV-202602${String(10 + idx).padStart(2, '0')}-${String(Math.floor(1000 + Math.random() * 9000))}`;
                        isUpdated = true;
                    }
                    if (!item.accompanying_personnel) {
                        item.accompanying_personnel = 'Ir. Dwi Suryanto, S.T.';
                        isUpdated = true;
                    }
                    // Lengkapi contoh alasan wajib skor < 4 pada data seed lama bila belum terisi
                    if (Array.isArray(item.answers)) {
                        item.answers.forEach(ans => {
                            if (item.reference_no === 'SRV-20260214-8041' && ans.question_id === 'B6' && Number(ans.kepuasan) < 4 && !ans.reason) {
                                ans.reason = 'Koordinasi tindak lanjut kendala sinyal saat uji lintas pagi masih memerlukan eskalasi lebih cepat.';
                                isUpdated = true;
                            }
                            if (item.reference_no === 'SRV-20260210-6512' && ans.question_id === 'C2' && Number(ans.kepuasan) < 4 && !ans.reason) {
                                ans.reason = 'Panduan pengoperasian panel monitoring jarak jauh perlu dilengkapi ringkasan cepat berbahasa Indonesia.';
                                isUpdated = true;
                            }
                        });
                    }
                });
                if (isUpdated) {
                    localStorage.setItem('lrs_survey_data', JSON.stringify(parsedSurveys));
                }
            } catch (err) {
                console.error('Error menormalisasi data survei:', err);
            }
        }

        // E. Data Keluhan Klien
        const existingComplaints = localStorage.getItem('lrs_complaint_data');
        if (forceReset || !existingComplaints || JSON.parse(existingComplaints).length === 0) {
            const now = new Date();
            const seedComplaints = [
                {
                    ticket_id: 'TKT-2026-001',
                    client_name: 'Ir. Bambang Trihatmojo',
                    project_name: 'Kereta Cepat Jakarta-Bandung',
                    category: 'Teknis',
                    subject: 'Fluktuasi Tegangan Sensor Interlocking Stasiun Halim',
                    description: 'Terjadi delay pembacaan status wesel nomor 12 pada saat jam sibuk pagi hari. Perlu pemeriksaan modul I/O dan kalibrasi sensor.',
                    urgency: 'Kritis',
                    status: 'Open',
                    created_at: new Date(now.getTime() - 36 * 3600 * 1000).toISOString(),
                    sla_hours: 24,
                    pic: 'Tim Sinyal Halim',
                    rca: '',
                    capa: '',
                    audit_trail: [
                        { timestamp: new Date(now.getTime() - 36 * 3600 * 1000).toISOString(), status: 'Open', note: 'Tiket keluhan diterima dan tercatat di sistem.' }
                    ]
                },
                {
                    ticket_id: 'TKT-2026-002',
                    client_name: 'Drs. Hendro Wibowo',
                    project_name: 'LRT Jakarta Fase 1B (Velodrome-Manggarai)',
                    category: 'Layanan',
                    subject: 'Keterlambatan Pengiriman Berita Acara Uji Beban',
                    description: 'Dokumen berita acara pengujian beban gardu traksi Velodrome belum diterima oleh konsultan pengawas.',
                    urgency: 'Sedang',
                    status: 'In Progress',
                    created_at: new Date(now.getTime() - 14 * 3600 * 1000).toISOString(),
                    in_progress_at: new Date(now.getTime() - 6 * 3600 * 1000).toISOString(),
                    sla_hours: 24,
                    pic: 'Sekretariat Proyek LRS',
                    pic_name: 'Sekretariat Proyek LRS',
                    rca: 'Pemberkasan tanda tangan pihak ketiga tertunda karena dinas luar kota.',
                    capa: 'Menggunakan tanda tangan digital tersertifikasi untuk mempercepat validasi.',
                    audit_trail: [
                        { timestamp: new Date(now.getTime() - 14 * 3600 * 1000).toISOString(), status: 'Open', note: 'Tiket masuk ke antrean.' },
                        { timestamp: new Date(now.getTime() - 6 * 3600 * 1000).toISOString(), status: 'In Progress', note: 'Sedang proses verifikasi tanda tangan.' }
                    ]
                },
                {
                    ticket_id: 'TKT-2026-003',
                    client_name: 'Ir. Ahmad Zarkasih',
                    project_name: 'Modernisasi Gardu Traksi Manggarai',
                    category: 'K3L',
                    subject: 'Penataan Kabel Pentanahan Dekat Akses Jalan Teknisi',
                    description: 'Terdapat kabel grounding sementara yang melintang di koridor tanpa pelindung kabel, berpotensi bahaya tersandung.',
                    urgency: 'Tinggi',
                    status: 'Resolved',
                    created_at: new Date(now.getTime() - 20 * 3600 * 1000).toISOString(),
                    in_progress_at: new Date(now.getTime() - 12 * 3600 * 1000).toISOString(),
                    resolved_at: new Date(now.getTime() - 4 * 3600 * 1000).toISOString(),
                    sla_hours: 24,
                    pic: 'Koordinator K3L Lapangan',
                    pic_name: 'Koordinator K3L Lapangan',
                    rca: 'Kabel dipasang saat pengujian cepat malam hari dan belum dirapikan oleh teknisi.',
                    capa: 'Pemasangan pelindung karet lantai dan penataan ulang jalur kabel permanen.',
                    audit_trail: [
                        { timestamp: new Date(now.getTime() - 20 * 3600 * 1000).toISOString(), status: 'Open', note: 'Tiket tercatat dari temuan inspeksi bersama.' },
                        { timestamp: new Date(now.getTime() - 12 * 3600 * 1000).toISOString(), status: 'In Progress', note: 'Tim teknis menuju lokasi memasang pelindung.' },
                        { timestamp: new Date(now.getTime() - 4 * 3600 * 1000).toISOString(), status: 'Resolved', note: 'Jalur kabel rapi dan diuji aman.' }
                    ]
                }
            ];
            localStorage.setItem('lrs_complaint_data', JSON.stringify(seedComplaints));
        }

        // F. Riwayat QR Code & Pelacakan Simulasi (Format Session-Based visit_logs: 1 Kunjungan = 1 Kartu)
        const existingQr = localStorage.getItem('lrs_qr_history');
        if (forceReset || !existingQr) {
            const origin = window.location.origin || '';
            const defaultQr = [
                {
                    id: 'qr-general',
                    qr_id: 'QR-GENERAL',
                    title: 'Tautan Survei Umum (Non-Kontrak)',
                    project_name: 'Survei Umum (Non-Kontrak)',
                    project_code: 'GENERAL',
                    personnel_name: 'Layanan Umum LRS',
                    category_id: 'all',
                    category_name: 'Semua Lingkup',
                    url: `${origin}/form?mode=general&qr_id=QR-GENERAL`,
                    created_at: '2026-02-10T08:00:00Z',
                    open_count: 2,
                    submit_count: 1,
                    last_opened_at: '2026-02-14T08:45:10Z',
                    last_submitted_at: '2026-02-14T08:47:25Z',
                    last_device: 'Desktop',
                    visit_logs: [
                        {
                            visit_id: 'VST-GEN-002',
                            status: 'submitted',
                            opened_at: '2026-02-14T08:45:10Z',
                            submitted_at: '2026-02-14T08:47:25Z',
                            duration_seconds: 135,
                            device: 'Desktop',
                            respondent_id: 'PIC-GEN-204',
                            submissions: [{ survey_ref: 'SRV-20260214-2204', category_name: 'Layanan & Dukungan', submitted_at: '2026-02-14T08:47:25Z' }]
                        },
                        {
                            visit_id: 'VST-GEN-001',
                            status: 'opened',
                            opened_at: '2026-02-12T10:15:00Z',
                            submitted_at: null,
                            duration_seconds: null,
                            device: 'Smartphone',
                            respondent_id: null,
                            submissions: []
                        }
                    ]
                },
                {
                    id: 'qr-1',
                    qr_id: 'QR-2026-001',
                    title: 'Survei Berkala KCIC',
                    project_name: 'Kereta Cepat Jakarta-Bandung',
                    project_code: 'CTR-LRS-2025-001',
                    personnel_name: 'Ir. Dwi Suryanto, S.T.',
                    category_id: 'all',
                    category_name: 'Semua Lingkup',
                    url: `${origin}/?proyek=CTR-LRS-2025-001&personel=Ir.+Dwi+Suryanto%2C+S.T.&kategori=all&qr_id=QR-2026-001`,
                    created_at: '2026-02-10T07:00:00Z',
                    open_count: 10,
                    submit_count: 7,
                    last_opened_at: '2026-02-15T14:20:08Z',
                    last_submitted_at: '2026-02-15T14:21:52Z',
                    last_device: 'Smartphone',
                    visit_logs: [
                        { visit_id: 'VST-KCIC-010', status: 'submitted', opened_at: '2026-02-15T14:20:08Z', submitted_at: '2026-02-15T14:21:52Z', duration_seconds: 104, device: 'Smartphone', respondent_id: 'PIC-804192', submissions: [{ survey_ref: 'SRV-20260215-4192', category_name: 'Pelaksanaan Proyek', submitted_at: '2026-02-15T14:21:52Z' }] },
                        { visit_id: 'VST-KCIC-009', status: 'opened', opened_at: '2026-02-15T11:42:15Z', submitted_at: null, duration_seconds: null, device: 'Smartphone', respondent_id: null, submissions: [] },
                        { visit_id: 'VST-KCIC-008', status: 'submitted', opened_at: '2026-02-14T16:10:00Z', submitted_at: '2026-02-14T16:12:15Z', duration_seconds: 135, device: 'Tablet', respondent_id: 'PIC-804155', submissions: [{ survey_ref: 'SRV-20260214-4155', category_name: 'Pelaksanaan Proyek', submitted_at: '2026-02-14T16:11:30Z' }, { survey_ref: 'SRV-20260214-4156', category_name: 'Layanan & Dukungan', submitted_at: '2026-02-14T16:12:15Z' }] },
                        { visit_id: 'VST-KCIC-007', status: 'submitted', opened_at: '2026-02-14T11:00:05Z', submitted_at: '2026-02-14T11:00:47Z', duration_seconds: 42, device: 'Tablet', respondent_id: 'PIC-804110', submissions: [{ survey_ref: 'SRV-20260214-4110', category_name: 'Layanan & Dukungan', submitted_at: '2026-02-14T11:00:47Z' }] },
                        { visit_id: 'VST-KCIC-006', status: 'submitted', opened_at: '2026-02-13T15:05:12Z', submitted_at: '2026-02-13T15:06:50Z', duration_seconds: 98, device: 'Desktop', respondent_id: 'PIC-804088', submissions: [{ survey_ref: 'SRV-20260213-4088', category_name: 'Pelaksanaan Proyek', submitted_at: '2026-02-13T15:06:50Z' }] },
                        { visit_id: 'VST-KCIC-005', status: 'opened', opened_at: '2026-02-13T09:30:20Z', submitted_at: null, duration_seconds: null, device: 'Desktop', respondent_id: null, submissions: [] },
                        { visit_id: 'VST-KCIC-004', status: 'submitted', opened_at: '2026-02-12T14:15:00Z', submitted_at: '2026-02-12T14:16:30Z', duration_seconds: 90, device: 'Smartphone', respondent_id: 'PIC-804041', submissions: [{ survey_ref: 'SRV-20260212-4041', category_name: 'Pelaksanaan Proyek', submitted_at: '2026-02-12T14:16:30Z' }] },
                        { visit_id: 'VST-KCIC-003', status: 'submitted', opened_at: '2026-02-11T16:20:00Z', submitted_at: '2026-02-11T16:21:18Z', duration_seconds: 78, device: 'Smartphone', respondent_id: 'PIC-804019', submissions: [{ survey_ref: 'SRV-20260211-4019', category_name: 'Masa Pemeliharaan', submitted_at: '2026-02-11T16:21:18Z' }] },
                        { visit_id: 'VST-KCIC-002', status: 'opened', opened_at: '2026-02-11T10:12:40Z', submitted_at: null, duration_seconds: null, device: 'Smartphone', respondent_id: null, submissions: [] },
                        { visit_id: 'VST-KCIC-001', status: 'submitted', opened_at: '2026-02-10T13:00:10Z', submitted_at: '2026-02-10T13:01:45Z', duration_seconds: 95, device: 'Desktop', respondent_id: 'PIC-804002', submissions: [{ survey_ref: 'SRV-20260210-4002', category_name: 'Layanan & Dukungan', submitted_at: '2026-02-10T13:01:45Z' }] }
                    ]
                },
                {
                    id: 'qr-2',
                    qr_id: 'QR-2026-002',
                    title: 'Evaluasi LRT Jakarta Fase 1B',
                    project_name: 'LRT Jakarta Fase 1B (Velodrome-Manggarai)',
                    project_code: 'CTR-LRS-2025-014',
                    personnel_name: 'Annisa Rahmadani, M.T.',
                    category_id: 'B',
                    category_name: 'Pelaksanaan Proyek',
                    url: `${origin}/?proyek=CTR-LRS-2025-014&personel=Annisa+Rahmadani%2C+M.T.&kategori=B&qr_id=QR-2026-002`,
                    created_at: '2026-02-12T15:30:00Z',
                    open_count: 3,
                    submit_count: 0,
                    last_opened_at: '2026-02-15T09:15:22Z',
                    last_submitted_at: null,
                    last_device: 'Smartphone',
                    visit_logs: [
                        { visit_id: 'VST-LRT-003', status: 'opened', opened_at: '2026-02-15T09:15:22Z', submitted_at: null, duration_seconds: null, device: 'Smartphone', respondent_id: null, submissions: [] },
                        { visit_id: 'VST-LRT-002', status: 'opened', opened_at: '2026-02-13T16:40:10Z', submitted_at: null, duration_seconds: null, device: 'Smartphone', respondent_id: null, submissions: [] },
                        { visit_id: 'VST-LRT-001', status: 'opened', opened_at: '2026-02-12T16:00:05Z', submitted_at: null, duration_seconds: null, device: 'Desktop', respondent_id: null, submissions: [] }
                    ]
                },
                {
                    id: 'qr-3',
                    qr_id: 'QR-2026-003',
                    title: 'Survei Masa Pemeliharaan Gardu Manggarai',
                    project_name: 'Modernisasi Gardu Traksi Manggarai',
                    project_code: 'CTR-LRS-2024-089',
                    personnel_name: 'Fajar Nugraha, S.T.',
                    category_id: 'C',
                    category_name: 'Masa Pemeliharaan',
                    url: `${origin}/?proyek=CTR-LRS-2024-089&personel=Fajar+Nugraha%2C+S.T.&kategori=C&qr_id=QR-2026-003`,
                    created_at: '2026-02-16T08:00:00Z',
                    open_count: 0,
                    submit_count: 0,
                    last_opened_at: null,
                    last_submitted_at: null,
                    last_device: null,
                    visit_logs: []
                }
            ];
            localStorage.setItem('lrs_qr_history', JSON.stringify(defaultQr));
        } else {
            // Normalisasi data QR lama (termasuk migrasi aman activity_logs -> visit_logs)
            try {
                const parsedQr = JSON.parse(existingQr);
                if (Array.isArray(parsedQr)) {
                    let qrUpdated = false;
                    const origin = window.location.origin || '';
                    const hasGeneral = parsedQr.some(q => q.qr_id === 'QR-GENERAL' || q.id === 'qr-general');
                    if (!hasGeneral) {
                        parsedQr.unshift({
                            id: 'qr-general',
                            qr_id: 'QR-GENERAL',
                            title: 'Tautan Survei Umum (Non-Kontrak)',
                            project_name: 'Survei Umum (Non-Kontrak)',
                            project_code: 'GENERAL',
                            personnel_name: 'Layanan Umum LRS',
                            category_id: 'all',
                            category_name: 'Semua Lingkup',
                            url: `${origin}/form?mode=general&qr_id=QR-GENERAL`,
                            created_at: new Date().toISOString(),
                            open_count: 0,
                            submit_count: 0,
                            last_opened_at: null,
                            last_submitted_at: null,
                            last_device: null,
                            visit_logs: []
                        });
                        qrUpdated = true;
                    }

                    parsedQr.forEach((q, idx) => {
                        if (!q.qr_id) {
                            q.qr_id = q.id === 'qr-general' ? 'QR-GENERAL' : `QR-2026-${String(idx + 1).padStart(3, '0')}`;
                            qrUpdated = true;
                        }
                        if (!Array.isArray(q.visit_logs)) {
                            q.visit_logs = normalizeQrVisitLogs(q);
                            qrUpdated = true;
                        }
                        if (typeof q.open_count !== 'number') {
                            q.open_count = q.visit_logs.length;
                            qrUpdated = true;
                        }
                        if (typeof q.submit_count !== 'number') {
                            q.submit_count = q.visit_logs.filter(v => v.status === 'submitted').length;
                            qrUpdated = true;
                        }
                        if (q.last_opened_at === undefined) { q.last_opened_at = null; qrUpdated = true; }
                        if (q.last_submitted_at === undefined) { q.last_submitted_at = null; qrUpdated = true; }
                        if (q.last_device === undefined) { q.last_device = null; qrUpdated = true; }
                        if (q.url && !q.url.includes('qr_id=')) {
                            const sep = q.url.includes('?') ? '&' : '?';
                            q.url = `${q.url}${sep}qr_id=${encodeURIComponent(q.qr_id)}`;
                            qrUpdated = true;
                        }
                    });

                    if (qrUpdated) {
                        localStorage.setItem('lrs_qr_history', JSON.stringify(parsedQr));
                    }
                }
            } catch (errQr) {
                console.error('Error normalisasi data QR:', errQr);
            }
        }

        // G. Riwayat Log Notifikasi
        if (forceReset || !localStorage.getItem('lrs_notification_logs')) {
            const defaultLogs = [
                {
                    id: 'notif-1',
                    recipient: 'Pelanggan (Ir. Bambang Trihatmojo)',
                    channel: 'WhatsApp',
                    type: 'Tanda Terima Survei',
                    timestamp: '2026-02-14 16:30',
                    status: 'Terkirim',
                    reference_no: 'SRV-20260214-8041'
                },
                {
                    id: 'notif-2',
                    recipient: 'Personel Pendamping (Ir. Dwi Suryanto)',
                    channel: 'WhatsApp',
                    type: 'Notifikasi Konfirmasi Klien',
                    timestamp: '2026-02-14 16:30',
                    status: 'Terkirim',
                    reference_no: 'SRV-20260214-8041'
                },
                {
                    id: 'notif-3',
                    recipient: 'Administrator Sistem LRS',
                    channel: 'Sistem Web & Email',
                    type: 'Rekap Survei Masuk',
                    timestamp: '2026-02-14 16:30',
                    status: 'Terkirim',
                    reference_no: 'SRV-20260214-8041'
                }
            ];
            localStorage.setItem('lrs_notification_logs', JSON.stringify(defaultLogs));
        }
    }

    /**
     * =========================================================================
     * 2. KONTROL AUDIO & SYNTHESIZER CHIME (WEB AUDIO API)
     * =========================================================================
     */
    let sharedAudioCtx = null;

    function getAudioContext() {
        if (!sharedAudioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                sharedAudioCtx = new AudioContextClass();
            }
        }
        return sharedAudioCtx;
    }

    // Tangani kebijakan autoplay: resume AudioContext saat interaksi pertama pengguna di portal admin
    function initAutoplayAudioUnlock() {
        const unlockAudio = () => {
            try {
                const ctx = getAudioContext();
                if (ctx && ctx.state === 'suspended') {
                    ctx.resume().catch(() => {});
                }
            } catch (_) {}
        };
        window.addEventListener('click', unlockAudio, { once: true, passive: true });
        window.addEventListener('keydown', unlockAudio, { once: true, passive: true });
    }

    /**
     * Membunyikan nada lonceng ganda (two-tone chime) yang lembut, profesional,
     * dan tidak mengagetkan murni berbasis Web Audio API (tanpa file eksternal).
     * Nada 1: G5 (~784 Hz / 783.99 Hz)
     * Nada 2: C6 (~1046.5 Hz / 1046.50 Hz)
     * Fade-out halus: exponentialRampToValueAtTime, durasi total ~0.40 detik, volume moderat ~0.18.
     *
     * @param {boolean} force - Jika true, paksa bunyikan (misal saat tombol 'Uji Suara' diklik)
     */
    window.playNotificationChime = function (force = false) {
        try {
            const settings = JSON.parse(localStorage.getItem('lrs_admin_settings') || '{}');
            const isAudioEnabled = (settings.audio_notification_enabled !== false) && (settings.enable_sound !== false);

            if (!force && !isAudioEnabled) {
                return;
            }

            const ctx = getAudioContext();
            if (!ctx) return;

            if (ctx.state === 'suspended') {
                ctx.resume().catch(() => {});
            }

            const now = ctx.currentTime;
            const totalDuration = 0.40; // durasi 0.35 - 0.45 detik

            // Oscillator (Sine wave untuk nada lembut korporat)
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';

            // Two-tone sequence: G5 (~784Hz) -> C6 (~1046.5Hz)
            osc.frequency.setValueAtTime(783.99, now);
            osc.frequency.setValueAtTime(1046.50, now + 0.12);

            // Envelope ADSR halus dengan fade-out eksponensial (volume moderat ~0.18)
            const maxVolume = 0.18;
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(maxVolume, now + 0.04);
            gain.gain.setValueAtTime(maxVolume * 0.9, now + 0.12);
            gain.gain.exponentialRampToValueAtTime(maxVolume * 0.95, now + 0.15);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + totalDuration);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + totalDuration + 0.05);

            // Cleanup node setelah selesai diputar
            setTimeout(() => {
                try {
                    osc.disconnect();
                    gain.disconnect();
                } catch (_) {}
            }, (totalDuration + 0.1) * 1000);
        } catch (err) {
            // Bungkus try/catch agar tidak pernah memunculkan uncaught error di console
            console.warn('Audio chime omitted or blocked by browser policy:', err);
        }
    };

    /**
     * Tombol Uji Suara: memicu bunyi chime langsung dan memberikan feedback toast
     */
    window.testNotificationChime = function () {
        const settings = JSON.parse(localStorage.getItem('lrs_admin_settings') || '{}');
        const isAudioEnabled = (settings.audio_notification_enabled !== false) && (settings.enable_sound !== false);

        window.playNotificationChime(true);

        if (typeof showAdminToast === 'function') {
            if (isAudioEnabled) {
                showAdminToast('Memutar nada lonceng notifikasi (Web Audio API)...');
            } else {
                showAdminToast('Uji nada diputar (Catatan: Efek suara sedang dinonaktifkan di toggle).');
            }
        }
    };

    /**
     * =========================================================================
     * 3. SPA ROUTER & SECTION SWITCHER (HASH BASED)
     * =========================================================================
     */
    const SECTION_ID_MAP = {
        'ringkasan': 'section-overview',
        'overview': 'section-overview',
        'data-survei': 'section-surveys',
        'surveys': 'section-surveys',
        'keluhan': 'section-complaints',
        'kanban': 'section-complaints',
        'complaints': 'section-complaints',
        'qr-tautan': 'section-qr',
        'qr': 'section-qr',
        'proyek-personel': 'section-projects-personnel',
        'projects': 'section-projects-personnel',
        'pengaturan': 'section-settings',
        'settings': 'section-settings'
    };

    window.switchAdminSection = function (sectionKey) {
        const targetSectionId = SECTION_ID_MAP[sectionKey] || 'section-overview';
        const canonicalKey = (function () {
            if (targetSectionId === 'section-overview') return 'ringkasan';
            if (targetSectionId === 'section-surveys') return 'data-survei';
            if (targetSectionId === 'section-complaints') return 'keluhan';
            if (targetSectionId === 'section-qr') return 'qr-tautan';
            if (targetSectionId === 'section-projects-personnel') return 'proyek-personel';
            if (targetSectionId === 'section-settings') return 'pengaturan';
            return 'ringkasan';
        })();

        // Sembunyikan semua section
        document.querySelectorAll('.admin-section').forEach(sec => {
            sec.classList.add('hidden');
        });

        // Tampilkan section aktif
        const activeSec = document.getElementById(targetSectionId);
        if (activeSec) {
            activeSec.classList.remove('hidden');
        }

        // Perbarui style tombol navigasi sidebar
        const sidebar = document.getElementById('admin-sidebar');
        const isCollapsed = sidebar && sidebar.classList.contains('is-collapsed');
        document.querySelectorAll('.admin-nav-btn').forEach(btn => {
            const tabName = btn.getAttribute('data-tab-name');
            if (tabName === canonicalKey) {
                btn.className = `admin-nav-btn w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all bg-[#003B73] text-white shadow-xs flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} cursor-pointer group text-left`;
            } else {
                btn.className = `admin-nav-btn w-full px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 flex items-center ${isCollapsed ? 'justify-center' : 'gap-3'} cursor-pointer group text-left`;
            }
        });

        // Perbarui Dynamic Breadcrumb / Page Title di Topbar
        const SECTION_TITLES = {
            'ringkasan': { title: 'Ringkasan Kepuasan & Layanan', subtitle: 'Pemantauan Indeks Kepuasan Klien & Tindak Lanjut Layanan' },
            'data-survei': { title: 'Rekap Data Survei Kepuasan', subtitle: 'Daftar Responden, Evaluasi Indikator & Rincian Pengisian' },
            'keluhan': { title: 'Daftar & Progres Keluhan', subtitle: 'Pencatatan Tiket, Eskalasi Masalah & Rencana Tindak Lanjut' },
            'qr-tautan': { title: 'Generator QR Code & Tautan Survei', subtitle: 'Buat Tautan Langsung & QR Code Per Proyek dan Personel' },
            'proyek-personel': { title: 'Proyek & Personel Pendamping', subtitle: 'Master Data Kontrak Proyek & Personel Pendamping LRS' },
            'pengaturan': { title: 'Pengaturan & Preferensi Sistem', subtitle: 'Target Mutu Perusahaan, Nada Notifikasi & Simulasi' }
        };
        const titleInfo = SECTION_TITLES[canonicalKey] || SECTION_TITLES['ringkasan'];
        const elTitle = document.getElementById('admin-page-title');
        const elSubtitle = document.getElementById('admin-page-subtitle');
        if (elTitle) elTitle.textContent = titleInfo.title;
        if (elSubtitle) elSubtitle.textContent = titleInfo.subtitle;

        // Update URL Hash tanpa trigger reload
        if (window.location.hash !== `#${canonicalKey}`) {
            history.replaceState(null, '', `#${canonicalKey}`);
        }

        // Panggil render handler spesifik per section
        if (targetSectionId === 'section-overview') {
            populateOverviewProjectFilter();
            renderOverviewData();
        } else if (targetSectionId === 'section-surveys') {
            populateSurveysProjectFilter();
            renderSurveysTable();
            if (window.LrsCsiEngine && typeof window.LrsCsiEngine.refresh === 'function') {
                window.LrsCsiEngine.refresh();
            }
        } else if (targetSectionId === 'section-complaints') {
            renderComplaintsView();
            updateComplaintTabBadge();
        } else if (targetSectionId === 'section-qr') {
            initGeneralSurveyLinkCard();
            populateQrDropdowns();
            onQrParameterChange();
            renderQrHistoryTable();
        } else if (targetSectionId === 'section-projects-personnel') {
            renderProjectsTable();
            renderPersonnelTable();
        } else if (targetSectionId === 'section-settings') {
            loadAdminSettings();
            renderNotificationLogs();
        }
    };

    /**
     * =========================================================================
     * SIDEBAR & FOCUS MODE HANDLERS (COLLAPSIBLE SIDEBAR)
     * =========================================================================
     */
    window.toggleAdminSidebarCollapse = function () {
        const sidebar = document.getElementById('admin-sidebar');
        const mainWrapper = document.getElementById('admin-main-wrapper');
        if (!sidebar) return;

        const isCurrentlyCollapsed = sidebar.classList.contains('is-collapsed');
        if (isCurrentlyCollapsed) {
            // Expand (Focus on Sidebar Navigation)
            sidebar.classList.remove('is-collapsed');
            sidebar.classList.remove('lg:w-20');
            sidebar.classList.add('lg:w-72');
            if (mainWrapper) {
                mainWrapper.classList.remove('lg:ml-20');
                mainWrapper.classList.add('lg:ml-72');
            }
            localStorage.setItem('lrs_admin_sidebar_collapsed', 'false');
            updateSidebarNavStyling(false);
            if (typeof showAdminToast === 'function') {
                showAdminToast('Sidebar diperluas: Mode Navigasi');
            }
        } else {
            // Collapse (Focus on Website / Content)
            sidebar.classList.add('is-collapsed');
            sidebar.classList.remove('lg:w-72');
            sidebar.classList.add('lg:w-20');
            if (mainWrapper) {
                mainWrapper.classList.remove('lg:ml-72');
                mainWrapper.classList.add('lg:ml-20');
            }
            localStorage.setItem('lrs_admin_sidebar_collapsed', 'true');
            updateSidebarNavStyling(true);
            if (typeof showAdminToast === 'function') {
                showAdminToast('Sidebar diciutkan: Mode Fokus Konten');
            }
        }
    };

    window.toggleAdminMobileSidebar = function () {
        const sidebar = document.getElementById('admin-sidebar');
        const backdrop = document.getElementById('sidebar-backdrop');
        const drawer = document.getElementById('admin-mobile-drawer');
        if (drawer) {
            drawer.classList.toggle('hidden');
        }
        if (!sidebar) return;

        const isClosed = sidebar.classList.contains('-translate-x-full');
        if (isClosed) {
            sidebar.classList.remove('-translate-x-full');
            if (backdrop) backdrop.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        } else {
            sidebar.classList.add('-translate-x-full');
            if (backdrop) backdrop.classList.add('hidden');
            document.body.style.overflow = '';
        }
    };
    window.toggleAdminMobileDrawer = window.toggleAdminMobileSidebar;

    window.closeAdminMobileSidebar = function () {
        const sidebar = document.getElementById('admin-sidebar');
        const backdrop = document.getElementById('sidebar-backdrop');
        if (sidebar) sidebar.classList.add('-translate-x-full');
        if (backdrop) backdrop.classList.add('hidden');
        document.body.style.overflow = '';
    };

    window.onSidebarNavClick = function () {
        if (window.innerWidth < 1024) {
            closeAdminMobileSidebar();
        }
    };

    function updateSidebarNavStyling(isCollapsed) {
        document.querySelectorAll('.admin-nav-btn').forEach(btn => {
            if (isCollapsed) {
                btn.classList.add('justify-center');
                btn.classList.remove('gap-3');
            } else {
                btn.classList.remove('justify-center');
                btn.classList.add('gap-3');
            }
        });
        const focusLabel = document.querySelector('.sidebar-focus-label');
        if (focusLabel) {
            focusLabel.textContent = isCollapsed ? 'Perluas Menu' : 'Fokus: Website & Konten';
        }
    }

    function initSidebarState() {
        const savedCollapsed = localStorage.getItem('lrs_admin_sidebar_collapsed') === 'true';
        const sidebar = document.getElementById('admin-sidebar');
        const mainWrapper = document.getElementById('admin-main-wrapper');
        if (sidebar && savedCollapsed && window.innerWidth >= 1024) {
            sidebar.classList.add('is-collapsed', 'lg:w-20');
            sidebar.classList.remove('lg:w-72');
            if (mainWrapper) {
                mainWrapper.classList.add('lg:ml-20');
                mainWrapper.classList.remove('lg:ml-72');
            }
            updateSidebarNavStyling(true);
        }
    }

    function handleHashChange() {
        const hash = window.location.hash.replace('#', '') || 'ringkasan';
        window.switchAdminSection(hash);
    }

    /**
     * =========================================================================
     * 4. SECTION 1: RINGKASAN KEPUASAN & LAYANAN (OVERVIEW)
     * =========================================================================
     */
    function populateOverviewProjectFilter() {
        const select = document.getElementById('filter-overview-project');
        if (!select) return;

        const currentVal = select.value || 'all';
        const projects = JSON.parse(localStorage.getItem('lrs_projects_data') || '[]');

        let html = '<option value="all">Semua Proyek</option>';
        html += '<option value="GENERAL">Survei Umum (Non-Kontrak)</option>';
        projects.forEach(p => {
            html += `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`;
        });
        select.innerHTML = html;
        if (Array.from(select.options).some(opt => opt.value === currentVal)) {
            select.value = currentVal;
        }
    }

    function populateSurveysProjectFilter() {
        const select = document.getElementById('filter-surveys-project');
        if (!select) return;

        const currentVal = select.value || 'all';
        const projects = JSON.parse(localStorage.getItem('lrs_projects_data') || '[]');

        let html = '<option value="all">Semua Proyek</option>';
        html += '<option value="GENERAL">Survei Umum (Non-Kontrak)</option>';
        projects.forEach(p => {
            html += `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`;
        });
        select.innerHTML = html;
        if (Array.from(select.options).some(opt => opt.value === currentVal)) {
            select.value = currentVal;
        }
    }

    window.onFilterChange = function () {
        renderOverviewData();
    };

    function renderOverviewData() {
        const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
        const complaints = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
        const settings = JSON.parse(localStorage.getItem('lrs_admin_settings') || '{}');
        const targetMutuPercent = parseFloat(settings.target_score) || DEFAULT_TARGET_SCORE;

        const selectedProject = document.getElementById('filter-overview-project')?.value || 'all';
        const selectedPeriod = document.getElementById('filter-overview-period')?.value || 'all';

        // Filter Survei berdasarkan Proyek dan Periode
        const filteredSurveys = surveys.filter(s => {
            const matchPeriod = matchesPeriodFilter(s.submitted_at, selectedPeriod);
            if (!matchPeriod) return false;
            if (selectedProject === 'all') return true;
            if (selectedProject === 'GENERAL') return isGeneralSurveyItem(s);
            return (s.project_name || '').toLowerCase() === selectedProject.toLowerCase();
        });

        let totalScorePossible = 0;
        let totalScoreActual = 0;
        let sumKepentingan = 0;
        let sumKepuasan = 0;
        let countAnswers = 0;

        // Metrik per Dimensi (3 Kategori Sesuai PRD.md)
        const dimStats = {
            'A': { title: 'Layanan & Dukungan', actual: 0, possible: 0, imp: 0, sat: 0, count: 0, projectsSet: new Set(), picSet: new Set() },
            'B': { title: 'Pelaksanaan Proyek', actual: 0, possible: 0, imp: 0, sat: 0, count: 0, projectsSet: new Set(), picSet: new Set() },
            'C': { title: 'Masa Pemeliharaan', actual: 0, possible: 0, imp: 0, sat: 0, count: 0, projectsSet: new Set(), picSet: new Set() }
        };

        const activeProjectsSet = new Set();
        const respondentsSet = new Set();
        const lowSatisfactionIndicators = [];

        filteredSurveys.forEach(survey => {
            if (survey.project_name) activeProjectsSet.add(survey.project_name);
            if (survey.respondent_id) respondentsSet.add(survey.respondent_id);

            if (survey.category_id && dimStats[survey.category_id]) {
                if (survey.project_name) dimStats[survey.category_id].projectsSet.add(survey.project_name);
                if (survey.respondent_id) dimStats[survey.category_id].picSet.add(survey.respondent_id);
            }

            (survey.answers || []).forEach(ans => {
                const qId = ans.question_id || '';
                let dimKey = qId.charAt(0);
                if (dimKey === 'D') dimKey = 'B';
                if (!dimStats[dimKey] && survey.category_id && dimStats[survey.category_id]) {
                    dimKey = survey.category_id;
                }

                const imp = parseInt(ans.kepentingan, 10) || 0;
                const sat = parseInt(ans.kepuasan, 10) || 0;

                if (sat > 0 && imp > 0) {
                    totalScoreActual += sat;
                    totalScorePossible += 5;
                    sumKepentingan += imp;
                    sumKepuasan += sat;
                    countAnswers++;

                    if (dimStats[dimKey]) {
                        dimStats[dimKey].actual += sat;
                        dimStats[dimKey].possible += 5;
                        dimStats[dimKey].imp += imp;
                        dimStats[dimKey].sat += sat;
                        dimStats[dimKey].count++;
                        if (survey.project_name) dimStats[dimKey].projectsSet.add(survey.project_name);
                        if (survey.respondent_id) dimStats[dimKey].picSet.add(survey.respondent_id);
                    }

                    if (sat <= 2) {
                        lowSatisfactionIndicators.push({
                            source: 'Survei Kepuasan',
                            project: survey.project_name || 'Proyek LRS',
                            id: qId,
                            text: ans.pertanyaan || `Indikator ${qId}`,
                            keterangan: 'Penilaian kepuasan klien rendah butuh solusi cepat',
                            score: sat
                        });
                    }
                }
            });
        });

        // Hitung Indeks Kepuasan & Kepentingan dalam Persentase (%) dengan 1 desimal
        let csiPercentage = totalScorePossible > 0
            ? (totalScoreActual / totalScorePossible) * 100
            : 81.20;

        csiPercentage = Math.round(csiPercentage * 10) / 10;

        const avgKepuasanPctNum = countAnswers > 0 ? ((sumKepuasan / (countAnswers * 5)) * 100) : 82.4;
        const avgKepentinganPctNum = countAnswers > 0 ? ((sumKepentingan / (countAnswers * 5)) * 100) : 78.0;
        const avgKepuasanPctStr = avgKepuasanPctNum.toFixed(1) + '%';
        const avgKepentinganPctStr = avgKepentinganPctNum.toFixed(1) + '%';

        const selisihPctNum = parseFloat(avgKepuasanPctNum.toFixed(1)) - parseFloat(avgKepentinganPctNum.toFixed(1));
        const selisihPctStr = (selisihPctNum >= 0 ? '+' : '') + selisihPctNum.toFixed(1) + '%';

        // Update Skor & Gauge (Konsisten 1 Desimal toFixed(1))
        const csiNumberEl = document.getElementById('csi-score-number');
        const gaugeCenterEl = document.getElementById('gauge-center-val');
        const badgeEl = document.getElementById('csi-status-badge');
        const interpEl = document.getElementById('csi-interpretation-text');
        const targetTextEl = document.getElementById('csi-target-text');

        const csiFormatted = csiPercentage.toFixed(1);
        if (csiNumberEl) csiNumberEl.textContent = `${csiFormatted}%`;
        if (gaugeCenterEl) gaugeCenterEl.textContent = `${csiFormatted}%`;
        if (targetTextEl) {
            targetTextEl.innerHTML = `/ Target Perusahaan: <span class="whitespace-nowrap">(≥ ${targetMutuPercent.toFixed(1)}%)</span>`;
        }
        const topbarTargetEl = document.getElementById('topbar-target-score');
        if (topbarTargetEl) topbarTargetEl.textContent = targetMutuPercent.toFixed(1);

        if (badgeEl) {
            if (csiPercentage >= targetMutuPercent) {
                badgeEl.className = 'px-3 py-1 rounded-full text-xs font-extrabold border bg-emerald-50 text-emerald-700 border-emerald-200 shadow-2xs';
                badgeEl.textContent = 'Memenuhi Target';
                if (interpEl) {
                    interpEl.innerHTML = `Kinerja layanan sudah mencapai target perusahaan <span class="whitespace-nowrap">(≥ ${targetMutuPercent.toFixed(1)}%)</span>.`;
                }
            } else {
                badgeEl.className = 'px-3 py-1 rounded-full text-xs font-extrabold border bg-amber-50 text-amber-700 border-amber-200 shadow-2xs';
                badgeEl.textContent = 'Di Bawah Target';
                if (interpEl) {
                    interpEl.innerHTML = `Skor saat ini (${csiFormatted}%) masih di bawah target <span class="whitespace-nowrap">(≥ ${targetMutuPercent.toFixed(1)}%)</span>. Fokus perbaikan pada area yang nilainya rendah.`;
                }
            }
        }

        // Update 4 Kotak Ringkasan Sejajar (Kepuasan sebagai metrik utama dalam %)
        const elAvgImp = document.getElementById('avg-kepentingan-val');
        const elAvgSat = document.getElementById('avg-kepuasan-val');
        const elGapVal = document.getElementById('gap-index-val');
        const elGapLabel = document.getElementById('gap-label-text');
        const elRatioVal = document.getElementById('participation-ratio-val');
        const elRatioSub = document.getElementById('participation-subtext');

        if (elAvgSat) elAvgSat.textContent = avgKepuasanPctStr;
        if (elAvgImp) elAvgImp.textContent = avgKepentinganPctStr;

        if (elGapVal) {
            elGapVal.textContent = selisihPctStr;
            if (selisihPctNum >= 0) {
                elGapVal.className = 'text-base md:text-lg font-black text-emerald-600';
                if (elGapLabel) {
                    elGapLabel.className = 'block text-[10px] text-emerald-600 font-bold';
                    elGapLabel.textContent = 'Melampaui Kepentingan';
                }
            } else {
                elGapVal.className = 'text-base md:text-lg font-black text-rose-600';
                if (elGapLabel) {
                    elGapLabel.className = 'block text-[10px] text-rose-600 font-bold';
                    elGapLabel.textContent = 'Di Bawah Kepentingan';
                }
            }
        }

        // Partisipasi Responden
        const picCount = respondentsSet.size || (filteredSurveys.length > 0 ? filteredSurveys.length : 0);
        const activeProjectsCount = activeProjectsSet.size || (selectedProject !== 'all' ? (filteredSurveys.length > 0 ? 1 : 0) : 0);
        const targetPics = selectedProject === 'all' ? TARGET_TOTAL_PIC : Math.max(picCount, 3);
        const targetProjects = TARGET_TOTAL_PROYEK;
        const partPct = targetPics > 0 ? Math.round((picCount / targetPics) * 100) : 0;

        if (elRatioVal) elRatioVal.textContent = `${partPct}%`;
        if (elRatioSub) {
            if (selectedProject === 'all') {
                elRatioSub.textContent = `${picCount} dari ${targetPics} PIC • ${activeProjectsCount}/${targetProjects} Proyek Aktif`;
            } else if (selectedProject === 'GENERAL') {
                elRatioSub.textContent = `${picCount} PIC • Survei Umum (Non-Kontrak)`;
            } else {
                elRatioSub.textContent = `${picCount} PIC • Proyek: ${selectedProject}`;
            }
        }

        // Update 3 Kartu Kategori (Kepuasan utama % & Kepentingan pendamping %)
        const fallbackImpPct = { A: 93.0, B: 92.0, C: 89.0 };
        ['A', 'B', 'C'].forEach(dim => {
            const st = dimStats[dim];
            const pct = st.possible > 0
                ? (st.actual / st.possible) * 100
                : (dim === 'A' ? 88.2 : dim === 'B' ? 84.6 : 83.5);
            const impPct = st.count > 0
                ? ((st.imp / (st.count * 5)) * 100)
                : fallbackImpPct[dim];
            const fixedPct = pct.toFixed(1);
            const fixedImpPct = impPct.toFixed(1);

            const scoreEl = document.getElementById(`dim-score-${dim}`);
            const impEl = document.getElementById(`dim-imp-${dim}`);
            const barEl = document.getElementById(`dim-bar-${dim}`);
            const ratioEl = document.getElementById(`dim-ratio-${dim}`);
            const badgeDimEl = document.getElementById(`dim-badge-${dim}`);

            if (scoreEl) scoreEl.textContent = `${fixedPct}%`;
            if (impEl) impEl.textContent = `Kepentingan: ${fixedImpPct}%`;
            if (barEl) barEl.style.width = `${fixedPct}%`;

            const catProjectsCount = st.projectsSet.size;
            const catPicCount = st.picSet.size;
            if (ratioEl) ratioEl.textContent = `${catProjectsCount}/${targetProjects} Proyek • ${catPicCount}/${targetPics} PIC`;

            if (badgeDimEl) {
                const numPct = parseFloat(fixedPct);
                if (numPct >= 85.0) {
                    badgeDimEl.className = 'text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border text-emerald-700 bg-emerald-50 border-emerald-200 shadow-2xs';
                    badgeDimEl.textContent = 'Sangat Memuaskan';
                } else if (numPct >= 75.0) {
                    badgeDimEl.className = 'text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border text-blue-700 bg-blue-50 border-blue-200 shadow-2xs';
                    badgeDimEl.textContent = 'Memuaskan';
                } else if (numPct >= 65.0) {
                    badgeDimEl.className = 'text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border text-amber-700 bg-amber-50 border-amber-200 shadow-2xs';
                    badgeDimEl.textContent = 'Perlu Perhatian';
                } else {
                    badgeDimEl.className = 'text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border text-rose-700 bg-rose-50 border-rose-200 shadow-2xs';
                    badgeDimEl.textContent = 'Perlu Perbaikan';
                }
            }
        });

        // Render Area Prioritas Perbaikan (3 Indikator Terendah)
        renderPriorityIndicators(filteredSurveys);

        // Update Charts
        renderCsiGaugeChart(csiPercentage);
        renderIpaComboChart(dimStats);
        renderPemantauanDanTindakLanjut(complaints, lowSatisfactionIndicators, selectedProject);
    }

    function renderPriorityIndicators(surveys) {
        const container = document.getElementById('priority-indicators-container');
        if (!container) return;

        const scores = {};
        surveys.forEach(survey => {
            (survey.answers || []).forEach(ans => {
                const qId = ans.question_id;
                if (!qId) return;
                const sat = parseFloat(ans.kepuasan) || 0;
                if (sat > 0) {
                    if (!scores[qId]) scores[qId] = { sum: 0, count: 0 };
                    scores[qId].sum += sat;
                    scores[qId].count++;
                }
            });
        });

        const list = [];
        Object.keys(scores).forEach(qId => {
            const avg = scores[qId].sum / scores[qId].count;
            const meta = INDICATOR_MAP[qId] || { code: qId, cat: 'Layanan', title: `Indikator ${qId}` };
            list.push({ ...meta, avg: avg, count: scores[qId].count });
        });

        // Fallback realistis jika belum ada data
        if (list.length === 0) {
            list.push(
                { code: 'B6', cat: 'Pelaksanaan Proyek', title: 'Kemampuan Koordinasi Lapangan', avg: 3.4, count: 6 },
                { code: 'C2', cat: 'Masa Pemeliharaan', title: 'Ketersediaan Suku Cadang', avg: 3.6, count: 6 },
                { code: 'B7', cat: 'Pelaksanaan Proyek', title: 'Kecepatan Penanganan Kendala Proyek', avg: 3.7, count: 6 }
            );
        }

        // Urutkan nilai terendah pertama (ascending)
        list.sort((a, b) => a.avg - b.avg);
        const top3 = list.slice(0, 3);

        container.innerHTML = top3.map((item, idx) => {
            const pctStr = toPercentStr(item.avg);
            return `
                <div class="p-4 rounded-xl border border-amber-200/80 bg-amber-50/40 hover:bg-amber-50/70 transition-all flex flex-col justify-between">
                    <div>
                        <div class="flex items-center justify-between gap-2 mb-2">
                            <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                                <span>#${idx + 1} Prioritas</span>
                                <span>•</span>
                                <span>${escapeHtml(item.code)}</span>
                            </span>
                            <span class="text-xs font-black text-amber-700 bg-white px-2 py-0.5 rounded-md border border-amber-200 shadow-2xs">
                                ${pctStr}
                            </span>
                        </div>
                        <h4 class="text-xs font-bold text-slate-800 leading-snug mb-1">
                            ${escapeHtml(item.title)}
                        </h4>
                        <p class="text-[11px] text-slate-500 font-medium">
                            Kategori: <span class="font-semibold text-slate-700">${escapeHtml(item.cat)}</span>
                        </p>
                    </div>
                    <div class="mt-3 pt-2.5 border-t border-amber-200/60 flex items-center justify-between text-[10px] font-semibold text-amber-800">
                        <span>Rekomendasi: Tinjau &amp; Evaluasi PIC Lapangan</span>
                        <span>⚠️</span>
                    </div>
                </div>
            `;
        }).join('');
    }

    function renderCsiGaugeChart(csiScore) {
        const canvas = document.getElementById('csiGaugeChart');
        if (!canvas || typeof Chart === 'undefined') return;

        if (csiChartInstance) {
            csiChartInstance.destroy();
        }

        const score = Math.min(Math.max(csiScore, 0), 100);
        const remainder = 100 - score;

        let scoreColor = '#10B981';
        if (score < 65) scoreColor = '#EF4444';
        else if (score < 80) scoreColor = '#F59E0B';

        const ctx = canvas.getContext('2d');
        csiChartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                datasets: [
                    {
                        data: [score, remainder],
                        backgroundColor: [scoreColor, '#F1F5F9'],
                        borderWidth: 0,
                        circumference: 180,
                        rotation: -90,
                        cutout: '76%'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 700 },
                plugins: {
                    tooltip: { enabled: false },
                    legend: { display: false }
                }
            }
        });
    }

    function renderIpaComboChart(dimStats) {
        const canvas = document.getElementById('ipaComboChart');
        if (!canvas || typeof Chart === 'undefined') return;

        if (ipaChartInstance) {
            ipaChartInstance.destroy();
        }

        const labels = ['A. Layanan & Dukungan', 'B. Pelaksanaan Proyek', 'C. Masa Pemeliharaan'];
        const impData = [
            dimStats.A.count > 0 ? parseFloat(((dimStats.A.imp / (dimStats.A.count * 5)) * 100).toFixed(1)) : 93.0,
            dimStats.B.count > 0 ? parseFloat(((dimStats.B.imp / (dimStats.B.count * 5)) * 100).toFixed(1)) : 92.0,
            dimStats.C.count > 0 ? parseFloat(((dimStats.C.imp / (dimStats.C.count * 5)) * 100).toFixed(1)) : 89.0
        ];
        const satData = [
            dimStats.A.count > 0 ? parseFloat(((dimStats.A.sat / (dimStats.A.count * 5)) * 100).toFixed(1)) : 88.2,
            dimStats.B.count > 0 ? parseFloat(((dimStats.B.sat / (dimStats.B.count * 5)) * 100).toFixed(1)) : 84.6,
            dimStats.C.count > 0 ? parseFloat(((dimStats.C.sat / (dimStats.C.count * 5)) * 100).toFixed(1)) : 83.5
        ];

        const ctx = canvas.getContext('2d');
        ipaChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Kepuasan',
                        data: satData,
                        type: 'bar',
                        backgroundColor: '#003B73',
                        hoverBackgroundColor: '#002B54',
                        borderRadius: 8,
                        borderSkipped: false,
                        barThickness: 36,
                        order: 2,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Kepentingan',
                        data: impData,
                        type: 'line',
                        borderColor: '#F59E0B',
                        backgroundColor: '#F59E0B',
                        borderWidth: 3,
                        pointBackgroundColor: '#F59E0B',
                        pointBorderColor: '#FFFFFF',
                        pointBorderWidth: 2,
                        pointRadius: 6,
                        pointHoverRadius: 8,
                        tension: 0.2,
                        order: 1,
                        yAxisID: 'y'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 600 },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#0F172A',
                        padding: 10,
                        titleFont: { size: 12, weight: 'bold' },
                        bodyFont: { size: 11 },
                        callbacks: {
                            label: function (ctx) {
                                return ` ${ctx.dataset.label}: ${parseFloat(ctx.raw).toFixed(1)}%`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        min: 0,
                        max: 100,
                        ticks: {
                            stepSize: 20,
                            font: { size: 10, weight: 'bold' },
                            color: '#64748B',
                            callback: function (value) {
                                return value + '%';
                            }
                        },
                        grid: { color: '#F1F5F9' }
                    },
                    x: {
                        ticks: { font: { size: 11, weight: '600' }, color: '#475569' },
                        grid: { display: false }
                    }
                }
            }
        });

        // Kesimpulan otomatis (Kepentingan dan Kepuasan dalam %)
        const summaryTextEl = document.getElementById('chart-main-conclusion') || document.getElementById('ipa-summary-text');
        if (summaryTextEl) {
            const lowestSat = Math.min(...satData.map(Number));
            const lowestIdx = satData.findIndex(v => Number(v) === lowestSat);
            const lowestCat = labels[lowestIdx] || 'B. Pelaksanaan Proyek';
            const lowestImp = impData[lowestIdx] || 0;
            const gapVal = (lowestSat - lowestImp).toFixed(1);
            const gapText = parseFloat(gapVal) >= 0 ? `+${gapVal}%` : `${gapVal}%`;
            summaryTextEl.textContent = `Fokus utama pada "${lowestCat}" dengan kepuasan ${lowestSat.toFixed(1)}% dibanding kepentingan ${lowestImp.toFixed(1)}% (selisih ${gapText}).`;
        }
    }

    function renderPemantauanDanTindakLanjut(complaints, lowIndicators, selectedProject) {
        const filteredComplaints = complaints.filter(c => {
            if (selectedProject === 'all') return true;
            if (selectedProject === 'GENERAL') return isGeneralSurveyItem(c);
            return (c.project_name || '').toLowerCase() === selectedProject.toLowerCase();
        });

        const totalComplaints = filteredComplaints.length;
        const resolvedComplaints = filteredComplaints.filter(c => (c.status || '').toLowerCase() === 'resolved');
        const onTimeResolved = resolvedComplaints.filter(c => {
            if (!c.created_at || !c.resolved_at) return true;
            const hours = (new Date(c.resolved_at) - new Date(c.created_at)) / (1000 * 3600);
            return hours <= (c.sla_hours || 24);
        });

        const slaPct = totalComplaints > 0 ? Math.round((onTimeResolved.length / totalComplaints) * 100) : 100;
        const elSlaPct = document.getElementById('sla-adherence-pct');
        const elSlaBar = document.getElementById('sla-adherence-bar');
        const elSlaDetail = document.getElementById('sla-detail-text');
        const elStatusBadge = document.getElementById('status-layanan-badge');

        if (elSlaPct) elSlaPct.textContent = `${slaPct}% Tepat Waktu`;
        if (elSlaBar) elSlaBar.style.width = `${slaPct}%`;
        if (elSlaDetail) elSlaDetail.textContent = `${onTimeResolved.length} dari ${totalComplaints} keluhan selesai sesuai target`;
        if (elStatusBadge) {
            if (slaPct >= 80) {
                elStatusBadge.className = 'font-bold text-emerald-600';
                elStatusBadge.textContent = '● Status Layanan: Baik';
            } else if (slaPct >= 50) {
                elStatusBadge.className = 'font-bold text-amber-600';
                elStatusBadge.textContent = '● Status Layanan: Perlu Perhatian';
            } else {
                elStatusBadge.className = 'font-bold text-rose-600';
                elStatusBadge.textContent = '● Status Layanan: Kritis';
            }
        }

        const openComplaints = filteredComplaints.filter(c => (c.status || '').toLowerCase() === 'open');
        const inProgressComplaints = filteredComplaints.filter(c => (c.status || '').toLowerCase() === 'in progress');

        const actionItems = [];
        openComplaints.forEach(c => {
            actionItems.push({
                type: 'Keluhan Baru',
                badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
                title: c.title || c.subject || c.description,
                subtitle: `${c.project_name || 'Proyek LRS'} • ${c.ticket_id}`,
                actionText: 'Tindak Lanjut',
                actionTicketId: c.ticket_id
            });
        });

        inProgressComplaints.forEach(c => {
            actionItems.push({
                type: 'Dalam Pengerjaan',
                badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
                title: c.title || c.subject || c.description,
                subtitle: `${c.project_name || 'Proyek LRS'} • PIC: ${c.pic || 'Tim Terkait'}`,
                actionText: 'Lihat Progress',
                actionTicketId: c.ticket_id
            });
        });

        const elOpenCapa = document.getElementById('open-capa-count');
        if (elOpenCapa) elOpenCapa.textContent = `${actionItems.length} Masalah`;

        const container = document.getElementById('capa-alerts-container') || document.getElementById('prioritas-tindak-lanjut-list');
        if (!container) return;

        if (actionItems.length === 0) {
            container.innerHTML = `
                <div class="p-6 text-center text-slate-400">
                    <p class="text-xs font-semibold">Semua keluhan telah diselesaikan atau belum ada tiket masuk.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = actionItems.slice(0, 4).map(item => `
            <div class="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-white hover:border-slate-300 transition-all flex items-start justify-between gap-3 shadow-2xs">
                <div class="min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                        <span class="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider border ${item.badgeClass}">
                            ${escapeHtml(item.type)}
                        </span>
                        <span class="text-[11px] font-semibold text-slate-500 truncate">${escapeHtml(item.subtitle)}</span>
                    </div>
                    <h4 class="text-xs font-bold text-slate-800 line-clamp-1">${escapeHtml(item.title)}</h4>
                </div>
                <button type="button"
                        onclick="openTicketModal('${escapeHtml(item.actionTicketId)}')"
                        class="px-2.5 py-1 rounded-lg text-[11px] font-bold text-[#003B73] bg-blue-50 hover:bg-blue-100 transition-colors shrink-0 cursor-pointer">
                    ${escapeHtml(item.actionText)}
                </button>
            </div>
        `).join('');
    }

    window.exportOverviewCsv = function () {
        const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
        if (surveys.length === 0) {
            showAdminToast('Tidak ada data survei untuk diekspor.');
            return;
        }

        let csv = '\uFEFF';
        csv += 'PT Len Railway Systems - Laporan Kepentingan dan Kepuasan Pelanggan\n';
        csv += 'No,Nomor Referensi,Tanggal,Klien,Proyek,Sumber Survei,Kategori,Personel Pendamping,Tingkat Kepuasan (%),Tingkat Kepentingan (%),Selisih Kepentingan & Kepuasan (%),Catatan\n';

        surveys.forEach((s, idx) => {
            const dateStr = s.submitted_at ? new Date(s.submitted_at).toLocaleDateString('id-ID') : '-';
            const cleanNotes = (s.general_notes || '').replace(/"/g, '""');
            let sumImp = 0, sumSat = 0, cnt = 0;
            (s.answers || []).forEach(a => {
                if (a.kepentingan > 0 && a.kepuasan > 0) {
                    sumImp += parseFloat(a.kepentingan);
                    sumSat += parseFloat(a.kepuasan);
                    cnt++;
                }
            });
            const satPct = cnt > 0 ? ((sumSat / (cnt * 5)) * 100).toFixed(1) : '80.0';
            const impPct = cnt > 0 ? ((sumImp / (cnt * 5)) * 100).toFixed(1) : '80.0';
            const gapPctNum = parseFloat(satPct) - parseFloat(impPct);
            const gapPct = (gapPctNum >= 0 ? '+' : '') + gapPctNum.toFixed(1) + '%';
            const sourceLabel = isGeneralSurveyItem(s) ? 'Survei Umum' : 'Proyek Kontrak';

            csv += `${idx + 1},"${s.reference_no || '-'}","${dateStr}","${s.client_name || s.respondent_id || '-'}","${s.project_name || '-'}","${sourceLabel}","${s.category_name || s.category_id || '-'}","${s.accompanying_personnel || '-'}","${satPct}%","${impPct}%","${gapPct}","${cleanNotes}"\n`;
        });

        downloadCsvFile(csv, 'laporan-kepentingan-dan-kepuasan-lrs.csv');
        showAdminToast('Laporan CSV PT Len Railway Systems berhasil diunduh.');
    };
    window.exportIsoReport = window.exportOverviewCsv;

    /**
     * =========================================================================
     * 5. SECTION 2: DATA SURVEI (REKAPITULASI & DETAIL MODAL)
     * =========================================================================
     */
    window.onSurveyFilterChange = function () {
        surveysRecapPage = 1;
        renderSurveysTable();
    };

    window.refreshAdminSurveyViews = function () {
        populateSurveysProjectFilter();
        renderSurveysTable();
        renderOverviewData();
        if (window.LrsCsiEngine && typeof window.LrsCsiEngine.refresh === 'function') {
            window.LrsCsiEngine.refresh();
        }
    };

    window.onSurveyRecapPerPageChange = function () {
        const el = document.getElementById('surveys-recap-per-page');
        surveysRecapPerPage = Math.max(1, parseInt(el?.value || '10', 10) || 10);
        surveysRecapPage = 1;
        renderSurveysTable();
    };

    window.goToSurveyRecapPage = function (targetPage) {
        surveysRecapPage = Math.max(1, parseInt(targetPage, 10) || 1);
        renderSurveysTable();
    };

    function renderSurveysTable() {
        const tableBody = document.getElementById('table-surveys-body') || document.getElementById('surveys-table-body');
        const emptyState = document.getElementById('table-surveys-empty') || document.getElementById('surveys-empty-state');
        const pagBar = document.getElementById('surveys-recap-pagination-bar');
        const pagInfo = document.getElementById('surveys-recap-pagination-info');
        const pagControls = document.getElementById('surveys-recap-pagination-controls');
        if (!tableBody) return;

        const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
        const searchInput = ((document.getElementById('filter-surveys-search') || document.getElementById('filter-survey-search'))?.value || '').toLowerCase().trim();
        const categoryFilter = (document.getElementById('filter-surveys-category') || document.getElementById('filter-survey-category'))?.value || 'all';
        const projectFilter = document.getElementById('filter-surveys-project')?.value || 'all';
        const lowScoreFilter = document.getElementById('filter-surveys-low-score')?.value || 'all';

        const filtered = surveys
            .filter(s => {
                const matchCat = categoryFilter === 'all' || s.category_id === categoryFilter;
                let matchProj = true;
                if (projectFilter === 'GENERAL') {
                    matchProj = isGeneralSurveyItem(s);
                } else if (projectFilter !== 'all') {
                    matchProj = (s.project_name || '').toLowerCase() === projectFilter.toLowerCase();
                }
                const lowCount = (s.answers || []).filter(a => Number(a.kepuasan) > 0 && Number(a.kepuasan) < 4).length;
                const matchLowScore = lowScoreFilter === 'all'
                    || (lowScoreFilter === 'low_score' && lowCount > 0)
                    || (lowScoreFilter === 'all_good' && lowCount === 0);
                const reasonsJoined = (s.answers || []).map(a => a.reason || '').join(' ');
                const searchTarget = `${s.reference_no || ''} ${s.client_name || ''} ${s.respondent_id || ''} ${s.project_name || ''} ${s.accompanying_personnel || ''} ${reasonsJoined} ${isGeneralSurveyItem(s) ? 'survei umum general non-kontrak' : ''}`.toLowerCase();
                const matchSearch = !searchInput || searchTarget.includes(searchInput);
                return matchCat && matchProj && matchLowScore && matchSearch;
            })
            .sort((a, b) => {
                const timeA = a.submitted_at ? new Date(a.submitted_at).getTime() : 0;
                const timeB = b.submitted_at ? new Date(b.submitted_at).getTime() : 0;
                if (timeB !== timeA) return timeB - timeA;
                return surveys.indexOf(b) - surveys.indexOf(a);
            });

        // Update Counter Cards
        let totalSurveys = surveys.length;
        let countCatA = 0;
        let countCatB = 0;
        let countCatC = 0;

        surveys.forEach(s => {
            if (s.category_id === 'A') countCatA++;
            else if (s.category_id === 'B') countCatB++;
            else if (s.category_id === 'C') countCatC++;
        });

        const elTot = document.getElementById('stat-surveys-total') || document.getElementById('count-survey-total');
        const elCatA = document.getElementById('stat-surveys-cat-a') || document.getElementById('count-survey-very-sat');
        const elCatB = document.getElementById('stat-surveys-cat-b') || document.getElementById('count-survey-sat');
        const elCatC = document.getElementById('stat-surveys-cat-c') || document.getElementById('count-survey-warning');

        if (elTot) elTot.textContent = totalSurveys;
        if (elCatA) elCatA.textContent = countCatA;
        if (elCatB) elCatB.textContent = countCatB;
        if (elCatC) elCatC.textContent = countCatC;

        if (filtered.length === 0) {
            tableBody.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            if (pagBar) pagBar.classList.add('hidden');
            return;
        }

        if (emptyState) emptyState.classList.add('hidden');
        if (pagBar) pagBar.classList.remove('hidden');

        const totalFiltered = filtered.length;
        const totalPages = Math.max(1, Math.ceil(totalFiltered / surveysRecapPerPage));
        if (surveysRecapPage > totalPages) surveysRecapPage = totalPages;
        if (surveysRecapPage < 1) surveysRecapPage = 1;

        const startIdx = (surveysRecapPage - 1) * surveysRecapPerPage;
        const endIdx = Math.min(totalFiltered, startIdx + surveysRecapPerPage);
        const pageItems = filtered.slice(startIdx, endIdx);

        let html = '';
        pageItems.forEach((s, idx) => {
            const origIdx = surveys.indexOf(s);
            const refNo = s.reference_no || `SRV-${String(startIdx + idx + 1).padStart(4, '0')}`;
            const dateStr = s.submitted_at
                ? new Date(s.submitted_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                : '-';
            const catName = s.category_name || CATEGORY_NAMES[s.category_id] || 'Pelaksanaan Proyek';
            const isGeneral = isGeneralSurveyItem(s);

            let sumSat = 0;
            let sumImp = 0;
            let countAns = 0;
            const lowScoreAnswers = [];
            (s.answers || []).forEach(a => {
                if (a.kepuasan > 0) {
                    sumSat += parseFloat(a.kepuasan);
                    sumImp += parseFloat(a.kepentingan || 0);
                    countAns++;
                    if (parseFloat(a.kepuasan) < 4) {
                        lowScoreAnswers.push(a);
                    }
                }
            });
            const scorePct = countAns > 0 ? ((sumSat / (countAns * 5)) * 100).toFixed(1) : '80.0';
            const impPct = countAns > 0 && sumImp > 0 ? ((sumImp / (countAns * 5)) * 100).toFixed(1) : '80.0';
            const lowScoreBadge = lowScoreAnswers.length > 0
                ? `<button type="button"
                           onclick="openSurveyDetailModal(${origIdx})"
                           title="Klik untuk melihat alasan wajib skor kepuasan < 4"
                           class="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer">
                       <span>&#9888; ${lowScoreAnswers.length} Skor &lt; 4 (Ada Alasan)</span>
                   </button>`
                : '';

            const generalBadge = isGeneral
                ? `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-50 text-sky-700 border border-sky-200 ml-1.5">Survei Umum</span>`
                : '';

            html += `
                <tr class="hover:bg-slate-50/80 transition-colors border-b border-slate-100 text-xs">
                    <td class="px-4 py-3.5 font-black text-[#003B73] whitespace-nowrap">
                        ${escapeHtml(refNo)}
                    </td>
                    <td class="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                        ${escapeHtml(dateStr)}
                    </td>
                    <td class="px-4 py-3.5">
                        <div class="font-bold text-slate-800 flex flex-wrap items-center gap-1">
                            <span>${escapeHtml(s.project_name || (isGeneral ? 'Survei Umum (Non-Kontrak)' : '-'))}</span>
                            ${generalBadge}
                        </div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(s.client_name || s.respondent_id || 'PIC Responden')}</div>
                    </td>
                    <td class="px-4 py-3.5">
                        <span class="px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#003B73] border border-blue-100">
                            ${escapeHtml(catName)}
                        </span>
                    </td>
                    <td class="px-4 py-3.5 text-slate-700 font-semibold">
                        ${escapeHtml(s.accompanying_personnel || (isGeneral ? 'Layanan Umum LRS' : 'Ir. Dwi Suryanto, S.T.'))}
                    </td>
                    <td class="px-4 py-3.5">
                        <div class="flex flex-col items-start gap-0.5">
                            <span class="inline-flex items-center gap-1 font-black text-xs px-2.5 py-0.5 rounded-md ${parseFloat(scorePct) >= 80 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}">
                                Kepuasan: ${scorePct}%
                            </span>
                            <span class="text-[10px] text-slate-500 font-semibold pl-0.5">
                                Kepentingan: ${impPct}%
                            </span>
                            ${lowScoreBadge}
                        </div>
                    </td>
                    <td class="px-4 py-3.5 text-center whitespace-nowrap">
                        <div class="inline-flex items-center justify-center gap-1.5">
                            <button type="button"
                                    onclick="openEditSurveyMetadataModal(${origIdx})"
                                    title="Edit Metadata Responden"
                                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-white bg-slate-100 hover:bg-[#003B73] border border-slate-200 hover:border-[#003B73] shadow-2xs transition-colors cursor-pointer">
                                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                <span>Edit</span>
                            </button>
                            <button type="button"
                                    onclick="openSurveyDetailModal(${origIdx})"
                                    class="px-3 py-1.5 rounded-xl text-xs font-bold text-[#003B73] bg-blue-50 hover:bg-blue-100 border border-blue-200/60 shadow-2xs transition-colors cursor-pointer">
                                Rincian
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });

        tableBody.innerHTML = html;

        if (pagInfo) {
            pagInfo.textContent = `Menampilkan ${startIdx + 1}–${endIdx} dari ${totalFiltered} responden`;
        }
        if (pagControls) {
            pagControls.innerHTML = buildSmartPaginationHtml(surveysRecapPage, totalPages, 'goToSurveyRecapPage');
        }
    }

    window.openSurveyDetailModal = function (origIdx) {
        const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
        const survey = surveys[origIdx];
        if (!survey) return;

        const modal = document.getElementById('surveyDetailModal');
        if (!modal) return;

        const isGeneral = isGeneralSurveyItem(survey);

        // Header & Metadata
        const elRef = document.getElementById('modal-survey-ref') || document.getElementById('detail-survey-ref');
        const elCatBadge = document.getElementById('modal-survey-category-badge');
        const elDate = document.getElementById('modal-survey-datetime') || document.getElementById('detail-survey-date');
        const elClientName = document.getElementById('modal-survey-client-name') || document.getElementById('detail-survey-client');
        const elClientRole = document.getElementById('modal-survey-client-role');
        const elProject = document.getElementById('modal-survey-project-name') || document.getElementById('detail-survey-project');
        const elPersonnel = document.getElementById('modal-survey-personnel-name') || document.getElementById('detail-survey-personnel');
        const elNotifStatus = document.getElementById('modal-survey-notif-status');
        const elNotes = document.getElementById('modal-survey-notes') || document.getElementById('detail-survey-notes');
        const elAttachWrap = document.getElementById('modal-survey-attachment-wrap');
        const elAttachName = document.getElementById('modal-survey-attachment-name') || document.getElementById('detail-survey-attachment');
        const elIndTable = document.getElementById('modal-survey-answers-body') || document.getElementById('detail-survey-indicators');

        const catName = survey.category_name || CATEGORY_NAMES[survey.category_id] || 'Pelaksanaan Proyek';

        if (elRef) elRef.textContent = survey.reference_no || 'SRV-LRS';
        if (elCatBadge) elCatBadge.textContent = isGeneral ? `${catName} · Survei Umum` : catName;
        if (elDate) {
            elDate.textContent = survey.submitted_at
                ? new Date(survey.submitted_at).toLocaleString('id-ID')
                : '-';
        }
        if (elClientName) elClientName.textContent = survey.client_name || survey.respondent_id || 'PIC Klien';
        if (elClientRole) elClientRole.textContent = survey.client_role ? `${survey.client_role} • ${survey.project_name || ''}` : 'Responden Lapangan';
        if (elProject) elProject.textContent = (survey.project_name || '-') + (isGeneral ? ' (Survei Umum)' : '');
        if (elPersonnel) elPersonnel.textContent = `Personel Pendamping: ${survey.accompanying_personnel || (isGeneral ? 'Layanan Umum LRS' : 'Ir. Dwi Suryanto, S.T.')}`;

        if (elNotifStatus) {
            elNotifStatus.textContent = `Simulasi notifikasi otomatis diteruskan ke ${survey.accompanying_personnel || 'Personel Pendamping'} via WhatsApp.`;
        }

        if (elNotes) elNotes.textContent = survey.general_notes ? `"${survey.general_notes}"` : 'Tidak ada catatan khusus yang disampaikan.';

        if (elAttachWrap) {
            if (survey.attachment_name) {
                elAttachWrap.classList.remove('hidden');
                if (elAttachName) elAttachName.textContent = survey.attachment_name;
            } else {
                elAttachWrap.classList.add('hidden');
            }
        }

        // Ringkasan Alasan Wajib Skor < 4 + Tabel Indikator dengan Pagination
        activeDetailSurveyIdx = origIdx;
        surveyModalAnswersPage = 1;
        surveyModalIndicatorFilter = 'all';
        renderSurveyModalLowScoreReasons(survey);
        renderSurveyModalAnswersTable(survey);

        modal.classList.remove('hidden');
        modal.classList.add('flex');
    };

    window.setSurveyModalIndicatorFilter = function (filterType) {
        surveyModalIndicatorFilter = filterType === 'low' ? 'low' : 'all';
        surveyModalAnswersPage = 1;
        renderSurveyModalAnswersTable();
    };

    function renderSurveyModalLowScoreReasons(survey) {
        const section = document.getElementById('modal-survey-low-score-section');
        const badge = document.getElementById('modal-survey-low-score-badge');
        const listEl = document.getElementById('modal-survey-low-score-list');
        if (!section || !listEl) return;

        const lowAnswers = (survey?.answers || []).filter(a => Number(a.kepuasan) > 0 && Number(a.kepuasan) < 4);
        if (badge) badge.textContent = `${lowAnswers.length} Indikator`;

        if (lowAnswers.length === 0) {
            section.classList.add('hidden');
            listEl.innerHTML = '';
            return;
        }

        section.classList.remove('hidden');
        listEl.innerHTML = lowAnswers.map(a => {
            const meta = INDICATOR_MAP[a.question_id] || { code: a.question_id, title: `Indikator ${a.question_id}` };
            const satScore = Number(a.kepuasan) || 0;
            const satPct = toPercentNum(satScore).toFixed(1);
            const reasonText = a.reason
                ? escapeHtml(a.reason)
                : 'Tidak ada alasan tertulis yang tercatat pada data ini.';

            return `
                <div class="rounded-xl bg-white border border-rose-200/80 p-3 shadow-2xs space-y-1.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                            <span class="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 font-black text-[10px]">${escapeHtml(meta.code)}</span>
                            <span class="text-xs font-extrabold text-slate-800">${escapeHtml(meta.title)}</span>
                        </div>
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-50 text-rose-700 border border-rose-200 shrink-0 tabular-nums">
                            Skor ${satScore}/5 (${satPct}%)
                        </span>
                    </div>
                    <div class="text-xs text-rose-800 bg-rose-50/70 rounded-lg px-3 py-2 border border-rose-100 leading-relaxed">
                        <span class="font-bold">Alasan Klien:</span> &ldquo;${reasonText}&rdquo;
                    </div>
                </div>
            `;
        }).join('');
    }

    window.onSurveyModalAnswersPerPageChange = function () {
        const el = document.getElementById('survey-modal-answers-per-page');
        surveyModalAnswersPerPage = Math.max(1, parseInt(el?.value || '5', 10) || 5);
        surveyModalAnswersPage = 1;
        renderSurveyModalAnswersTable();
    };

    window.goToSurveyModalAnswersPage = function (targetPage) {
        surveyModalAnswersPage = Math.max(1, parseInt(targetPage, 10) || 1);
        renderSurveyModalAnswersTable();
    };

    function renderSurveyModalAnswersTable(surveyObj) {
        const elIndTable = document.getElementById('modal-survey-answers-body') || document.getElementById('detail-survey-indicators');
        if (!elIndTable) return;

        let survey = surveyObj;
        if (!survey && activeDetailSurveyIdx !== null) {
            const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
            survey = surveys[activeDetailSurveyIdx];
        }
        const allAnswers = Array.isArray(survey?.answers) ? survey.answers : [];
        const lowCount = allAnswers.filter(a => Number(a.kepuasan) > 0 && Number(a.kepuasan) < 4).length;

        const elLowCount = document.getElementById('modal-ind-low-count');
        if (elLowCount) elLowCount.textContent = String(lowCount);

        const btnAll = document.getElementById('btn-modal-ind-all');
        const btnLow = document.getElementById('btn-modal-ind-low');
        if (btnAll && btnLow) {
            const isLow = surveyModalIndicatorFilter === 'low';
            btnAll.className = !isLow
                ? 'px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-[#003B73] text-white shadow-2xs transition-all cursor-pointer'
                : 'px-2.5 py-1 rounded-lg text-[10px] font-bold text-slate-600 hover:text-slate-900 transition-all cursor-pointer';
            btnLow.className = isLow
                ? 'px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-rose-600 text-white shadow-2xs transition-all flex items-center gap-1 cursor-pointer'
                : 'px-2.5 py-1 rounded-lg text-[10px] font-bold text-slate-600 hover:text-slate-900 transition-all flex items-center gap-1 cursor-pointer';
        }

        const answers = surveyModalIndicatorFilter === 'low'
            ? allAnswers.filter(a => Number(a.kepuasan) > 0 && Number(a.kepuasan) < 4)
            : allAnswers;

        if (answers.length === 0) {
            const emptyMsg = allAnswers.length === 0
                ? 'Tidak ada rincian jawaban.'
                : 'Tidak ada indikator dengan skor kepuasan di bawah 4 pada survei ini.';
            elIndTable.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-slate-400">${emptyMsg}</td></tr>`;
            const bar = document.getElementById('survey-modal-answers-pagination-bar');
            if (bar) bar.classList.add('hidden');
            return;
        }

        const pag = paginateTableSlice({
            items: answers,
            currentPage: surveyModalAnswersPage,
            perPage: surveyModalAnswersPerPage,
            perPageSelectId: 'survey-modal-answers-per-page',
            barId: 'survey-modal-answers-pagination-bar',
            infoId: 'survey-modal-answers-pagination-info',
            controlsId: 'survey-modal-answers-pagination-controls',
            unitLabel: 'indikator',
            goToFnName: 'goToSurveyModalAnswersPage'
        });
        surveyModalAnswersPage = pag.currentPage;
        surveyModalAnswersPerPage = pag.perPage;

        let indHtml = '';
        pag.pageItems.forEach(a => {
            const meta = INDICATOR_MAP[a.question_id] || { code: a.question_id, title: `Indikator ${a.question_id}` };
            const imp = parseFloat(a.kepentingan) || 0;
            const sat = parseFloat(a.kepuasan) || 0;
            const satPctNum = toPercentNum(sat);
            const impPctNum = toPercentNum(imp);
            const gapPctNum = satPctNum - impPctNum;
            const gapStr = (gapPctNum >= 0 ? '+' : '') + gapPctNum.toFixed(1) + '%';
            const gapColor = gapPctNum >= 0 ? 'text-emerald-600' : 'text-rose-600';
            const isLowScore = sat > 0 && sat < 4;

            indHtml += `
                <tr class="border-b border-slate-100 text-xs transition-colors ${isLowScore ? 'bg-rose-50/45 hover:bg-rose-50/70' : 'hover:bg-slate-50/60'}">
                    <td class="py-2.5 px-3 font-bold ${isLowScore ? 'text-rose-700' : 'text-[#003B73]'}">${escapeHtml(meta.code)}</td>
                    <td class="py-2.5 px-3 text-slate-700">
                        <div class="flex flex-wrap items-center gap-1.5">
                            <span class="font-semibold text-slate-800">${escapeHtml(meta.title)}</span>
                            ${isLowScore ? `<span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 border border-rose-200 text-[9px] font-black">Skor ${sat}/5</span>` : ''}
                        </div>
                        ${a.reason
                            ? `<div class="mt-1.5 rounded-lg bg-rose-50 border border-rose-200/80 px-2.5 py-1.5 text-[11px] text-rose-800 leading-snug"><strong class="font-extrabold">Alasan Wajib (Skor &lt; 4):</strong> ${escapeHtml(a.reason)}</div>`
                            : (isLowScore ? '<div class="mt-1 text-[11px] text-slate-400 italic">Tidak ada alasan tertulis tercatat.</div>' : '')}
                    </td>
                    <td class="py-2.5 px-3 text-center font-black tabular-nums ${isLowScore ? 'text-rose-700' : 'text-[#003B73]'}">${satPctNum.toFixed(1)}%</td>
                    <td class="py-2.5 px-3 text-center font-bold text-slate-600 tabular-nums">${impPctNum.toFixed(1)}%</td>
                    <td class="py-2.5 px-3 text-center font-black tabular-nums ${gapColor}">${gapStr}</td>
                </tr>
            `;
        });
        elIndTable.innerHTML = indHtml;
    }

    window.closeSurveyDetailModal = function () {
        const modal = document.getElementById('surveyDetailModal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    };

    window.exportSurveysCsv = function () {
        const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
        if (surveys.length === 0) {
            showAdminToast('Belum ada data survei untuk diekspor.');
            return;
        }

        let csv = '\uFEFF';
        csv += 'PT Len Railway Systems - Rekap Data Survei Kepentingan dan Kepuasan\n';
        csv += 'Nomor Referensi,Tanggal,Klien,Role,Proyek,Sumber Survei,Kategori,Personel Pendamping,Tingkat Kepuasan (%),Tingkat Kepentingan (%),Selisih Kepentingan & Kepuasan (%),Catatan,Lampiran\n';

        surveys.forEach(s => {
            const dateStr = s.submitted_at ? new Date(s.submitted_at).toLocaleString('id-ID') : '-';
            const cleanNotes = (s.general_notes || '').replace(/"/g, '""');
            let sumImp = 0, sumSat = 0, cnt = 0;
            (s.answers || []).forEach(a => {
                if (a.kepentingan > 0 && a.kepuasan > 0) {
                    sumImp += parseFloat(a.kepentingan);
                    sumSat += parseFloat(a.kepuasan);
                    cnt++;
                }
            });
            const satPct = cnt > 0 ? ((sumSat / (cnt * 5)) * 100).toFixed(1) : '80.0';
            const impPct = cnt > 0 ? ((sumImp / (cnt * 5)) * 100).toFixed(1) : '80.0';
            const gapNum = parseFloat(satPct) - parseFloat(impPct);
            const gapPct = (gapNum >= 0 ? '+' : '') + gapNum.toFixed(1) + '%';
            const sourceLabel = isGeneralSurveyItem(s) ? 'Survei Umum' : 'Proyek Kontrak';

            csv += `"${s.reference_no || '-'}","${dateStr}","${s.client_name || s.respondent_id || '-'}","${s.client_role || '-'}","${s.project_name || '-'}","${sourceLabel}","${s.category_name || s.category_id || '-'}","${s.accompanying_personnel || '-'}","${satPct}%","${impPct}%","${gapPct}","${cleanNotes}","${s.attachment_name || '-'}"\n`;
        });

        downloadCsvFile(csv, 'rekap-survei-kepentingan-dan-kepuasan-lrs.csv');
        showAdminToast('Data survei berhasil diekspor ke CSV.');
    };

    /**
     * =========================================================================
     * 6. SECTION 3: KELUHAN (TABEL & KANBAN INTERAKTIF)
     * =========================================================================
     */
    let currentComplaintFilterStatus = 'all';

    window.switchComplaintView = function (viewType) {
        const tableContainer = document.getElementById('container-complaint-table');
        const kanbanContainer = document.getElementById('container-complaint-kanban');
        const btnTable = document.getElementById('btn-view-complaint-table');
        const btnKanban = document.getElementById('btn-view-complaint-kanban');

        if (viewType === 'table') {
            if (tableContainer) tableContainer.classList.remove('hidden');
            if (kanbanContainer) kanbanContainer.classList.add('hidden');
            if (btnTable) btnTable.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-[#003B73] text-white shadow-xs flex items-center gap-1.5 cursor-pointer';
            if (btnKanban) btnKanban.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 flex items-center gap-1.5 cursor-pointer';
        } else {
            if (tableContainer) tableContainer.classList.add('hidden');
            if (kanbanContainer) kanbanContainer.classList.remove('hidden');
            if (btnKanban) btnKanban.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition-all bg-[#003B73] text-white shadow-xs flex items-center gap-1.5 cursor-pointer';
            if (btnTable) btnTable.className = 'px-3 py-1.5 rounded-lg text-xs font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 flex items-center gap-1.5 cursor-pointer';
        }
    };

    window.filterComplaintsByStatus = function (status) {
        currentComplaintFilterStatus = status;
        complaintsPage = 1;
        const mapIds = {
            'all': 'filter-status-all',
            'Open': 'filter-status-open',
            'In Progress': 'filter-status-progress',
            'Resolved': 'filter-status-resolved'
        };
        Object.keys(mapIds).forEach(stKey => {
            const btn = document.getElementById(mapIds[stKey]);
            if (btn) {
                if (stKey === status) {
                    btn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-extrabold border bg-[#003B73] text-white border-[#003B73] shadow-xs cursor-pointer transition-all';
                } else {
                    btn.className = 'px-3.5 py-1.5 rounded-xl text-xs font-extrabold border bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300 shadow-2xs cursor-pointer transition-all';
                }
            }
        });
        renderComplaintsView();
    };

    window.onComplaintFilterChange = function () {
        complaintsPage = 1;
        renderComplaintsView();
    };
    window.onKanbanFilterChange = window.onComplaintFilterChange;

    window.onComplaintsPerPageChange = function () {
        const el = document.getElementById('complaints-per-page');
        complaintsPerPage = Math.max(1, parseInt(el?.value || '10', 10) || 10);
        complaintsPage = 1;
        renderComplaintsTable();
    };

    window.goToComplaintsPage = function (targetPage) {
        complaintsPage = Math.max(1, parseInt(targetPage, 10) || 1);
        renderComplaintsTable();
    };

    function renderComplaintsView() {
        renderComplaintsTable();
        renderKanbanBoard();
        updateSlaPills();
    }

    function renderComplaintsTable() {
        const tbody = document.getElementById('table-complaints-body') || document.getElementById('complaints-table-body');
        const emptyState = document.getElementById('table-complaints-empty');
        const pagBar = document.getElementById('complaints-pagination-bar');
        if (!tbody) return;

        const complaints = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
        const searchInput = ((document.getElementById('filter-kanban-search') || document.getElementById('filter-complaint-search'))?.value || '').toLowerCase().trim();
        const categoryFilter = (document.getElementById('filter-kanban-category') || document.getElementById('filter-complaint-category'))?.value || 'all';

        // Update counter filter buttons
        const countAllEl = document.getElementById('count-complaints-all');
        const countOpenEl = document.getElementById('count-complaints-open');
        const countProgressEl = document.getElementById('count-complaints-progress');
        const countResolvedEl = document.getElementById('count-complaints-resolved');
        if (countAllEl) countAllEl.textContent = complaints.length;
        if (countOpenEl) countOpenEl.textContent = complaints.filter(c => (c.status || '').toLowerCase() === 'open').length;
        if (countProgressEl) countProgressEl.textContent = complaints.filter(c => (c.status || '').toLowerCase() === 'in progress').length;
        if (countResolvedEl) countResolvedEl.textContent = complaints.filter(c => (c.status || '').toLowerCase() === 'resolved').length;

        const filtered = complaints
            .filter(c => {
                const matchStatus = currentComplaintFilterStatus === 'all' || (c.status || '').toLowerCase() === currentComplaintFilterStatus.toLowerCase();
                const matchCat = categoryFilter === 'all' || (c.category || '').toLowerCase().includes(categoryFilter.toLowerCase());
                const textTarget = `${c.ticket_id || ''} ${c.reporter_name || c.client_name || ''} ${c.project_name || ''} ${c.title || c.subject || ''} ${c.description || ''}`.toLowerCase();
                const matchSearch = !searchInput || textTarget.includes(searchInput);
                return matchStatus && matchCat && matchSearch;
            })
            .sort((a, b) => {
                const ta = new Date(a.created_at || 0).getTime() || 0;
                const tb = new Date(b.created_at || 0).getTime() || 0;
                return tb - ta;
            });

        if (filtered.length === 0) {
            tbody.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            if (pagBar) pagBar.classList.add('hidden');
            return;
        }

        if (emptyState) emptyState.classList.add('hidden');

        const pag = paginateTableSlice({
            items: filtered,
            currentPage: complaintsPage,
            perPage: complaintsPerPage,
            perPageSelectId: 'complaints-per-page',
            barId: 'complaints-pagination-bar',
            infoId: 'complaints-pagination-info',
            controlsId: 'complaints-pagination-controls',
            unitLabel: 'tiket keluhan',
            goToFnName: 'goToComplaintsPage'
        });
        complaintsPage = pag.currentPage;
        complaintsPerPage = pag.perPage;

        let html = '';
        pag.pageItems.forEach(c => {
            const dateStr = c.created_at ? new Date(c.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
            const slaText = getSlaBadgeHtml(c);
            const safeId = escapeHtml(c.ticket_id);
            const reporterLabel = c.reporter_name || c.client_name || 'Klien';
            const titleLabel = c.title || c.subject || c.description;

            html += `
                <tr class="hover:bg-slate-50/80 transition-colors border-b border-slate-100 text-xs">
                    <td class="px-4 py-3.5 font-black text-[#003B73] whitespace-nowrap">
                        ${safeId}
                    </td>
                    <td class="px-4 py-3.5 whitespace-nowrap">
                        <div class="text-slate-600 font-semibold">${escapeHtml(dateStr)}</div>
                        <div class="mt-0.5">${slaText}</div>
                    </td>
                    <td class="px-4 py-3.5">
                        <div class="font-bold text-slate-800">${escapeHtml(c.project_name || '-')}</div>
                        <div class="text-[11px] text-slate-500">${escapeHtml(reporterLabel)}</div>
                    </td>
                    <td class="px-4 py-3.5 max-w-xs">
                        <span class="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 mb-1">
                            ${escapeHtml(c.category || 'Teknis')}
                        </span>
                        <div class="font-bold text-slate-800 truncate">${escapeHtml(titleLabel)}</div>
                    </td>
                    <td class="px-4 py-3.5">
                        <select data-ticket-id="${safeId}"
                                onchange="changeComplaintStatus(this.dataset.ticketId, this.value)"
                                class="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-bold ${getStatusColorClass(c.status)} focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer shadow-2xs">
                            <option value="Open" ${c.status === 'Open' ? 'selected' : ''}>Masuk (Open)</option>
                            <option value="In Progress" ${c.status === 'In Progress' ? 'selected' : ''}>Dalam Proses</option>
                            <option value="Resolved" ${c.status === 'Resolved' ? 'selected' : ''}>Selesai</option>
                        </select>
                    </td>
                    <td class="px-4 py-3.5 text-slate-700 font-semibold">
                        ${escapeHtml(c.pic || 'Belum Ditugaskan')}
                    </td>
                    <td class="px-4 py-3.5 text-center whitespace-nowrap">
                        <button type="button"
                                data-ticket-id="${safeId}"
                                onclick="openTicketModal(this.dataset.ticketId)"
                                class="px-3 py-1.5 rounded-xl text-xs font-bold text-[#003B73] bg-blue-50 hover:bg-blue-100 border border-blue-200/60 shadow-2xs transition-colors cursor-pointer">
                            Tindak Lanjut
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }

    function getStatusColorClass(status) {
        if (status === 'Open') return 'text-rose-700 bg-rose-50 border-rose-200';
        if (status === 'In Progress') return 'text-amber-700 bg-amber-50 border-amber-200';
        if (status === 'Resolved') return 'text-emerald-700 bg-emerald-50 border-emerald-200';
        return 'text-slate-700 bg-slate-50 border-slate-200';
    }

    function getSlaBadgeHtml(complaint) {
        if (complaint.status === 'Resolved') {
            return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200">✓ Selesai</span>`;
        }

        const now = new Date();
        const created = new Date(complaint.created_at || now);
        const hoursPassed = (now - created) / (1000 * 3600);
        const slaHours = complaint.sla_hours || 24;

        if (hoursPassed > slaHours) {
            return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black bg-rose-50 text-rose-700 border border-rose-200 animate-pulse">Melewati SLA</span>`;
        } else if (hoursPassed > slaHours * 0.7) {
            return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black bg-amber-50 text-amber-700 border border-amber-200">Mendekati Batas</span>`;
        }
        return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200">Tepat Waktu</span>`;
    }

    window.changeComplaintStatus = function (ticketId, newStatus) {
        try {
            const complaints = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
            const complaint = complaints.find(c => c.ticket_id === ticketId);
            if (!complaint) return;

            const nowIso = new Date().toISOString();
            complaint.status = newStatus;
            if (newStatus === 'In Progress' && !complaint.in_progress_at) {
                complaint.in_progress_at = nowIso;
            }
            if (newStatus === 'Resolved' && !complaint.resolved_at) {
                complaint.resolved_at = nowIso;
            }
            if (!complaint.audit_trail) complaint.audit_trail = [];
            complaint.audit_trail.push({
                timestamp: nowIso,
                status: newStatus,
                note: `Status tiket diubah menjadi "${newStatus}" melalui dashboard admin.`
            });
            if (Array.isArray(complaint.timeline_notes)) {
                complaint.timeline_notes.push({
                    timestamp: nowIso,
                    status: newStatus,
                    pic_name: complaint.pic_name || complaint.pic || null,
                    note: `Status tiket diubah menjadi "${newStatus}" melalui dashboard admin.`
                });
            }

            localStorage.setItem('lrs_complaint_data', JSON.stringify(complaints));
            updateComplaintTabBadge();
            renderComplaintsView();
            renderOverviewData();
            showAdminToast(`Status tiket ${ticketId} berhasil diperbarui.`);
        } catch (e) {
            console.error('Error saat mengubah status keluhan:', e);
        }
    };

    function updateSlaPills() {
        const complaints = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
        let overdue = 0;
        let warning = 0;
        let ontrack = 0;

        const now = new Date();
        complaints.forEach(c => {
            if (c.status === 'Resolved') {
                ontrack++;
            } else {
                const hours = (now - new Date(c.created_at || now)) / (1000 * 3600);
                const sla = c.sla_hours || 24;
                if (hours > sla) overdue++;
                else if (hours > sla * 0.7) warning++;
                else ontrack++;
            }
        });

        const pillOverdue = document.getElementById('sla-pill-overdue');
        const pillWarning = document.getElementById('sla-pill-warning');
        const pillOntrack = document.getElementById('sla-pill-ontrack');

        if (pillOverdue) pillOverdue.textContent = `${overdue} Melewati Batas`;
        if (pillWarning) pillWarning.textContent = `${warning} Mendekati Batas`;
        if (pillOntrack) pillOntrack.textContent = `${ontrack} Tepat Waktu`;
    }

    function renderKanbanBoard() {
        const complaints = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');

        const colOpen = document.getElementById('cards-col-open');
        const colProgress = document.getElementById('cards-col-progress');
        const colResolved = document.getElementById('cards-col-resolved');

        const countOpen = document.getElementById('count-col-open');
        const countProgress = document.getElementById('count-col-progress');
        const countResolved = document.getElementById('count-col-resolved');

        if (!colOpen || !colProgress || !colResolved) return;

        let cardsOpen = '';
        let cardsProgress = '';
        let cardsResolved = '';

        let nOpen = 0, nProgress = 0, nResolved = 0;

        complaints.forEach(c => {
            const st = (c.status || '').toLowerCase();
            const cardHtml = createKanbanCardHtml(c);

            if (st === 'open') {
                cardsOpen += cardHtml;
                nOpen++;
            } else if (st === 'in progress') {
                cardsProgress += cardHtml;
                nProgress++;
            } else if (st === 'resolved') {
                cardsResolved += cardHtml;
                nResolved++;
            }
        });

        colOpen.innerHTML = cardsOpen || '<div class="p-4 text-center text-slate-400 text-xs">Kosong</div>';
        colProgress.innerHTML = cardsProgress || '<div class="p-4 text-center text-slate-400 text-xs">Kosong</div>';
        colResolved.innerHTML = cardsResolved || '<div class="p-4 text-center text-slate-400 text-xs">Kosong</div>';

        if (countOpen) countOpen.textContent = nOpen;
        if (countProgress) countProgress.textContent = nProgress;
        if (countResolved) countResolved.textContent = nResolved;
    }

    function createKanbanCardHtml(c) {
        const safeId = escapeHtml(c.ticket_id);
        return `
            <div class="bg-white rounded-xl p-3.5 border border-slate-200/90 shadow-2xs hover:shadow-xs hover:border-slate-300 transition-all cursor-grab"
                 draggable="true"
                 data-ticket-id="${safeId}"
                 ondragstart="handleDragStart(event, this.dataset.ticketId)">
                <div class="flex items-center justify-between gap-2 mb-1.5">
                    <span class="text-[10px] font-black text-[#003B73]">${safeId}</span>
                    <span class="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-slate-100 text-slate-700">
                        ${escapeHtml(c.category || 'Teknis')}
                    </span>
                </div>
                <h4 class="text-xs font-bold text-slate-800 line-clamp-2 mb-1">${escapeHtml(c.title || c.subject || c.description)}</h4>
                <div class="text-[10px] text-slate-500 font-medium truncate mb-2">${escapeHtml(c.project_name || '-')}</div>
                <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                    <span class="font-semibold text-slate-600 truncate">PIC: ${escapeHtml(c.pic || 'Belum Ditugaskan')}</span>
                    <button type="button"
                            data-ticket-id="${safeId}"
                            onclick="openTicketModal(this.dataset.ticketId)"
                            class="font-bold text-[#003B73] hover:underline cursor-pointer">
                        Detail →
                    </button>
                </div>
            </div>
        `;
    }

    window.handleDragStart = function (e, ticketId) {
        e.dataTransfer.setData('text/plain', ticketId);
    };

    window.handleDragOver = function (e, status) {
        e.preventDefault();
        const col = e.currentTarget;
        if (col) col.classList.add('bg-blue-50/50');
    };

    window.handleDragLeave = function (e, status) {
        const col = e.currentTarget;
        if (col) col.classList.remove('bg-blue-50/50');
    };

    window.handleDrop = function (e, targetStatus) {
        e.preventDefault();
        const col = e.currentTarget;
        if (col) col.classList.remove('bg-blue-50/50');

        const ticketId = e.dataTransfer.getData('text/plain');
        if (ticketId) {
            window.changeComplaintStatus(ticketId, targetStatus);
        }
    };

    // Modal Tindak Lanjut Keluhan
    window.openTicketModal = function (ticketId) {
        const complaints = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
        const complaint = complaints.find(c => c.ticket_id === ticketId);
        if (!complaint) return;

        activeTicketId = ticketId;
        const modal = document.getElementById('ticketModal');
        if (!modal) return;

        const elId = document.getElementById('modal-ticket-id') || document.getElementById('ticket-modal-id');
        const elStatusBadge = document.getElementById('modal-status-badge');
        const elPriorityBadge = document.getElementById('modal-priority-badge');
        const elTitle = document.getElementById('modal-subject') || document.getElementById('ticket-modal-title');
        const elProject = document.getElementById('modal-project-name') || document.getElementById('ticket-modal-project');
        const elClient = document.getElementById('ticket-modal-client');
        const elDesc = document.getElementById('modal-description') || document.getElementById('ticket-modal-desc');
        const elCreatedAt = document.getElementById('modal-created-at');
        const elCategory = document.getElementById('modal-category');
        const elSlaText = document.getElementById('modal-sla-text');
        const elPic = document.getElementById('modal-pic-input') || document.getElementById('ticket-form-pic');
        const elRca = document.getElementById('modal-rca-input') || document.getElementById('ticket-form-rca');
        const elCapa = document.getElementById('modal-capa-input') || document.getElementById('ticket-form-capa');
        const elStatus = document.getElementById('modal-status-select') || document.getElementById('ticket-form-status');
        const elTimeline = document.getElementById('modal-audit-trail') || document.getElementById('ticket-audit-timeline');

        if (elId) elId.textContent = complaint.ticket_id;
        if (elStatusBadge) elStatusBadge.textContent = complaint.status || 'Open';
        if (elPriorityBadge) elPriorityBadge.textContent = complaint.urgency || 'Sedang';
        if (elTitle) elTitle.textContent = complaint.title || complaint.subject || complaint.description;
        if (elProject) elProject.textContent = `${complaint.project_name || '-'} · ${complaint.reporter_name || complaint.client_name || 'Klien'}`;
        if (elClient) elClient.textContent = complaint.reporter_name || complaint.client_name || 'Klien';
        if (elDesc) elDesc.textContent = complaint.description || '-';
        if (elCreatedAt) elCreatedAt.textContent = complaint.created_at ? new Date(complaint.created_at).toLocaleString('id-ID') : '-';
        if (elCategory) elCategory.textContent = complaint.category || 'Teknis';
        if (elSlaText) elSlaText.textContent = `${complaint.sla_hours || 24} Jam`;

        if (elPic) elPic.value = complaint.pic_name || complaint.pic || '';
        if (elRca) elRca.value = complaint.root_cause || complaint.rca || '';
        if (elCapa) elCapa.value = complaint.action_taken || complaint.capa || '';
        if (elStatus) elStatus.value = complaint.status || 'Open';

        if (elTimeline) {
            const auditTrail = complaint.audit_trail || [];
            elTimeline.innerHTML = auditTrail.map(a => `
                <div class="relative pl-6 pb-4 border-l-2 border-slate-200 last:border-transparent last:pb-0">
                    <span class="absolute -left-[5px] top-0.5 w-2 h-2 rounded-full bg-[#003B73]"></span>
                    <div class="flex items-center justify-between text-[10px] text-slate-400 font-semibold mb-0.5">
                        <span>${escapeHtml(new Date(a.timestamp).toLocaleString('id-ID'))}</span>
                        <span class="font-bold text-slate-700">${escapeHtml(a.status)}</span>
                    </div>
                    <p class="text-[11px] text-slate-600">${escapeHtml(a.note)}</p>
                </div>
            `).join('') || '<p class="text-xs text-slate-400">Belum ada riwayat aktivitas.</p>';
        }

        modal.classList.remove('hidden');
        modal.classList.add('flex');
    };

    window.closeTicketModal = function () {
        const modal = document.getElementById('ticketModal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
        activeTicketId = null;
    };

    window.saveTicketDetails = function (e) {
        if (e) e.preventDefault();
        if (!activeTicketId) return;

        try {
            const complaints = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
            const complaint = complaints.find(c => c.ticket_id === activeTicketId);
            if (!complaint) return;

            const pic = (document.getElementById('modal-pic-input') || document.getElementById('ticket-form-pic'))?.value.trim() || '';
            const rca = (document.getElementById('modal-rca-input') || document.getElementById('ticket-form-rca'))?.value.trim() || '';
            const capa = (document.getElementById('modal-capa-input') || document.getElementById('ticket-form-capa'))?.value.trim() || '';
            const status = (document.getElementById('modal-status-select') || document.getElementById('ticket-form-status'))?.value || 'Open';

            const nowIso = new Date().toISOString();
            complaint.pic = pic;
            complaint.pic_name = pic || null;
            complaint.rca = rca;
            complaint.root_cause = rca || null;
            complaint.capa = capa;
            complaint.action_taken = capa || null;
            complaint.status = status;

            if (status === 'In Progress' && !complaint.in_progress_at) {
                complaint.in_progress_at = nowIso;
            }
            if (status === 'Resolved' && !complaint.resolved_at) {
                complaint.resolved_at = nowIso;
            }

            const noteText = `Catatan tindak lanjut diperbarui: PIC ${pic || '-'}, status ${status}.`;
            if (!complaint.audit_trail) complaint.audit_trail = [];
            complaint.audit_trail.push({
                timestamp: nowIso,
                status: status,
                note: noteText
            });
            if (!Array.isArray(complaint.timeline_notes)) {
                complaint.timeline_notes = [];
            }
            complaint.timeline_notes.push({
                timestamp: nowIso,
                status: status,
                pic_name: pic || null,
                note: capa || rca || noteText
            });

            localStorage.setItem('lrs_complaint_data', JSON.stringify(complaints));
            const savedId = activeTicketId;
            closeTicketModal();
            updateComplaintTabBadge();
            renderComplaintsView();
            renderOverviewData();
            showAdminToast(`Tindak lanjut tiket ${savedId} berhasil disimpan.`);
        } catch (err) {
            console.error('Error saat menyimpan detail tiket:', err);
        }
    };
    window.saveTicketAnalysis = window.saveTicketDetails;

    /**
     * =========================================================================
     * 7. SECTION 4: TAUTAN SURVEI UMUM & GENERATOR QR CODE
     * =========================================================================
     */
    function getGeneralSurveyUrl() {
        return window.location.origin + '/form?mode=general&qr_id=QR-GENERAL';
    }

    function getNextQrId() {
        const history = JSON.parse(localStorage.getItem('lrs_qr_history') || '[]');
        const year = new Date().getFullYear();
        let maxSeq = 0;
        history.forEach(item => {
            const match = String(item.qr_id || '').match(/^QR-\d{4}-(\d+)$/);
            if (match) {
                const num = parseInt(match[1], 10);
                if (!isNaN(num) && num > maxSeq) maxSeq = num;
            }
        });
        return `QR-${year}-${String(maxSeq + 1).padStart(3, '0')}`;
    }

    function ensurePendingQrId() {
        if (!pendingQrId) {
            pendingQrId = getNextQrId();
        }
        return pendingQrId;
    }

    function initGeneralSurveyLinkCard() {
        const url = getGeneralSurveyUrl();
        const urlInput = document.getElementById('general-survey-url');
        const openLink = document.getElementById('btn-open-general-url');
        if (urlInput) urlInput.value = url;
        if (openLink) openLink.setAttribute('href', url);
        renderGeneralQrCodeCanvas();
    }

    window.copyGeneralSurveyUrl = function () {
        const url = getGeneralSurveyUrl();
        const txtBtn = document.getElementById('txt-copy-general-url');
        const showCopied = () => {
            if (txtBtn) {
                txtBtn.textContent = 'Tersalin';
                setTimeout(() => {
                    txtBtn.textContent = 'Salin Tautan Umum';
                }, 2000);
            }
            showAdminToast('Tautan Survei Umum berhasil disalin ke clipboard!');
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(showCopied).catch(() => {
                fallbackCopyText(url, showCopied);
            });
        } else {
            fallbackCopyText(url, showCopied);
        }
    };

    function fallbackCopyText(text, cb) {
        const el = document.createElement('textarea');
        el.value = text;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        try {
            document.execCommand('copy');
            if (cb) cb();
        } catch (err) {}
        document.body.removeChild(el);
    }

    function renderGeneralQrCodeCanvas() {
        const canvas = document.getElementById('general-qr-canvas');
        if (!canvas) return;
        canvas.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
            generalQrInstance = new QRCode(canvas, {
                text: getGeneralSurveyUrl(),
                width: 170,
                height: 170,
                colorDark: '#1a336e',
                colorLight: '#FFFFFF',
                correctLevel: QRCode.CorrectLevel.M
            });
        } else {
            canvas.innerHTML = '<div class="p-3 text-center text-xs text-slate-400">QRCode.js belum dimuat</div>';
        }
    }

    window.toggleGeneralQrPanel = function () {
        const panel = document.getElementById('general-qr-panel');
        const txtBtn = document.getElementById('txt-toggle-general-qr');
        if (!panel) return;

        const isHidden = panel.classList.contains('hidden');
        if (isHidden) {
            panel.classList.remove('hidden');
            if (txtBtn) txtBtn.textContent = 'Sembunyikan QR Umum';
            renderGeneralQrCodeCanvas();
        } else {
            panel.classList.add('hidden');
            if (txtBtn) txtBtn.textContent = 'Tampilkan QR Umum';
        }
    };

    function populateQrDropdowns() {
        const projSelect = document.getElementById('qr-input-project') || document.getElementById('qr-select-project');
        const persSelect = document.getElementById('qr-input-personnel') || document.getElementById('qr-select-personnel');

        if (projSelect) {
            const projects = JSON.parse(localStorage.getItem('lrs_projects_data') || '[]');
            let pOpts = '';
            projects.forEach(p => {
                pOpts += `<option value="${escapeHtml(p.code)}" data-name="${escapeHtml(p.name)}">${escapeHtml(p.code)} — ${escapeHtml(p.name)}</option>`;
            });
            projSelect.innerHTML = pOpts;
        }

        if (persSelect) {
            const personnel = JSON.parse(localStorage.getItem('lrs_personnel_data') || '[]');
            let persOpts = '<option value="">-- Tanpa Personel Khusus --</option>';
            personnel.forEach(pe => {
                persOpts += `<option value="${escapeHtml(pe.name)}">${escapeHtml(pe.name)} (${escapeHtml(pe.division)})</option>`;
            });
            persSelect.innerHTML = persOpts;
        }
    }

    window.onQrParameterChange = function () {
        const projSelect = document.getElementById('qr-input-project') || document.getElementById('qr-select-project');
        const persSelect = document.getElementById('qr-input-personnel') || document.getElementById('qr-select-personnel');
        const urlInput = document.getElementById('qr-output-url') || document.getElementById('qr-generated-url');

        let catVal = 'all';
        const checkedRadio = document.querySelector('input[name="qr_category"]:checked');
        if (checkedRadio) {
            catVal = checkedRadio.value;
        } else {
            const catSelect = document.getElementById('qr-select-category');
            if (catSelect) catVal = catSelect.value || 'all';
        }

        const projCode = projSelect?.value || 'CTR-LRS-2025-001';
        const projName = projSelect?.selectedOptions[0]?.getAttribute('data-name') || 'Kereta Cepat Jakarta-Bandung';
        const persName = persSelect?.value || '';
        const qrId = ensurePendingQrId();

        // URL Survei dengan Query Parameter + qr_id Pelacakan
        let targetUrl = `${window.location.origin}/?proyek=${encodeURIComponent(projCode)}`;
        if (persName) {
            targetUrl += `&personel=${encodeURIComponent(persName)}`;
        }
        if (catVal && catVal !== 'all') {
            targetUrl += `&kategori=${encodeURIComponent(catVal)}`;
        }
        targetUrl += `&qr_id=${encodeURIComponent(qrId)}`;

        if (urlInput) urlInput.value = targetUrl;

        // Update Info Kartu Cetak Preview
        const cardProj = document.getElementById('card-preview-project') || document.getElementById('qr-card-project-name');
        const cardContract = document.getElementById('card-preview-contract');
        const cardPers = document.getElementById('card-preview-personnel') || document.getElementById('qr-card-personnel-name');
        const cardCat = document.getElementById('card-preview-category') || document.getElementById('qr-card-category-name');

        if (cardProj) cardProj.textContent = projName;
        if (cardContract) cardContract.textContent = projCode;
        if (cardPers) cardPers.textContent = persName || 'Personel Layanan LRS';
        if (cardCat) cardCat.textContent = catVal === 'all' ? 'Semua Kategori Layanan' : (CATEGORY_NAMES[catVal] || catVal);

        // Render QR Code di Container
        generateQrCodeElement(targetUrl);
    };

    function generateQrCodeElement(url) {
        const container = document.getElementById('qrcode-canvas-container') || document.getElementById('qr-preview-container');
        if (!container) return;

        container.innerHTML = '';
        if (typeof QRCode !== 'undefined') {
            activeQrInstance = new QRCode(container, {
                text: url,
                width: 170,
                height: 170,
                colorDark: '#002B54',
                colorLight: '#FFFFFF',
                correctLevel: QRCode.CorrectLevel.M
            });
        } else {
            container.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">QRCode.js belum dimuat</div>`;
        }
    }

    window.openQrSurveyPreview = function () {
        const urlInput = document.getElementById('qr-output-url') || document.getElementById('qr-generated-url');
        if (urlInput && urlInput.value) {
            window.open(urlInput.value, '_blank');
        }
    };

    window.copyQrSurveyUrl = function () {
        const urlInput = document.getElementById('qr-output-url') || document.getElementById('qr-generated-url');
        if (!urlInput) return;

        navigator.clipboard.writeText(urlInput.value).then(() => {
            showAdminToast('Tautan survei berhasil disalin ke clipboard!');
        }).catch(err => {
            console.error('Gagal menyalin tautan:', err);
        });
    };

    window.saveQrToHistory = function () {
        const projSelect = document.getElementById('qr-input-project') || document.getElementById('qr-select-project');
        const persSelect = document.getElementById('qr-input-personnel') || document.getElementById('qr-select-personnel');
        const urlInput = document.getElementById('qr-output-url') || document.getElementById('qr-generated-url');

        let catVal = 'all';
        const checkedRadio = document.querySelector('input[name="qr_category"]:checked');
        if (checkedRadio) catVal = checkedRadio.value;

        const projCode = projSelect?.value || 'CTR-LRS';
        const projName = projSelect?.selectedOptions[0]?.getAttribute('data-name') || 'Proyek LRS';
        const persName = persSelect?.value || 'Personel LRS';
        const catName = catVal === 'all' ? 'Semua Lingkup' : (CATEGORY_NAMES[catVal] || catVal);
        const qrId = ensurePendingQrId();
        let url = urlInput?.value || `${window.location.origin}/?proyek=${encodeURIComponent(projCode)}&qr_id=${encodeURIComponent(qrId)}`;
        if (!url.includes('qr_id=')) {
            url += (url.includes('?') ? '&' : '?') + `qr_id=${encodeURIComponent(qrId)}`;
        }

        const qrTitle = prompt('Beri judul/keterangan singkat untuk QR ini:', `Survei ${projName}`);
        if (!qrTitle) return;

        const history = JSON.parse(localStorage.getItem('lrs_qr_history') || '[]');
        history.unshift({
            id: 'qr-' + Date.now(),
            qr_id: qrId,
            title: qrTitle,
            project_name: projName,
            project_code: projCode,
            personnel_name: persName,
            category_id: catVal,
            category_name: catName,
            url: url,
            created_at: new Date().toISOString(),
            open_count: 0,
            submit_count: 0,
            last_opened_at: null,
            last_submitted_at: null,
            last_device: null,
            visit_logs: []
        });

        localStorage.setItem('lrs_qr_history', JSON.stringify(history));
        pendingQrId = null;
        qrHistoryPage = 1;
        onQrParameterChange();
        renderQrHistoryTable();
        showAdminToast(`Tautan & QR Code ${qrId} berhasil disimpan ke riwayat.`);
    };

    function drawRoundedRectPath(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
        ctx.closePath();
    }

    function computeWrappedCanvasLines(ctx, text, maxWidth, maxLines) {
        const words = String(text || '').trim().split(/\s+/).filter(Boolean);
        const lines = [];
        let current = '';

        words.forEach(word => {
            const testLine = current ? `${current} ${word}` : word;
            if (ctx.measureText(testLine).width > maxWidth && current) {
                lines.push(current);
                current = word;
            } else {
                current = testLine;
            }
        });
        if (current) lines.push(current);

        return lines.slice(0, maxLines || 2);
    }

    function drawWrappedCanvasText(ctx, text, centerX, startY, maxWidth, lineHeight, maxLines) {
        const visibleLines = computeWrappedCanvasLines(ctx, text, maxWidth, maxLines);
        visibleLines.forEach((line, idx) => {
            ctx.fillText(line, centerX, startY + idx * lineHeight);
        });
        return startY + Math.max(0, visibleLines.length - 1) * lineHeight;
    }

    function drawPillOnCanvas(ctx, text, centerX, y, opts) {
        ctx.save();
        ctx.font = opts.font || 'bold 18px Arial, sans-serif';
        const metrics = ctx.measureText(text);
        const padX = opts.padX || 26;
        const height = opts.height || 38;
        const width = metrics.width + padX * 2;
        const x = centerX - width / 2;

        drawRoundedRectPath(ctx, x, y, width, height, height / 2);
        ctx.fillStyle = opts.bg || '#EFF6FF';
        ctx.fill();
        if (opts.border) {
            ctx.strokeStyle = opts.border;
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        ctx.fillStyle = opts.color || '#003B73';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, centerX, y + height / 2 + 1);
        ctx.restore();
    }

    function resolveLogoImage(src, callback) {
        if (!src) {
            callback(null);
            return;
        }
        const domLogo = document.getElementById('general-qr-logo-img') || document.querySelector('#qr-print-card img');
        if (domLogo && domLogo.complete && domLogo.naturalWidth > 0) {
            callback(domLogo);
            return;
        }
        const img = new Image();
        img.crossOrigin = 'anonymous';
        let settled = false;
        const finish = (res) => {
            if (settled) return;
            settled = true;
            callback(res);
        };
        img.onload = () => finish(img.naturalWidth > 0 ? img : null);
        img.onerror = () => finish(null);
        img.src = src;
        setTimeout(() => finish(img.complete && img.naturalWidth > 0 ? img : null), 1200);
    }

    function resolveQrCodeSource(container, callback) {
        if (!container) {
            callback(null);
            return;
        }
        const qrCanvas = container.querySelector('canvas');
        if (qrCanvas) {
            callback(qrCanvas);
            return;
        }
        const qrImg = container.querySelector('img');
        if (qrImg) {
            if (qrImg.complete && qrImg.naturalWidth > 0) {
                callback(qrImg);
            } else {
                qrImg.onload = () => callback(qrImg);
                qrImg.onerror = () => callback(null);
            }
            return;
        }
        callback(null);
    }

    /**
     * Helper modular export Kartu QR PNG beresolusi tinggi (DRY untuk variant 'project' & 'general').
     */
    function exportQrCardPng(config) {
        const variant = config && config.variant === 'general' ? 'general' : 'project';
        const isGeneral = variant === 'general';

        const containerId = isGeneral ? 'general-qr-canvas' : 'qrcode-canvas-container';
        const container = document.getElementById(containerId) || (!isGeneral ? document.getElementById('qr-preview-container') : null);

        if (isGeneral && container && !container.querySelector('canvas') && !container.querySelector('img')) {
            renderGeneralQrCodeCanvas();
        }

        resolveQrCodeSource(container, function (qrSource) {
            if (!qrSource) {
                showAdminToast('QR Code belum selesai digenerate.');
                return;
            }

            const domLogo = document.getElementById('general-qr-logo-img') || document.querySelector('#qr-print-card img');
            const logoSrc = (config && config.logoSrc) || domLogo?.getAttribute('src') || '/images/logo.png';

            resolveLogoImage(logoSrc, function (logoImg) {
                const W = 800;
                const cx = W / 2;
                const boxX = 56;
                const boxW = W - boxX * 2;

                const projTitle = isGeneral
                    ? 'Survei Kepuasan Umum'
                    : (document.getElementById('card-preview-project')?.textContent || 'Proyek PT Len Railway Systems').trim();
                const projSub = isGeneral
                    ? ''
                    : (document.getElementById('card-preview-contract')?.textContent || 'CTR-LRS').trim();
                const hasSubtitle = Boolean(projSub);

                // Ukur terlebih dahulu tinggi dinamis setiap blok agar margin atas & bawah 100% seimbang
                const measureCanvas = document.createElement('canvas');
                const measureCtx = measureCanvas.getContext('2d');
                measureCtx.font = '700 22px Arial, sans-serif';
                const titleLines = computeWrappedCanvasLines(measureCtx, projTitle, boxW - 48, 2);

                const topAccentH = 14;
                const logoTopY = topAccentH + 34;
                const logoDrawH = logoImg ? 64 : 46;
                const logoBottomGap = 28; // Jarak lega di bawah logo ("A Len Industri Company")
                const companyY = logoTopY + logoDrawH + logoBottomGap;
                const companyLineH = 28;
                const subtitleY = companyY + companyLineH;
                const subtitleH = 16;
                const boxY = subtitleY + subtitleH + 28;

                // Tinggi kotak identitas dinamis: 1 baris (58px) vs 2 baris dengan subjudul (88px / 112px)
                const boxH = hasSubtitle
                    ? (titleLines.length > 1 ? 112 : 88)
                    : 58;

                const frameY = boxY + boxH + 32;
                const frameSize = 352;
                const qrDrawSize = 304;

                const pillY = frameY + frameSize + 28;
                const pillH = 38;
                const subtextY = pillY + pillH + 22;
                const footerLineY = subtextY + 34;
                const guidanceY = footerLineY + 26;
                const attributionY = guidanceY + 28;
                const H = attributionY + 42;

                const canvas = document.createElement('canvas');
                canvas.width = W;
                canvas.height = H;
                const ctx = canvas.getContext('2d');

                // Latar putih bersih
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, W, H);

                // Garis aksen atas gradien sesuai varian
                const accentGrad = ctx.createLinearGradient(0, 0, W, 0);
                if (isGeneral) {
                    accentGrad.addColorStop(0, '#1a336e');
                    accentGrad.addColorStop(0.5, '#0284c7');
                    accentGrad.addColorStop(1, '#0d9488');
                } else {
                    accentGrad.addColorStop(0, '#003B73');
                    accentGrad.addColorStop(0.5, '#0EA5E9');
                    accentGrad.addColorStop(1, '#D32F2F');
                }
                ctx.fillStyle = accentGrad;
                ctx.fillRect(0, 0, W, topAccentH);

                // Header: Logo LRS + Nama Perusahaan + Subjudul (selaras 100% dengan pratinjau web, tanpa pill AKSES UMUM)
                if (logoImg) {
                    const ratio = logoImg.naturalWidth / Math.max(1, logoImg.naturalHeight);
                    const drawW = logoDrawH * ratio;
                    ctx.drawImage(logoImg, cx - drawW / 2, logoTopY, drawW, logoDrawH);
                } else {
                    drawPillOnCanvas(ctx, 'LRS', cx, logoTopY, {
                        bg: isGeneral ? '#1a336e' : '#003B73',
                        color: '#FFFFFF',
                        font: 'bold 24px Arial, sans-serif',
                        height: logoDrawH,
                        padX: 28
                    });
                }

                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                ctx.fillStyle = isGeneral ? '#1a336e' : '#003B73';
                ctx.font = '700 23px Arial, sans-serif';
                ctx.fillText('PT LEN RAILWAY SYSTEMS', cx, companyY);

                ctx.fillStyle = '#64748b';
                ctx.font = '700 14px Arial, sans-serif';
                ctx.fillText('SURVEI KEPUASAN PELANGGAN', cx, subtitleY);

                // Kotak Identitas (proporsional & simetris di tengah)
                drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, 18);
                if (isGeneral) {
                    ctx.fillStyle = '#f0f9ff';
                    ctx.fill();
                    ctx.strokeStyle = '#bae6fd';
                } else {
                    ctx.fillStyle = '#f8fafc';
                    ctx.fill();
                    ctx.strokeStyle = '#e2e8f0';
                }
                ctx.lineWidth = 2;
                ctx.stroke();

                ctx.fillStyle = '#0f172a';
                ctx.font = '700 22px Arial, sans-serif';
                if (!hasSubtitle) {
                    // 1 Baris (QR Umum): rata tengah vertikal tepat di tengah kotak
                    ctx.textBaseline = 'middle';
                    ctx.fillText(projTitle, cx, boxY + (boxH / 2));
                } else {
                    // 2 Baris (QR Proyek): judul proyek + kode kontrak
                    ctx.textBaseline = 'top';
                    const titleStartY = boxY + 18;
                    const titleStep = 26;
                    const endTitleY = drawWrappedCanvasText(ctx, projTitle, cx, titleStartY, boxW - 48, titleStep, 2);

                    ctx.fillStyle = '#64748b';
                    ctx.font = '700 16px monospace';
                    ctx.fillText(projSub, cx, endTitleY + 30);
                }

                // Bingkai & Gambar QR Code
                const frameX = cx - frameSize / 2;
                ctx.save();
                drawRoundedRectPath(ctx, frameX, frameY, frameSize, frameSize, 22);
                ctx.fillStyle = '#FFFFFF';
                ctx.fill();
                ctx.strokeStyle = isGeneral ? '#7dd3fc' : '#cbd5e1';
                ctx.lineWidth = 3;
                if (isGeneral) {
                    ctx.setLineDash([12, 8]);
                }
                ctx.stroke();
                ctx.restore();

                ctx.drawImage(qrSource, cx - qrDrawSize / 2, frameY + (frameSize - qrDrawSize) / 2, qrDrawSize, qrDrawSize);

                // Footer Kategori & Subteks
                ctx.textBaseline = 'top';
                if (isGeneral) {
                    const generalCatText = document.querySelector('#general-qr-print-card span.rounded-full')?.textContent?.trim() || 'Semua Kategori';
                    drawPillOnCanvas(ctx, generalCatText, cx, pillY, {
                        bg: '#f0fdfa',
                        border: '#99f6e4',
                        color: '#0f766e',
                        font: '700 16px Arial, sans-serif',
                        height: pillH,
                        padX: 26
                    });
                    ctx.fillStyle = '#334155';
                    ctx.font = '700 18px Arial, sans-serif';
                    ctx.fillText('Pengisian Mandiri', cx, subtextY);
                } else {
                    const catName = (document.getElementById('card-preview-category')?.textContent || 'Semua Kategori Layanan').trim();
                    const persName = (document.getElementById('card-preview-personnel')?.textContent || 'Personel LRS').trim();
                    drawPillOnCanvas(ctx, catName, cx, pillY, {
                        bg: '#eff6ff',
                        border: '#bfdbfe',
                        color: '#003B73',
                        font: '700 16px Arial, sans-serif',
                        height: pillH,
                        padX: 26
                    });
                    ctx.fillStyle = '#475569';
                    ctx.font = '600 17px Arial, sans-serif';
                    ctx.fillText(`Pendamping: ${persName}`, cx, subtextY);
                }

                // Garis pemisah & Petunjuk Pindai Bawah
                ctx.strokeStyle = '#e2e8f0';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(boxX, footerLineY);
                ctx.lineTo(W - boxX, footerLineY);
                ctx.stroke();

                ctx.fillStyle = '#64748b';
                ctx.font = '600 15px Arial, sans-serif';
                ctx.fillText('Arahkan kamera smartphone ke QR Code ini untuk membuka formulir evaluasi kepuasan secara instan.', cx, guidanceY);

                ctx.fillStyle = '#94a3b8';
                ctx.font = '500 14px Arial, sans-serif';
                ctx.fillText('PT Len Railway Systems — Divisi Jaminan Mutu & Layanan Klien', cx, attributionY);

                const safeContractSlug = (projSub || 'Proyek-LRS').replace(/[^a-zA-Z0-9_-]+/g, '-');
                const link = document.createElement('a');
                link.download = isGeneral
                    ? 'Kartu-QR-Survei-Umum-PT-Len-Railway-Systems.png'
                    : `Kartu-QR-${safeContractSlug}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();

                showAdminToast(isGeneral
                    ? 'Kartu QR Umum (PNG) siap cetak berhasil diunduh.'
                    : 'Kartu QR Code (PNG) siap cetak berhasil diunduh.');
            });
        });
    }

    window.downloadQrCardPng = function () {
        exportQrCardPng({ variant: 'project' });
    };

    window.downloadGeneralQrCardPng = function () {
        exportQrCardPng({ variant: 'general' });
    };

    function normalizeQrVisitLogs(item) {
        if (!item || typeof item !== 'object') return [];
        if (Array.isArray(item.visit_logs)) {
            return item.visit_logs
                .filter(v => v && typeof v === 'object')
                .map((v, idx) => {
                    const openedAt = v.opened_at || v.submitted_at || item.last_opened_at || item.created_at || new Date().toISOString();
                    const submittedAt = v.status === 'submitted' ? (v.submitted_at || openedAt) : (v.submitted_at || null);
                    let durationSec = v.duration_seconds;
                    if (v.status === 'submitted' && (durationSec === null || durationSec === undefined)) {
                        durationSec = Math.max(1, Math.round((new Date(submittedAt).getTime() - new Date(openedAt).getTime()) / 1000));
                    }
                    return {
                        visit_id: v.visit_id || `VST-NORM-${idx + 1}`,
                        status: v.status === 'submitted' ? 'submitted' : 'opened',
                        opened_at: openedAt,
                        submitted_at: submittedAt,
                        duration_seconds: Number.isFinite(Number(durationSec)) ? Math.max(1, Number(durationSec)) : null,
                        device: v.device || item.last_device || 'Desktop',
                        respondent_id: v.respondent_id || null,
                        submissions: Array.isArray(v.submissions) ? v.submissions : []
                    };
                });
        }

        const legacy = Array.isArray(item.activity_logs) ? item.activity_logs : [];
        if (legacy.length === 0) return [];

        const asc = [...legacy].sort((a, b) => new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime());
        const sessions = [];
        asc.forEach((ev, idx) => {
            if (!ev) return;
            const ts = ev.timestamp || new Date().toISOString();
            const dev = ev.device || 'Desktop';
            if (ev.event === 'submitted') {
                let matched = null;
                for (let i = sessions.length - 1; i >= 0; i--) {
                    if (sessions[i].status === 'opened' && sessions[i].device === dev) {
                        matched = sessions[i];
                        break;
                    }
                }
                if (matched) {
                    matched.status = 'submitted';
                    matched.submitted_at = ts;
                    matched.duration_seconds = Math.max(1, Math.round((new Date(ts).getTime() - new Date(matched.opened_at).getTime()) / 1000));
                    matched.respondent_id = ev.respondent_id || null;
                    if (!matched.submissions.length) {
                        matched.submissions.push({
                            survey_ref: null,
                            category_name: item.category_name || 'Survei Layanan LRS',
                            submitted_at: ts
                        });
                    }
                } else {
                    sessions.push({
                        visit_id: `VST-MIG-${idx + 1}`,
                        status: 'submitted',
                        opened_at: ts,
                        submitted_at: ts,
                        duration_seconds: 1,
                        device: dev,
                        respondent_id: ev.respondent_id || null,
                        submissions: [{
                            survey_ref: null,
                            category_name: item.category_name || 'Survei Layanan LRS',
                            submitted_at: ts
                        }]
                    });
                }
            } else {
                sessions.push({
                    visit_id: `VST-MIG-${idx + 1}`,
                    status: 'opened',
                    opened_at: ts,
                    submitted_at: null,
                    duration_seconds: null,
                    device: dev,
                    respondent_id: null,
                    submissions: []
                });
            }
        });

        return sessions.sort((a, b) => new Date(b.opened_at || 0).getTime() - new Date(a.opened_at || 0).getTime());
    }

    function formatQrDateTimeWib(isoString, includeSeconds) {
        if (!isoString) return '—';
        try {
            const d = new Date(isoString);
            if (isNaN(d.getTime())) return '—';
            const datePart = d.toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });
            const timeOptions = {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            };
            if (includeSeconds) {
                timeOptions.second = '2-digit';
            }
            const timePart = d.toLocaleTimeString('id-ID', timeOptions).replace(/\./g, ':');
            return `${datePart}, ${timePart} WIB`;
        } catch (e) {
            return '—';
        }
    }

    function formatQrDuration(seconds) {
        const sec = Math.max(1, Math.round(Number(seconds) || 0));
        if (sec < 60) {
            return `${sec} dtk`;
        }
        const mins = Math.floor(sec / 60);
        const remSec = sec % 60;
        if (mins < 60) {
            return remSec > 0 ? `${mins} mnt ${remSec} dtk` : `${mins} mnt`;
        }
        const hours = Math.floor(mins / 60);
        const remMins = mins % 60;
        return remMins > 0 ? `${hours} jam ${remMins} mnt` : `${hours} jam`;
    }

    function formatQrRelativeTime(isoString) {
        if (!isoString) return '';
        try {
            const ts = new Date(isoString).getTime();
            if (isNaN(ts)) return '';
            const diffSec = Math.floor((Date.now() - ts) / 1000);
            if (diffSec < 0) return 'Baru saja';
            if (diffSec < 60) return 'Baru saja';
            const diffMin = Math.floor(diffSec / 60);
            if (diffMin < 60) return `${diffMin} menit lalu`;
            const diffHour = Math.floor(diffMin / 60);
            if (diffHour < 24) return `${diffHour} jam lalu`;
            const diffDay = Math.floor(diffHour / 24);
            if (diffDay === 1) return 'Kemarin';
            if (diffDay < 30) return `${diffDay} hari lalu`;
            return '';
        } catch (e) {
            return '';
        }
    }

    function getQrStatusKey(item) {
        const openCount = Number(item.open_count) || 0;
        const submitCount = Number(item.submit_count) || 0;
        if (submitCount > 0) return 'submitted';
        if (openCount > 0) return 'opened';
        return 'unopened';
    }

    function getQrStatusMeta(item) {
        const key = getQrStatusKey(item);

        if (key === 'submitted') {
            return {
                key: 'submitted',
                label: 'Sudah Diisi',
                subLabel: null,
                badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                dotClass: 'bg-emerald-500',
                barClass: 'bg-emerald-500'
            };
        }
        if (key === 'opened') {
            return {
                key: 'opened',
                label: 'Sudah Dibuka',
                subLabel: 'Belum Submit',
                badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
                dotClass: 'bg-amber-500',
                barClass: 'bg-amber-500'
            };
        }
        return {
            key: 'unopened',
            label: 'Belum Dibuka',
            subLabel: null,
            badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
            dotClass: 'bg-slate-400',
            barClass: 'bg-slate-300'
        };
    }

    function getQrDeviceBadgeHtml(device) {
        if (!device) {
            return '<span class="text-[10px] text-slate-400 font-medium">Belum ada akses</span>';
        }
        const safeDev = escapeHtml(device);
        let iconSvg = '<svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>';
        let colorClass = 'bg-slate-100 text-slate-700 border-slate-200/90';

        if (device === 'Smartphone') {
            iconSvg = '<svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>';
            colorClass = 'bg-sky-50 text-sky-800 border-sky-200/80';
        } else if (device === 'Tablet') {
            iconSvg = '<svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>';
            colorClass = 'bg-indigo-50 text-indigo-800 border-indigo-200/80';
        }

        return `
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border mt-1 ${colorClass}">
                ${iconSvg}
                <span>${safeDev}</span>
            </span>
        `;
    }

    function updateQrTrackingKpiBar(history) {
        const elLinks = document.getElementById('qr-kpi-total-links');
        const elOpened = document.getElementById('qr-kpi-total-opened');
        const elSubmitted = document.getElementById('qr-kpi-total-submitted');
        const elRate = document.getElementById('qr-kpi-conversion-rate');

        let totalOpen = 0;
        let totalSubmit = 0;
        history.forEach(item => {
            totalOpen += Number(item.open_count) || 0;
            totalSubmit += Number(item.submit_count) || 0;
        });

        const ratePct = totalOpen > 0 ? ((totalSubmit / totalOpen) * 100) : 0;

        if (elLinks) elLinks.textContent = String(history.length);
        if (elOpened) elOpened.textContent = `${totalOpen}x`;
        if (elSubmitted) elSubmitted.textContent = `${totalSubmit}x`;
        if (elRate) elRate.textContent = `${ratePct.toFixed(1)}%`;
    }

    window.switchQrSubTab = function (tabKey) {
        const activeTab = tabKey === 'history' ? 'history' : 'generator';

        const btnGen = document.getElementById('tab-btn-qr-generator');
        const btnHist = document.getElementById('tab-btn-qr-history');
        const panelGen = document.getElementById('panel-qr-generator');
        const panelHist = document.getElementById('panel-qr-history');
        const tabCountBadge = document.getElementById('qr-tab-count-badge');

        const activeCls = 'px-4 py-2 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 bg-[#003B73] text-white shadow-xs cursor-pointer';
        const inactiveCls = 'px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-white/80 cursor-pointer';

        if (activeTab === 'history') {
            if (btnHist) {
                btnHist.className = activeCls;
                btnHist.setAttribute('aria-selected', 'true');
            }
            if (btnGen) {
                btnGen.className = inactiveCls;
                btnGen.setAttribute('aria-selected', 'false');
            }
            if (tabCountBadge) {
                tabCountBadge.className = 'px-1.5 py-0.5 rounded-full text-[10px] font-black bg-white/20 text-white tabular-nums';
            }
            if (panelGen) {
                panelGen.classList.add('hidden', 'opacity-0');
            }
            if (panelHist) {
                panelHist.classList.remove('hidden');
                requestAnimationFrame(() => panelHist.classList.remove('opacity-0'));
            }
            renderQrHistoryTable();
        } else {
            if (btnGen) {
                btnGen.className = activeCls;
                btnGen.setAttribute('aria-selected', 'true');
            }
            if (btnHist) {
                btnHist.className = inactiveCls;
                btnHist.setAttribute('aria-selected', 'false');
            }
            if (tabCountBadge) {
                tabCountBadge.className = 'px-1.5 py-0.5 rounded-full text-[10px] font-black bg-slate-200/80 text-slate-700 tabular-nums';
            }
            if (panelHist) {
                panelHist.classList.add('hidden', 'opacity-0');
            }
            if (panelGen) {
                panelGen.classList.remove('hidden');
                requestAnimationFrame(() => panelGen.classList.remove('opacity-0'));
            }
        }
    };

    window.onQrHistoryFilterChange = function () {
        qrHistoryPage = 1;
        renderQrHistoryTable();
    };

    window.onQrHistoryPerPageChange = function () {
        const el = document.getElementById('qr-history-per-page');
        qrHistoryPerPage = Math.max(1, parseInt(el?.value || '5', 10) || 5);
        qrHistoryPage = 1;
        renderQrHistoryTable();
    };

    window.goToQrHistoryPage = function (targetPage) {
        qrHistoryPage = Math.max(1, parseInt(targetPage, 10) || 1);
        renderQrHistoryTable();
    };

    window.resetQrHistoryFilters = function () {
        const searchEl = document.getElementById('filter-qr-search');
        const statusEl = document.getElementById('filter-qr-status');
        const deviceEl = document.getElementById('filter-qr-device');
        const sortEl = document.getElementById('filter-qr-sort');

        if (searchEl) searchEl.value = '';
        if (statusEl) statusEl.value = 'all';
        if (deviceEl) deviceEl.value = 'all';
        if (sortEl) sortEl.value = 'recent_activity';

        qrHistoryPage = 1;
        renderQrHistoryTable();
    };

    function buildSmartPaginationHtml(currentPage, totalPages, fnName) {
        const btnBase = 'px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer tabular-nums';
        const btnDisabled = 'opacity-40 cursor-not-allowed pointer-events-none';
        let html = `
            <button type="button"
                    onclick="${fnName}(${currentPage - 1})"
                    aria-label="Halaman sebelumnya"
                    ${currentPage <= 1 ? 'disabled' : ''}
                    class="${btnBase} bg-white border-slate-200 text-slate-600 hover:bg-slate-100 ${currentPage <= 1 ? btnDisabled : ''}">
                Prev
            </button>
        `;

        const pages = [];
        if (totalPages <= 5) {
            for (let p = 1; p <= totalPages; p++) pages.push(p);
        } else {
            pages.push(1);
            if (currentPage > 3) pages.push('...');
            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);
            for (let p = start; p <= end; p++) pages.push(p);
            if (currentPage < totalPages - 2) pages.push('...');
            pages.push(totalPages);
        }

        pages.forEach(p => {
            if (p === '...') {
                html += `<span class="px-1.5 text-slate-400 font-bold select-none" aria-hidden="true">…</span>`;
            } else {
                const isActive = p === currentPage;
                html += `
                    <button type="button"
                            onclick="${fnName}(${p})"
                            ${isActive ? 'aria-current="page"' : ''}
                            class="${btnBase} ${isActive ? 'bg-[#003B73] text-white border-[#003B73] shadow-2xs' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'}">
                        ${p}
                    </button>
                `;
            }
        });

        html += `
            <button type="button"
                    onclick="${fnName}(${currentPage + 1})"
                    aria-label="Halaman berikutnya"
                    ${currentPage >= totalPages ? 'disabled' : ''}
                    class="${btnBase} bg-white border-slate-200 text-slate-600 hover:bg-slate-100 ${currentPage >= totalPages ? btnDisabled : ''}">
                Next
            </button>
        `;
        return html;
    }

    /**
     * Helper Pagination Terpadu untuk Seluruh Tabel Admin (UI/UX Konsisten).
     */
    function paginateTableSlice(opts) {
        const items = Array.isArray(opts.items) ? opts.items : [];
        const perPageEl = opts.perPageSelectId ? document.getElementById(opts.perPageSelectId) : null;
        const resolvedPerPage = perPageEl
            ? Math.max(1, parseInt(perPageEl.value || String(opts.perPage || 10), 10) || 10)
            : Math.max(1, Number(opts.perPage || 10));

        const totalItems = items.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / resolvedPerPage));
        let page = Math.max(1, Number(opts.currentPage || 1));
        if (page > totalPages) page = totalPages;

        const startIdx = (page - 1) * resolvedPerPage;
        const endIdx = Math.min(totalItems, startIdx + resolvedPerPage);
        const pageItems = items.slice(startIdx, endIdx);

        const pagBar = opts.barId ? document.getElementById(opts.barId) : null;
        const pagInfo = opts.infoId ? document.getElementById(opts.infoId) : null;
        const pagControls = opts.controlsId ? document.getElementById(opts.controlsId) : null;

        if (pagBar) {
            pagBar.classList.toggle('hidden', totalItems === 0);
        }
        if (pagInfo) {
            pagInfo.textContent = totalItems > 0
                ? `Menampilkan ${startIdx + 1}–${endIdx} dari ${totalItems} ${opts.unitLabel || 'data'}`
                : `Menampilkan 0–0 dari 0 ${opts.unitLabel || 'data'}`;
        }
        if (pagControls && opts.goToFnName) {
            pagControls.innerHTML = totalItems > 0
                ? buildSmartPaginationHtml(page, totalPages, opts.goToFnName)
                : '';
        }

        return {
            currentPage: page,
            perPage: resolvedPerPage,
            totalItems,
            totalPages,
            startIdx,
            endIdx,
            pageItems
        };
    }

    function renderQrHistoryTable() {
        const tbody = document.getElementById('table-qr-history-body') || document.getElementById('qr-history-table-body');
        const mobileList = document.getElementById('mobile-qr-history-list');
        const emptyState = document.getElementById('table-qr-empty');
        const emptyTitle = document.getElementById('table-qr-empty-title');
        const emptyDesc = document.getElementById('table-qr-empty-desc');
        const countBadge = document.getElementById('qr-history-count-badge');
        const tabCountBadge = document.getElementById('qr-tab-count-badge');
        const pagBar = document.getElementById('qr-history-pagination-bar');
        const pagInfo = document.getElementById('qr-history-pagination-info');
        const pagControls = document.getElementById('qr-history-pagination-controls');
        const resetBtn = document.getElementById('btn-reset-qr-filter');

        const history = JSON.parse(localStorage.getItem('lrs_qr_history') || '[]');
        updateQrTrackingKpiBar(history);

        const searchVal = (document.getElementById('filter-qr-search')?.value || '').toLowerCase().trim();
        const statusFilter = document.getElementById('filter-qr-status')?.value || 'all';
        const deviceFilter = document.getElementById('filter-qr-device')?.value || 'all';
        const sortBy = document.getElementById('filter-qr-sort')?.value || 'recent_activity';

        const hasActiveFilter = Boolean(searchVal || statusFilter !== 'all' || deviceFilter !== 'all' || sortBy !== 'recent_activity');
        if (resetBtn) {
            resetBtn.classList.toggle('hidden', !hasActiveFilter);
        }

        const filtered = history
            .filter(item => {
                const qrId = item.qr_id || (item.id === 'qr-general' ? 'QR-GENERAL' : String(item.id || 'QR-CUSTOM'));
                const statusKey = getQrStatusKey(item);
                const matchStatus = statusFilter === 'all' || statusKey === statusFilter;
                const matchDevice = deviceFilter === 'all' || (item.last_device || '') === deviceFilter;
                const targetText = `${qrId} ${item.title || ''} ${item.project_name || ''} ${item.project_code || ''} ${item.personnel_name || ''} ${item.category_name || ''}`.toLowerCase();
                const matchSearch = !searchVal || targetText.includes(searchVal);
                return matchStatus && matchDevice && matchSearch;
            })
            .sort((a, b) => {
                const openA = Number(a.open_count) || 0;
                const openB = Number(b.open_count) || 0;
                const subA = Number(a.submit_count) || 0;
                const subB = Number(b.submit_count) || 0;
                const rateA = openA > 0 ? (subA / openA) * 100 : -1;
                const rateB = openB > 0 ? (subB / openB) * 100 : -1;

                const actTimeA = new Date(a.last_submitted_at || a.last_opened_at || a.created_at || 0).getTime() || 0;
                const actTimeB = new Date(b.last_submitted_at || b.last_opened_at || b.created_at || 0).getTime() || 0;
                const createTimeA = new Date(a.created_at || 0).getTime() || 0;
                const createTimeB = new Date(b.created_at || 0).getTime() || 0;

                if (sortBy === 'conversion_desc') {
                    if (rateB !== rateA) return rateB - rateA;
                    return subB - subA;
                }
                if (sortBy === 'opened_desc') {
                    if (openB !== openA) return openB - openA;
                    return subB - subA;
                }
                if (sortBy === 'newest_created') {
                    return createTimeB - createTimeA;
                }
                return actTimeB - actTimeA;
            });

        if (tabCountBadge) {
            tabCountBadge.textContent = String(history.length);
        }
        if (countBadge) {
            countBadge.textContent = filtered.length === history.length
                ? `${history.length} Tautan`
                : `${filtered.length} dari ${history.length} Tautan`;
        }

        if (!tbody && !mobileList) return;

        if (filtered.length === 0) {
            if (tbody) tbody.innerHTML = '';
            if (mobileList) mobileList.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            if (pagBar) pagBar.classList.add('hidden');
            if (emptyTitle && emptyDesc) {
                if (history.length === 0) {
                    emptyTitle.textContent = 'Belum ada riwayat QR Code tersimpan.';
                    emptyDesc.textContent = 'Silakan atur parameter di atas dan klik "Simpan ke Riwayat".';
                } else {
                    emptyTitle.textContent = 'Tidak ada tautan QR yang sesuai filter.';
                    emptyDesc.textContent = 'Coba ubah kata kunci pencarian, status pelacakan, atau filter perangkat Anda.';
                }
            }
            return;
        }

        if (emptyState) emptyState.classList.add('hidden');
        if (pagBar) pagBar.classList.remove('hidden');

        const perPageEl = document.getElementById('qr-history-per-page');
        if (perPageEl) {
            qrHistoryPerPage = Math.max(1, parseInt(perPageEl.value || String(qrHistoryPerPage), 10) || 5);
        }

        const totalFiltered = filtered.length;
        const totalPages = Math.max(1, Math.ceil(totalFiltered / qrHistoryPerPage));
        if (qrHistoryPage > totalPages) qrHistoryPage = totalPages;
        if (qrHistoryPage < 1) qrHistoryPage = 1;

        const startIdx = (qrHistoryPage - 1) * qrHistoryPerPage;
        const endIdx = Math.min(totalFiltered, startIdx + qrHistoryPerPage);
        const pageItems = filtered.slice(startIdx, endIdx);

        let desktopHtml = '';
        let mobileHtml = '';

        pageItems.forEach((item, idx) => {
            const rowNo = startIdx + idx + 1;
            const qrId = item.qr_id || (item.id === 'qr-general' ? 'QR-GENERAL' : String(item.id || 'QR-CUSTOM'));
            const openCount = Number(item.open_count) || 0;
            const submitCount = Number(item.submit_count) || 0;
            const convRate = openCount > 0 ? ((submitCount / openCount) * 100) : 0;
            const barWidth = Math.min(100, Math.max(0, convRate));
            const statusMeta = getQrStatusMeta(item);
            const lastTime = formatQrDateTimeWib(item.last_opened_at);
            const relativeLastTime = formatQrRelativeTime(item.last_opened_at);

            const safeUrl = escapeHtml(sanitizeUrl(item.url));
            const safeId = escapeHtml(item.id);
            const safeQrId = escapeHtml(qrId);
            const isGeneral = qrId === 'QR-GENERAL';
            const normalizedVisits = normalizeQrVisitLogs(item);
            const logCount = normalizedVisits.length > 0 ? normalizedVisits.length : openCount;
            const rateColor = convRate >= 50 ? 'text-emerald-700' : (openCount > 0 ? 'text-amber-700' : 'text-slate-500');

            desktopHtml += `
                <tr class="hover:bg-blue-50/30 transition-colors border-b border-slate-100 text-xs">
                    <td class="px-4 py-3.5 min-w-[235px]">
                        <div class="flex items-start gap-2.5">
                            <span class="w-6 h-6 rounded-lg bg-slate-100 text-slate-500 font-extrabold text-[10px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">${rowNo}</span>
                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-1.5 mb-1">
                                    <span class="px-2 py-0.5 rounded-md text-[10px] font-black font-mono ${isGeneral ? 'bg-[#003B73] text-white' : 'bg-blue-50 text-[#003B73] border border-blue-200/80'}">
                                        ${safeQrId}
                                    </span>
                                    <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                                        ${escapeHtml(item.category_name || 'Semua Lingkup')}
                                    </span>
                                </div>
                                <div class="font-bold text-slate-800 leading-snug">${escapeHtml(item.project_name || '-')}</div>
                                <div class="text-[11px] text-slate-500 mt-0.5">
                                    ${escapeHtml(item.personnel_name || '-')} · <span class="font-mono text-[10px] text-slate-400">${escapeHtml(item.project_code || '')}</span>
                                </div>
                            </div>
                        </div>
                    </td>
                    <td class="px-4 py-3.5 whitespace-nowrap">
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${statusMeta.badgeClass}">
                            <span class="w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}"></span>
                            <span>${escapeHtml(statusMeta.label)}</span>
                        </span>
                        ${statusMeta.subLabel ? `<span class="block text-[10px] font-bold text-amber-600 mt-1 pl-1">${escapeHtml(statusMeta.subLabel)}</span>` : ''}
                    </td>
                    <td class="px-4 py-3.5 min-w-[195px]">
                        <div class="flex items-center justify-between gap-2 max-w-[190px]">
                            <span class="font-bold text-slate-800 tabular-nums">
                                Dibuka ${openCount}x • Terisi ${submitCount}x
                            </span>
                            <span class="text-[11px] font-black ${rateColor} tabular-nums">${convRate.toFixed(1)}%</span>
                        </div>
                        <div class="w-full max-w-[190px] h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60 mt-1.5">
                            <div class="h-full ${statusMeta.barClass} rounded-full transition-all duration-300" style="width: ${barWidth.toFixed(1)}%;"></div>
                        </div>
                        <span class="block text-[10px] text-slate-400 mt-1">
                            ${openCount === 0 ? 'Menunggu pemindaian pertama' : `${submitCount} dari ${openCount} kunjungan selesai`}
                        </span>
                    </td>
                    <td class="px-4 py-3.5 whitespace-nowrap">
                        <div class="font-semibold text-slate-700 text-[11px]">${escapeHtml(lastTime)}</div>
                        ${relativeLastTime ? `<div class="text-[10px] text-slate-400">${escapeHtml(relativeLastTime)}</div>` : ''}
                        <div>${getQrDeviceBadgeHtml(item.last_device)}</div>
                    </td>
                    <td class="px-4 py-3.5 text-center whitespace-nowrap">
                        <div class="inline-flex items-center gap-1.5">
                            <button type="button"
                                    data-qrid="${safeQrId}"
                                    onclick="openQrActivityModal(this.dataset.qrid)"
                                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold bg-blue-50 hover:bg-[#003B73] text-[#003B73] hover:text-white border border-blue-200/70 transition-colors cursor-pointer">
                                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                <span>Detail Log${logCount > 0 ? ` (${logCount})` : ''}</span>
                            </button>
                            <button type="button"
                                    data-url="${safeUrl}"
                                    onclick="copySpecificUrl(this.dataset.url)"
                                    title="Salin Tautan Survei"
                                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer">
                                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                                <span>Salin</span>
                            </button>
                            <a href="${safeUrl}"
                               target="_blank"
                               rel="noopener noreferrer"
                               title="Buka Tautan di Tab Baru"
                               class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition-colors">
                                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                <span>Uji</span>
                            </a>
                            ${!isGeneral ? `
                                <button type="button"
                                        data-id="${safeId}"
                                        onclick="deleteQrHistory(this.dataset.id)"
                                        title="Hapus Riwayat QR"
                                        class="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-colors cursor-pointer">
                                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            ` : ''}
                        </div>
                    </td>
                </tr>
            `;

            mobileHtml += `
                <div class="rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-3">
                    <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                            <div class="flex flex-wrap items-center gap-1.5 mb-1">
                                <span class="px-2 py-0.5 rounded-md text-[10px] font-black font-mono ${isGeneral ? 'bg-[#003B73] text-white' : 'bg-blue-50 text-[#003B73] border border-blue-200/80'}">
                                    ${safeQrId}
                                </span>
                                <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">
                                    ${escapeHtml(item.category_name || 'Semua Lingkup')}
                                </span>
                            </div>
                            <h4 class="text-xs font-extrabold text-slate-800 leading-snug">${escapeHtml(item.project_name || '-')}</h4>
                            <p class="text-[11px] text-slate-500 mt-0.5">${escapeHtml(item.personnel_name || '-')} · <span class="font-mono text-[10px]">${escapeHtml(item.project_code || '')}</span></p>
                        </div>
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${statusMeta.badgeClass}">
                            <span class="w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}"></span>
                            <span>${escapeHtml(statusMeta.label)}</span>
                        </span>
                    </div>

                    <div class="bg-slate-50 rounded-lg p-2.5 border border-slate-200/70 space-y-1.5">
                        <div class="flex items-center justify-between text-[11px]">
                            <span class="font-bold text-slate-700 tabular-nums">Dibuka ${openCount}x • Terisi ${submitCount}x</span>
                            <span class="font-black ${rateColor} tabular-nums">${convRate.toFixed(1)}%</span>
                        </div>
                        <div class="w-full h-1.5 bg-white rounded-full overflow-hidden border border-slate-200/70">
                            <div class="h-full ${statusMeta.barClass} rounded-full" style="width: ${barWidth.toFixed(1)}%;"></div>
                        </div>
                        <div class="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500 pt-0.5">
                            <span>${escapeHtml(lastTime)}${relativeLastTime ? ` (${escapeHtml(relativeLastTime)})` : ''}</span>
                            <span>${item.last_device ? escapeHtml(item.last_device) : 'Belum ada akses'}</span>
                        </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-1.5 pt-1">
                        <button type="button"
                                data-qrid="${safeQrId}"
                                onclick="openQrActivityModal(this.dataset.qrid)"
                                class="flex-1 px-3 py-2 rounded-lg text-[11px] font-extrabold bg-blue-50 text-[#003B73] border border-blue-200/80 text-center cursor-pointer">
                            Detail Log${logCount > 0 ? ` (${logCount})` : ''}
                        </button>
                        <button type="button"
                                data-url="${safeUrl}"
                                onclick="copySpecificUrl(this.dataset.url)"
                                class="px-3 py-2 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-700 cursor-pointer">
                            Salin
                        </button>
                        <a href="${safeUrl}"
                           target="_blank"
                           rel="noopener noreferrer"
                           class="px-3 py-2 rounded-lg text-[11px] font-bold bg-white text-slate-700 border border-slate-200">
                            Uji
                        </a>
                        ${!isGeneral ? `
                            <button type="button"
                                    data-id="${safeId}"
                                    onclick="deleteQrHistory(this.dataset.id)"
                                    class="px-2.5 py-2 rounded-lg text-[11px] font-bold text-rose-600 bg-rose-50/70 border border-rose-200/70 cursor-pointer">
                                Hapus
                            </button>
                        ` : ''}
                    </div>
                </div>
            `;
        });

        if (tbody) tbody.innerHTML = desktopHtml;
        if (mobileList) mobileList.innerHTML = mobileHtml;

        if (pagInfo) {
            pagInfo.textContent = `Menampilkan ${startIdx + 1}–${endIdx} dari ${totalFiltered} tautan QR`;
        }
        if (pagControls) {
            pagControls.innerHTML = buildSmartPaginationHtml(qrHistoryPage, totalPages, 'goToQrHistoryPage');
        }
    }

    window.setQrModalLogFilter = function (filterType) {
        qrModalLogFilter = filterType || 'all';
        qrModalLogPage = 1;
        if (activeQrActivityId) {
            renderQrActivityModalContent(activeQrActivityId);
        }
    };

    window.goToQrModalLogPage = function (targetPage) {
        qrModalLogPage = Math.max(1, parseInt(targetPage, 10) || 1);
        if (activeQrActivityId) {
            renderQrActivityModalContent(activeQrActivityId);
        }
    };

    window.copyActiveModalQrUrl = function () {
        if (!activeQrModalUrl) return;
        window.copySpecificUrl(activeQrModalUrl);
    };

    function renderQrActivityModalContent(qrId) {
        const history = JSON.parse(localStorage.getItem('lrs_qr_history') || '[]');
        const item = history.find(h => (h.qr_id || '') === qrId || h.id === qrId);
        if (!item) return;

        const openCount = Number(item.open_count) || 0;
        const submitCount = Number(item.submit_count) || 0;
        const convRate = openCount > 0 ? ((submitCount / openCount) * 100) : 0;
        const barWidth = Math.min(100, Math.max(0, convRate));
        const unsubmittedCount = Math.max(0, openCount - submitCount);
        const statusMeta = getQrStatusMeta(item);

        activeQrModalUrl = sanitizeUrl(item.url || '');

        const elBadge = document.getElementById('qr-modal-id-badge');
        const elCatBadge = document.getElementById('qr-modal-category-badge');
        const elTitle = document.getElementById('qr-modal-title');
        const elSub = document.getElementById('qr-modal-project-subtitle');
        const elOpen = document.getElementById('qr-modal-open-count');
        const elLastOpenAt = document.getElementById('qr-modal-last-opened-at');
        const elSubmit = document.getElementById('qr-modal-submit-count');
        const elLastSubAt = document.getElementById('qr-modal-last-submitted-at');
        const elRate = document.getElementById('qr-modal-conversion-rate');
        const elDropSummary = document.getElementById('qr-modal-drop-summary');
        const elDevice = document.getElementById('qr-modal-last-device');
        const elContract = document.getElementById('qr-modal-contract-code');
        const elStatus = document.getElementById('qr-modal-status-badge');
        const elFunnelLabel = document.getElementById('qr-modal-funnel-label');
        const elFunnelBar = document.getElementById('qr-modal-funnel-bar');
        const elOpenLink = document.getElementById('qr-modal-open-link');
        const elFooterInfo = document.getElementById('qr-modal-footer-info');
        const elPagination = document.getElementById('qr-modal-log-pagination');
        const listEl = document.getElementById('qr-modal-activity-list');

        if (elBadge) elBadge.textContent = item.qr_id || qrId;
        if (elCatBadge) elCatBadge.textContent = item.category_name || 'Semua Lingkup';
        if (elTitle) elTitle.textContent = item.project_name || 'Log Aktivitas & Konversi QR';
        if (elSub) elSub.textContent = `Pendamping: ${item.personnel_name || 'Personel LRS'} • Dibuat: ${formatQrDateTimeWib(item.created_at)}`;
        if (elOpen) elOpen.textContent = `${openCount}x`;
        if (elLastOpenAt) elLastOpenAt.textContent = item.last_opened_at ? `Terakhir: ${formatQrRelativeTime(item.last_opened_at) || formatQrDateTimeWib(item.last_opened_at)}` : 'Belum dibuka';
        if (elSubmit) elSubmit.textContent = `${submitCount}x`;
        if (elLastSubAt) elLastSubAt.textContent = item.last_submitted_at ? `Terakhir: ${formatQrRelativeTime(item.last_submitted_at) || formatQrDateTimeWib(item.last_submitted_at)}` : 'Belum terisi';
        if (elRate) elRate.textContent = `${convRate.toFixed(1)}%`;
        if (elDropSummary) {
            elDropSummary.textContent = openCount === 0
                ? 'Belum ada kunjungan'
                : (unsubmittedCount > 0 ? `${unsubmittedCount} buka belum submit` : 'Semua kunjungan terisi');
        }
        if (elDevice) elDevice.textContent = item.last_device || '—';
        if (elContract) elContract.textContent = item.project_code || 'GENERAL';
        if (elStatus) {
            elStatus.textContent = statusMeta.label;
            elStatus.className = `px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${statusMeta.badgeClass}`;
        }
        if (elFunnelLabel) elFunnelLabel.textContent = `${submitCount} selesai dari ${openCount} dibuka (${convRate.toFixed(1)}%)`;
        if (elFunnelBar) {
            elFunnelBar.style.width = `${barWidth.toFixed(1)}%`;
            elFunnelBar.className = `h-full ${statusMeta.barClass} rounded-full transition-all duration-300`;
        }
        if (elOpenLink) {
            elOpenLink.setAttribute('href', activeQrModalUrl);
        }

        // Update state tombol filter log modal
        ['all', 'submitted', 'opened'].forEach(type => {
            const btn = document.getElementById(`qr-log-filter-${type}`);
            if (!btn) return;
            const active = qrModalLogFilter === type;
            btn.className = active
                ? 'px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#003B73] text-white shadow-2xs transition-all cursor-pointer'
                : 'px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-600 hover:text-slate-900 transition-all cursor-pointer';
        });

        if (!listEl) return;

        const allVisits = normalizeQrVisitLogs(item).sort((a, b) => {
            const ta = new Date(a.opened_at || 0).getTime() || 0;
            const tb = new Date(b.opened_at || 0).getTime() || 0;
            return tb - ta;
        });

        const filteredVisits = allVisits.filter(visit => {
            if (qrModalLogFilter === 'all') return true;
            if (qrModalLogFilter === 'submitted') return visit.status === 'submitted';
            return visit.status !== 'submitted';
        });

        if (filteredVisits.length === 0) {
            listEl.innerHTML = `
                <div class="p-6 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500">
                    ${allVisits.length === 0
                        ? 'Belum ada sesi kunjungan atau pemindaian pada tautan QR ini.'
                        : 'Tidak ada sesi kunjungan untuk filter status yang dipilih.'}
                </div>
            `;
            if (elFooterInfo) elFooterInfo.textContent = `${allVisits.length} sesi kunjungan tercatat`;
            if (elPagination) elPagination.innerHTML = '';
            return;
        }

        const totalVisits = filteredVisits.length;
        const totalLogPages = Math.max(1, Math.ceil(totalVisits / QR_MODAL_LOG_PER_PAGE));
        if (qrModalLogPage > totalLogPages) qrModalLogPage = totalLogPages;
        if (qrModalLogPage < 1) qrModalLogPage = 1;

        const logStartIdx = (qrModalLogPage - 1) * QR_MODAL_LOG_PER_PAGE;
        const logEndIdx = Math.min(totalVisits, logStartIdx + QR_MODAL_LOG_PER_PAGE);
        const pageVisits = filteredVisits.slice(logStartIdx, logEndIdx);

        if (elFooterInfo) {
            elFooterInfo.textContent = `Menampilkan ${logStartIdx + 1}–${logEndIdx} dari ${totalVisits} sesi kunjungan`;
        }
        if (elPagination) {
            elPagination.innerHTML = totalLogPages > 1
                ? buildSmartPaginationHtml(qrModalLogPage, totalLogPages, 'goToQrModalLogPage')
                : '';
        }

        listEl.innerHTML = pageVisits.map((visit, idx) => {
            const seqNo = logStartIdx + idx + 1;
            const isSubmit = visit.status === 'submitted';
            const openedTimeFormatted = formatQrDateTimeWib(visit.opened_at, true);
            const openedRelTime = formatQrRelativeTime(visit.opened_at);
            const submittedTimeFormatted = visit.submitted_at ? formatQrDateTimeWib(visit.submitted_at, true) : '';
            const devText = escapeHtml(visit.device || 'Desktop');

            let devIcon = '<svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>';
            if (visit.device === 'Smartphone') {
                devIcon = '<svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>';
            } else if (visit.device === 'Tablet') {
                devIcon = '<svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 18h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>';
            }

            const respBadge = (isSubmit && visit.respondent_id)
                ? `<span class="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200 font-mono text-[10px] font-bold">ID: ${escapeHtml(visit.respondent_id)}</span>`
                : '';

            const durationBadge = (isSubmit && visit.duration_seconds)
                ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white text-[#003B73] border border-blue-200/80 text-[10px] font-extrabold shadow-2xs tabular-nums shrink-0" title="Durasi pengisian dari dibuka hingga selesai kirim">
                        <svg class="w-3 h-3 text-sky-600 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span>${escapeHtml(formatQrDuration(visit.duration_seconds))}</span>
                   </span>`
                : `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold shrink-0">Sesi Terbuka</span>`;

            const subs = Array.isArray(visit.submissions) ? visit.submissions : [];
            const categoryPills = subs.length > 0
                ? `<div class="flex flex-wrap items-center gap-1 mt-1.5">
                        ${subs.map(s => `<span class="px-2 py-0.5 rounded-md bg-emerald-100/80 text-emerald-800 border border-emerald-200/80 text-[10px] font-bold">${escapeHtml(s.category_name || 'Survei')}</span>`).join('')}
                   </div>`
                : '';

            return `
                <div class="rounded-xl border p-3.5 transition-colors ${isSubmit ? 'bg-emerald-50/45 border-emerald-200/80' : 'bg-slate-50/85 border-slate-200/90'}">
                    <div class="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b ${isSubmit ? 'border-emerald-200/60' : 'border-slate-200/70'}">
                        <div class="flex items-start gap-2.5 min-w-0">
                            <div class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isSubmit ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100/80 text-amber-700'}">
                                ${isSubmit
                                    ? '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.3" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>'
                                    : '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.1" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>'}
                            </div>
                            <div class="min-w-0">
                                <div class="flex flex-wrap items-center gap-1.5">
                                    <span class="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-black text-slate-600 tabular-nums">#${seqNo}</span>
                                    <span class="text-xs font-extrabold ${isSubmit ? 'text-emerald-800' : 'text-slate-800'}">
                                        ${isSubmit ? 'Selesai Dikirim' : 'Dibuka • Belum Submit'}
                                    </span>
                                    ${respBadge}
                                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200/90 text-[10px] font-bold text-slate-700">
                                        ${devIcon}
                                        <span>${devText}</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                        ${durationBadge}
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2.5">
                        <div class="bg-white/90 rounded-lg p-2.5 border border-slate-200/70">
                            <span class="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Dibuka / Dipindai</span>
                            <div class="text-[11px] font-bold text-slate-800 mt-0.5 tabular-nums">${escapeHtml(openedTimeFormatted)}</div>
                            ${openedRelTime ? `<span class="inline-block text-[10px] font-semibold text-slate-500 mt-0.5">${escapeHtml(openedRelTime)}</span>` : ''}
                        </div>

                        <div class="bg-white/90 rounded-lg p-2.5 border ${isSubmit ? 'border-emerald-200/80' : 'border-slate-200/70'}">
                            <span class="block text-[10px] font-extrabold uppercase tracking-wider ${isSubmit ? 'text-emerald-600' : 'text-slate-400'}">Selesai Dikirim</span>
                            ${isSubmit
                                ? `<div class="text-[11px] font-bold text-emerald-800 mt-0.5 tabular-nums">${escapeHtml(submittedTimeFormatted)}</div>
                                   ${categoryPills}`
                                : `<div class="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 italic mt-1">
                                        <span class="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0"></span>
                                        <span>Belum diselesaikan</span>
                                   </div>`}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    window.openQrActivityModal = function (qrId) {
        const modal = document.getElementById('qrActivityModal');
        if (!modal || !qrId) return;

        activeQrActivityId = qrId;
        qrModalLogFilter = 'all';
        qrModalLogPage = 1;
        renderQrActivityModalContent(qrId);
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    };

    window.closeQrActivityModal = function () {
        const modal = document.getElementById('qrActivityModal');
        if (!modal) return;
        activeQrActivityId = null;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    };

    window.copySpecificUrl = function (url) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(() => {
                showAdminToast('Tautan berhasil disalin!');
            }).catch(() => fallbackCopyText(url, () => showAdminToast('Tautan berhasil disalin!')));
        } else {
            fallbackCopyText(url, () => showAdminToast('Tautan berhasil disalin!'));
        }
    };

    window.deleteQrHistory = function (id) {
        if (!confirm('Hapus riwayat tautan & QR ini?')) return;
        const history = JSON.parse(localStorage.getItem('lrs_qr_history') || '[]');
        const updated = history.filter(h => h.id !== id);
        localStorage.setItem('lrs_qr_history', JSON.stringify(updated));
        renderQrHistoryTable();
        showAdminToast('Riwayat QR Code berhasil dihapus.');
    };

    /**
     * =========================================================================
     * 8. SECTION 5: KELOLA PROYEK & PERSONEL PENDAMPING LRS (CRUD)
     * =========================================================================
     */
    window.switchProyekPersonelSubtab = function (subtab) {
        const paneProjects = document.getElementById('subtab-content-projects') || document.getElementById('subtab-pane-projects');
        const panePersonnel = document.getElementById('subtab-content-personnel') || document.getElementById('subtab-pane-personnel');
        const btnProjects = document.getElementById('subtab-btn-projects') || document.getElementById('btn-subtab-projects');
        const btnPersonnel = document.getElementById('subtab-btn-personnel') || document.getElementById('btn-subtab-personnel');

        if (subtab === 'projects') {
            if (paneProjects) paneProjects.classList.remove('hidden');
            if (panePersonnel) panePersonnel.classList.add('hidden');
            if (btnProjects) btnProjects.className = 'px-4 py-2 rounded-xl text-xs font-bold transition-all bg-[#003B73] text-white shadow-sm flex items-center gap-1.5 cursor-pointer';
            if (btnPersonnel) btnPersonnel.className = 'px-4 py-2 rounded-xl text-xs font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 flex items-center gap-1.5 cursor-pointer';
            renderProjectsTable();
        } else {
            if (paneProjects) paneProjects.classList.add('hidden');
            if (panePersonnel) panePersonnel.classList.remove('hidden');
            if (btnPersonnel) btnPersonnel.className = 'px-4 py-2 rounded-xl text-xs font-bold transition-all bg-[#003B73] text-white shadow-sm flex items-center gap-1.5 cursor-pointer';
            if (btnProjects) btnProjects.className = 'px-4 py-2 rounded-xl text-xs font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 flex items-center gap-1.5 cursor-pointer';
            renderPersonnelTable();
        }
    };

    // A. Proyek CRUD
    window.onProjectsPerPageChange = function () {
        const el = document.getElementById('projects-per-page');
        projectsPerPage = Math.max(1, parseInt(el?.value || '5', 10) || 5);
        projectsPage = 1;
        renderProjectsTable();
    };

    window.goToProjectsPage = function (targetPage) {
        projectsPage = Math.max(1, parseInt(targetPage, 10) || 1);
        renderProjectsTable();
    };

    function renderProjectsTable() {
        const tbody = document.getElementById('table-projects-body') || document.getElementById('projects-table-body');
        const emptyState = document.getElementById('table-projects-empty');
        const countBadge = document.getElementById('count-subtab-projects');
        const pagBar = document.getElementById('projects-pagination-bar');
        if (!tbody) return;

        const projects = JSON.parse(localStorage.getItem('lrs_projects_data') || '[]');
        const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
        if (countBadge) countBadge.textContent = projects.length;

        if (projects.length === 0) {
            tbody.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            if (pagBar) pagBar.classList.add('hidden');
            return;
        }

        if (emptyState) emptyState.classList.add('hidden');

        const pag = paginateTableSlice({
            items: projects,
            currentPage: projectsPage,
            perPage: projectsPerPage,
            perPageSelectId: 'projects-per-page',
            barId: 'projects-pagination-bar',
            infoId: 'projects-pagination-info',
            controlsId: 'projects-pagination-controls',
            unitLabel: 'proyek',
            goToFnName: 'goToProjectsPage'
        });
        projectsPage = pag.currentPage;
        projectsPerPage = pag.perPage;

        let html = '';
        pag.pageItems.forEach(p => {
            const isAktif = p.status === 'Aktif';
            const relatedCount = surveys.filter(s => (s.project_name || '').toLowerCase() === (p.name || '').toLowerCase() || (s.project_code || '') === p.code).length;
            const safeProjId = escapeHtml(p.id);
            html += `
                <tr class="hover:bg-slate-50/80 transition-colors border-b border-slate-100 text-xs">
                    <td class="px-4 py-3.5 font-black text-[#003B73] whitespace-nowrap">
                        ${escapeHtml(p.code)}
                    </td>
                    <td class="px-4 py-3.5 font-bold text-slate-800">
                        ${escapeHtml(p.name)}
                    </td>
                    <td class="px-4 py-3.5 text-slate-600">
                        ${escapeHtml(p.client)}
                    </td>
                    <td class="px-4 py-3.5 text-center font-bold text-slate-700">
                        ${escapeHtml(p.target_pic || 10)} PIC
                    </td>
                    <td class="px-4 py-3.5 text-center font-bold text-[#003B73]">
                        ${relatedCount} Survei
                    </td>
                    <td class="px-4 py-3.5 text-center">
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-black ${isAktif ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600 border border-slate-200'}">
                            ${escapeHtml(p.status || 'Aktif')}
                        </span>
                    </td>
                    <td class="px-4 py-3.5 text-center whitespace-nowrap">
                        <button type="button"
                                data-id="${safeProjId}"
                                onclick="openProjectModal(this.dataset.id)"
                                class="text-blue-700 hover:underline font-bold mr-3 cursor-pointer">
                            Edit
                        </button>
                        <button type="button"
                                data-id="${safeProjId}"
                                onclick="deleteProject(this.dataset.id)"
                                class="text-rose-600 hover:underline font-bold cursor-pointer">
                            Hapus
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }

    window.openProjectModal = function (id) {
        const modal = document.getElementById('projectModal');
        if (!modal) return;

        const elId = document.getElementById('project-form-id');
        const elCode = document.getElementById('project-form-contract') || document.getElementById('project-form-code');
        const elName = document.getElementById('project-form-name');
        const elClient = document.getElementById('project-form-institution') || document.getElementById('project-form-client');
        const elTarget = document.getElementById('project-form-target');
        const elStatus = document.getElementById('project-form-status');
        const elTitle = document.getElementById('modal-project-title');

        if (id && id !== 'add') {
            const projects = JSON.parse(localStorage.getItem('lrs_projects_data') || '[]');
            const proj = projects.find(p => p.id === id);
            if (proj) {
                if (elId) elId.value = proj.id;
                if (elCode) elCode.value = proj.code;
                if (elName) elName.value = proj.name;
                if (elClient) elClient.value = proj.client;
                if (elTarget) elTarget.value = proj.target_pic || 10;
                if (elStatus) elStatus.value = proj.status || 'Aktif';
                if (elTitle) elTitle.textContent = 'Edit Data Proyek';
            }
        } else {
            if (elId) elId.value = '';
            if (elCode) elCode.value = `CTR-LRS-2026-${String(Math.floor(100 + Math.random() * 900))}`;
            if (elName) elName.value = '';
            if (elClient) elClient.value = '';
            if (elTarget) elTarget.value = 10;
            if (elStatus) elStatus.value = 'Aktif';
            if (elTitle) elTitle.textContent = 'Tambah Proyek Baru';
        }

        modal.classList.remove('hidden');
        modal.classList.add('flex');
    };

    window.closeProjectModal = function () {
        const modal = document.getElementById('projectModal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    };

    window.saveProjectModal = function (e) {
        if (e) e.preventDefault();
        try {
            const id = document.getElementById('project-form-id')?.value;
            const code = (document.getElementById('project-form-contract') || document.getElementById('project-form-code'))?.value.trim();
            const name = document.getElementById('project-form-name')?.value.trim();
            const client = (document.getElementById('project-form-institution') || document.getElementById('project-form-client'))?.value.trim();
            const targetPic = parseInt(document.getElementById('project-form-target')?.value, 10) || 10;
            const status = document.getElementById('project-form-status')?.value || 'Aktif';

            const projects = JSON.parse(localStorage.getItem('lrs_projects_data') || '[]');

            if (id) {
                const idx = projects.findIndex(p => p.id === id);
                if (idx !== -1) {
                    projects[idx] = { ...projects[idx], code, name, client, target_pic: targetPic, status };
                }
            } else {
                projects.push({
                    id: 'proj-' + Date.now(),
                    code,
                    name,
                    client,
                    target_pic: targetPic,
                    status
                });
            }

            localStorage.setItem('lrs_projects_data', JSON.stringify(projects));
            closeProjectModal();
            renderProjectsTable();
            populateOverviewProjectFilter();
            populateSurveysProjectFilter();
            populateQrDropdowns();
            showAdminToast(`Data proyek "${name}" berhasil disimpan.`);
        } catch (err) {
            console.error('Error saat menyimpan proyek:', err);
        }
    };

    window.deleteProject = function (id) {
        if (!confirm('Hapus data proyek ini?')) return;
        const projects = JSON.parse(localStorage.getItem('lrs_projects_data') || '[]');
        const updated = projects.filter(p => p.id !== id);
        localStorage.setItem('lrs_projects_data', JSON.stringify(updated));
        renderProjectsTable();
        populateOverviewProjectFilter();
        populateSurveysProjectFilter();
        populateQrDropdowns();
        showAdminToast('Data proyek berhasil dihapus.');
    };

    // B. Personel CRUD
    window.onPersonnelPerPageChange = function () {
        const el = document.getElementById('personnel-per-page');
        personnelPerPage = Math.max(1, parseInt(el?.value || '5', 10) || 5);
        personnelPage = 1;
        renderPersonnelTable();
    };

    window.goToPersonnelPage = function (targetPage) {
        personnelPage = Math.max(1, parseInt(targetPage, 10) || 1);
        renderPersonnelTable();
    };

    function renderPersonnelTable() {
        const tbody = document.getElementById('table-personnel-body') || document.getElementById('personnel-table-body');
        const emptyState = document.getElementById('table-personnel-empty');
        const countBadge = document.getElementById('count-subtab-personnel');
        const pagBar = document.getElementById('personnel-pagination-bar');
        if (!tbody) return;

        const personnel = JSON.parse(localStorage.getItem('lrs_personnel_data') || '[]');
        const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
        if (countBadge) countBadge.textContent = personnel.length;

        if (personnel.length === 0) {
            tbody.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            if (pagBar) pagBar.classList.add('hidden');
            return;
        }

        if (emptyState) emptyState.classList.add('hidden');

        const pag = paginateTableSlice({
            items: personnel,
            currentPage: personnelPage,
            perPage: personnelPerPage,
            perPageSelectId: 'personnel-per-page',
            barId: 'personnel-pagination-bar',
            infoId: 'personnel-pagination-info',
            controlsId: 'personnel-pagination-controls',
            unitLabel: 'personel',
            goToFnName: 'goToPersonnelPage'
        });
        personnelPage = pag.currentPage;
        personnelPerPage = pag.perPage;

        let html = '';
        pag.pageItems.forEach(pe => {
            const relatedCount = surveys.filter(s => (s.accompanying_personnel || '').toLowerCase() === (pe.name || '').toLowerCase()).length;
            const safePersId = escapeHtml(pe.id);
            html += `
                <tr class="hover:bg-slate-50/80 transition-colors border-b border-slate-100 text-xs">
                    <td class="px-4 py-3.5 font-bold text-slate-800">
                        ${escapeHtml(pe.name)}
                    </td>
                    <td class="px-4 py-3.5 text-slate-600">
                        ${escapeHtml(pe.division)}
                    </td>
                    <td class="px-4 py-3.5 text-[#003B73] font-semibold">
                        ${escapeHtml(pe.whatsapp)}
                    </td>
                    <td class="px-4 py-3.5 text-slate-500">
                        ${escapeHtml(pe.email)}
                    </td>
                    <td class="px-4 py-3.5 text-center font-bold text-[#003B73]">
                        ${relatedCount} Survei
                    </td>
                    <td class="px-4 py-3.5 text-center whitespace-nowrap">
                        <button type="button"
                                data-id="${safePersId}"
                                onclick="openPersonnelModal(this.dataset.id)"
                                class="text-blue-700 hover:underline font-bold mr-3 cursor-pointer">
                            Edit
                        </button>
                        <button type="button"
                                data-id="${safePersId}"
                                onclick="deletePersonnel(this.dataset.id)"
                                class="text-rose-600 hover:underline font-bold cursor-pointer">
                            Hapus
                        </button>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }

    window.openPersonnelModal = function (id) {
        const modal = document.getElementById('personnelModal');
        if (!modal) return;

        const elId = document.getElementById('personnel-form-id');
        const elName = document.getElementById('personnel-form-name');
        const elDivision = document.getElementById('personnel-form-division');
        const elWa = document.getElementById('personnel-form-whatsapp');
        const elEmail = document.getElementById('personnel-form-email');
        const elTitle = document.getElementById('modal-personnel-title');

        if (id && id !== 'add') {
            const personnel = JSON.parse(localStorage.getItem('lrs_personnel_data') || '[]');
            const pers = personnel.find(p => p.id === id);
            if (pers) {
                if (elId) elId.value = pers.id;
                if (elName) elName.value = pers.name;
                if (elDivision) elDivision.value = pers.division;
                if (elWa) elWa.value = pers.whatsapp;
                if (elEmail) elEmail.value = pers.email;
                if (elTitle) elTitle.textContent = 'Edit Data Personel';
            }
        } else {
            if (elId) elId.value = '';
            if (elName) elName.value = '';
            if (elDivision) elDivision.value = '';
            if (elWa) elWa.value = '';
            if (elEmail) elEmail.value = '';
            if (elTitle) elTitle.textContent = 'Tambah Personel Baru';
        }

        modal.classList.remove('hidden');
        modal.classList.add('flex');
    };

    window.closePersonnelModal = function () {
        const modal = document.getElementById('personnelModal');
        if (modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }
    };

    window.savePersonnelModal = function (e) {
        if (e) e.preventDefault();
        try {
            const id = document.getElementById('personnel-form-id')?.value;
            const name = document.getElementById('personnel-form-name')?.value.trim();
            const division = document.getElementById('personnel-form-division')?.value.trim();
            const whatsapp = document.getElementById('personnel-form-whatsapp')?.value.trim();
            const email = document.getElementById('personnel-form-email')?.value.trim();

            const personnel = JSON.parse(localStorage.getItem('lrs_personnel_data') || '[]');

            if (id) {
                const idx = personnel.findIndex(p => p.id === id);
                if (idx !== -1) {
                    personnel[idx] = { ...personnel[idx], name, division, whatsapp, email };
                }
            } else {
                personnel.push({
                    id: 'pers-' + Date.now(),
                    name,
                    division,
                    whatsapp,
                    email
                });
            }

            localStorage.setItem('lrs_personnel_data', JSON.stringify(personnel));
            closePersonnelModal();
            renderPersonnelTable();
            populateQrDropdowns();
            showAdminToast(`Personel "${name}" berhasil disimpan.`);
        } catch (err) {
            console.error('Error saat menyimpan personel:', err);
        }
    };

    window.deletePersonnel = function (id) {
        if (!confirm('Hapus personel ini?')) return;
        const personnel = JSON.parse(localStorage.getItem('lrs_personnel_data') || '[]');
        const updated = personnel.filter(p => p.id !== id);
        localStorage.setItem('lrs_personnel_data', JSON.stringify(updated));
        renderPersonnelTable();
        populateQrDropdowns();
        showAdminToast('Data personel berhasil dihapus.');
    };

    /**
     * =========================================================================
     * 9. SECTION 6: PENGATURAN & PREFERENSI SISTEM
     * =========================================================================
     */
    function loadAdminSettings() {
        const settings = JSON.parse(localStorage.getItem('lrs_admin_settings') || '{}');
        const targetInput = document.getElementById('setting-target-score');
        const soundToggle = document.getElementById('setting-toggle-sound');
        const waToggle = document.getElementById('setting-toggle-whatsapp') || document.getElementById('setting-toggle-wa');

        if (targetInput) targetInput.value = (parseFloat(settings.target_score) || DEFAULT_TARGET_SCORE).toFixed(1);
        const isAudioEnabled = (settings.audio_notification_enabled !== false) && (settings.enable_sound !== false);
        if (soundToggle) soundToggle.checked = isAudioEnabled;
        if (waToggle) waToggle.checked = settings.enable_wa_simulation !== false;
    }

    window.saveAdminTargetSetting = function (e) {
        if (e) e.preventDefault();
        try {
            const targetInput = document.getElementById('setting-target-score');
            const newTarget = parseFloat(targetInput?.value) || DEFAULT_TARGET_SCORE;

            const settings = JSON.parse(localStorage.getItem('lrs_admin_settings') || '{}');
            settings.target_score = newTarget;
            localStorage.setItem('lrs_admin_settings', JSON.stringify(settings));

            renderOverviewData();
            showAdminToast(`Target kepuasan perusahaan diperbarui ke ${newTarget.toFixed(1)}%.`);
        } catch (err) {
            console.error('Error saat menyimpan target skor:', err);
        }
    };

    window.saveNotificationToggles = function () {
        const soundToggle = document.getElementById('setting-toggle-sound');
        const waToggle = document.getElementById('setting-toggle-whatsapp') || document.getElementById('setting-toggle-wa');

        const settings = JSON.parse(localStorage.getItem('lrs_admin_settings') || '{}');
        const isAudioEnabled = soundToggle ? soundToggle.checked : true;
        settings.audio_notification_enabled = isAudioEnabled;
        settings.enable_sound = isAudioEnabled;
        settings.enable_wa_simulation = waToggle ? waToggle.checked : true;
        localStorage.setItem('lrs_admin_settings', JSON.stringify(settings));

        showAdminToast(isAudioEnabled ? 'Efek suara notifikasi diaktifkan.' : 'Efek suara notifikasi dinonaktifkan.');
    };

    window.toggleSoundSetting = function (isChecked) {
        const settings = JSON.parse(localStorage.getItem('lrs_admin_settings') || '{}');
        settings.audio_notification_enabled = isChecked;
        settings.enable_sound = isChecked;
        localStorage.setItem('lrs_admin_settings', JSON.stringify(settings));
        if (isChecked) {
            window.playNotificationChime(true);
        }
        showAdminToast(isChecked ? 'Efek suara notifikasi diaktifkan.' : 'Efek suara notifikasi dinonaktifkan.');
    };

    window.toggleWaSimulationSetting = function (isChecked) {
        const settings = JSON.parse(localStorage.getItem('lrs_admin_settings') || '{}');
        settings.enable_wa_simulation = isChecked;
        localStorage.setItem('lrs_admin_settings', JSON.stringify(settings));
        showAdminToast(isChecked ? 'Simulasi notifikasi WhatsApp diaktifkan.' : 'Simulasi notifikasi WhatsApp dinonaktifkan.');
    };

    window.onNotifLogsPerPageChange = function () {
        const el = document.getElementById('notif-logs-per-page');
        notifLogsPerPage = Math.max(1, parseInt(el?.value || '5', 10) || 5);
        notifLogsPage = 1;
        renderNotificationLogs();
    };

    window.goToNotifLogsPage = function (targetPage) {
        notifLogsPage = Math.max(1, parseInt(targetPage, 10) || 1);
        renderNotificationLogs();
    };

    function renderNotificationLogs() {
        const tbody = document.getElementById('table-notif-logs-body') || document.getElementById('notification-logs-table-body');
        const emptyState = document.getElementById('table-notif-logs-empty');
        const pagBar = document.getElementById('notif-logs-pagination-bar');
        if (!tbody) return;

        const logs = JSON.parse(localStorage.getItem('lrs_notification_logs') || '[]');
        if (logs.length === 0) {
            tbody.innerHTML = '';
            if (emptyState) emptyState.classList.remove('hidden');
            if (pagBar) pagBar.classList.add('hidden');
            return;
        }

        if (emptyState) emptyState.classList.add('hidden');

        const pag = paginateTableSlice({
            items: logs,
            currentPage: notifLogsPage,
            perPage: notifLogsPerPage,
            perPageSelectId: 'notif-logs-per-page',
            barId: 'notif-logs-pagination-bar',
            infoId: 'notif-logs-pagination-info',
            controlsId: 'notif-logs-pagination-controls',
            unitLabel: 'log notifikasi',
            goToFnName: 'goToNotifLogsPage'
        });
        notifLogsPage = pag.currentPage;
        notifLogsPerPage = pag.perPage;

        let html = '';
        pag.pageItems.forEach(log => {
            html += `
                <tr class="border-b border-slate-100 text-xs hover:bg-slate-50/70 transition-colors">
                    <td class="px-3 py-2.5 font-mono text-[11px] text-slate-500 whitespace-nowrap">${escapeHtml(log.timestamp)}</td>
                    <td class="px-3 py-2.5 font-semibold text-slate-800">${escapeHtml(log.recipient)}</td>
                    <td class="px-3 py-2.5">
                        <span class="px-2 py-0.5 rounded text-[10px] font-bold ${log.channel === 'WhatsApp' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}">
                            ${escapeHtml(log.channel)}
                        </span>
                    </td>
                    <td class="px-3 py-2.5 font-mono text-[11px] text-[#003B73] font-bold">${escapeHtml(log.reference_no || '-')}</td>
                    <td class="px-3 py-2.5 text-slate-600">${escapeHtml(log.type)}</td>
                    <td class="px-3 py-2.5 text-center">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                            ${escapeHtml(log.status)}
                        </span>
                    </td>
                </tr>
            `;
        });

        tbody.innerHTML = html;
    }

    window.resetToSeedDemoData = function () {
        if (!confirm('Apakah Anda yakin ingin mereset seluruh data contoh kembali ke awal? Semua perubahan tersimpan di peramban ini akan digantikan data default.')) {
            return;
        }

        seedFallbackData(true);
        renderOverviewData();
        renderSurveysTable();
        renderComplaintsView();
        renderProjectsTable();
        renderPersonnelTable();
        populateOverviewProjectFilter();
        populateSurveysProjectFilter();
        populateQrDropdowns();
        renderQrHistoryTable();
        loadAdminSettings();
        renderNotificationLogs();
        updateNotificationBell();
        updateComplaintTabBadge();

        showAdminToast('Seluruh data berhasil diatur ulang ke data contoh awal!');
    };

    /**
     * =========================================================================
     * 10. SISTEM NOTIFIKASI LONCENG & DROPDOWN ANTAR-TAB
     * =========================================================================
     */
    function updateNotificationBell() {
        const badgeEl = document.getElementById('bell-unread-badge');
        const listContainer = document.getElementById('notification-list-container');
        const countTextEl = document.getElementById('notif-unread-count-text');

        const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');

        const unreadCount = surveys.filter(s => s.is_read === false).length;

        if (badgeEl) {
            const countSpan = document.getElementById('bell-unread-count');
            const pingSpan = document.getElementById('bell-unread-ping');
            const countText = unreadCount > 99 ? '99+' : String(unreadCount);

            if (unreadCount > 0) {
                if (countSpan) {
                    countSpan.textContent = countText;
                } else {
                    badgeEl.textContent = countText;
                }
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
            countTextEl.textContent = `${unreadCount} baru`;
        }

        if (!listContainer) return;

        if (surveys.length === 0) {
            listContainer.innerHTML = `
                <div class="p-6 text-center text-slate-400">
                    <p class="text-xs font-semibold">Belum ada survei baru masuk.</p>
                </div>
            `;
            return;
        }

        const reversed = [...surveys].map((s, idx) => ({ ...s, _origIdx: idx })).reverse();

        let html = '';
        reversed.slice(0, 8).forEach(item => {
            const isUnread = item.is_read === false;
            const catName = item.category_name || CATEGORY_NAMES[item.category_id] || 'Pelaksanaan Proyek';
            const respondentLabel = item.client_name || item.respondent_id || 'Responden Klien';
            const projectLabel = item.project_name || 'Proyek LRS';
            const relTime = getRelativeTime(item.submitted_at);

            html += `
                <div onclick="markSurveyNotificationAsRead(${item._origIdx})"
                     class="p-3.5 px-4 cursor-pointer transition-colors flex items-start gap-3 select-none ${isUnread ? 'bg-blue-50/70 hover:bg-blue-100/70' : 'bg-white hover:bg-slate-50'}">
                    <div class="mt-1 shrink-0 flex items-center justify-center">
                        ${isUnread 
                            ? '<span class="w-2.5 h-2.5 rounded-full bg-[#003B73] ring-4 ring-blue-100"></span>' 
                            : '<span class="w-2 h-2 rounded-full bg-slate-300"></span>'}
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="flex items-center justify-between gap-2 mb-0.5">
                            <span class="text-xs font-bold text-slate-800 truncate">${escapeHtml(catName)}</span>
                            <span class="text-[10px] font-semibold text-slate-400 shrink-0">${escapeHtml(relTime)}</span>
                        </div>
                        <p class="text-[11px] text-slate-600 truncate">
                            <span class="font-semibold text-slate-700">${escapeHtml(respondentLabel)}</span> • <span class="text-slate-500">${escapeHtml(projectLabel)}</span>
                        </p>
                    </div>
                </div>
            `;
        });

        listContainer.innerHTML = html;
    }

    function getRelativeTime(isoString) {
        if (!isoString) return 'Baru saja';
        const past = new Date(isoString).getTime();
        const now = Date.now();
        const diffSec = Math.floor((now - past) / 1000);

        if (diffSec < 60) return 'Baru saja';
        const diffMin = Math.floor(diffSec / 60);
        if (diffMin < 60) return `${diffMin} menit lalu`;
        const diffHour = Math.floor(diffMin / 60);
        if (diffHour < 24) return `${diffHour} jam lalu`;
        const diffDay = Math.floor(diffHour / 24);
        return `${diffDay} hari lalu`;
    }

    window.toggleNotificationDropdown = function (e) {
        if (e) e.stopPropagation();
        const dropdown = document.getElementById('notification-dropdown');
        if (!dropdown) return;

        if (dropdown.classList.contains('hidden')) {
            updateNotificationBell();
            dropdown.classList.remove('hidden');
        } else {
            dropdown.classList.add('hidden');
        }
    };

    window.markSurveyNotificationAsRead = function (origIdx) {
        try {
            const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
            if (surveys[origIdx]) {
                surveys[origIdx].is_read = true;
                localStorage.setItem('lrs_survey_data', JSON.stringify(surveys));
                updateNotificationBell();
            }
        } catch (e) {
            console.error('Error saat menandai survei dibaca:', e);
        }
    };

    window.markAllNotificationsAsRead = function () {
        try {
            const surveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
            surveys.forEach(s => {
                s.is_read = true;
            });
            localStorage.setItem('lrs_survey_data', JSON.stringify(surveys));
            updateNotificationBell();
            showAdminToast('Semua notifikasi survei telah ditandai dibaca.');
        } catch (e) {
            console.error('Error saat menandai semua survei dibaca:', e);
        }
    };

    // Tutup dropdown otomatis saat klik di luar
    document.addEventListener('click', function (e) {
        const wrapper = document.getElementById('notification-bell-wrapper');
        const dropdown = document.getElementById('notification-dropdown');
        if (wrapper && dropdown && !wrapper.contains(e.target)) {
            dropdown.classList.add('hidden');
        }
    });

    /**
     * =========================================================================
     * 11. BADGE ANGKA TAB DAFTAR KELUHAN
     * =========================================================================
     */
    function updateComplaintTabBadge() {
        try {
            const complaints = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
            const openCount = complaints.filter(c => (c.status || '').toLowerCase() === 'open').length;

            const badgeEl = document.getElementById('tab-complaint-badge');
            const mobileBadgeEl = document.getElementById('mobile-complaint-badge');

            [badgeEl, mobileBadgeEl].forEach(b => {
                if (b) {
                    if (openCount > 0) {
                        b.textContent = openCount > 99 ? '99+' : openCount;
                        b.classList.remove('hidden');
                    } else {
                        b.classList.add('hidden');
                    }
                }
            });
        } catch (e) {
            console.error('Error saat memperbarui badge tab keluhan:', e);
        }
    }

    /**
     * =========================================================================
     * 12. TOAST POPUP NOTIFIKASI
     * =========================================================================
     */
    function showAdminToast(message) {
        let container = document.getElementById('admin-toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = 'bg-[#002244] text-white border border-blue-900/80 shadow-[0_12px_32px_rgba(0,18,36,0.35)] rounded-2xl p-4 flex items-start gap-3 pointer-events-auto transform transition-all duration-300 ease-out translate-y-4 opacity-0 border-l-4 border-l-sky-500';
        toast.innerHTML = `
            <div class="w-8 h-8 rounded-xl bg-blue-900/70 text-sky-300 flex items-center justify-center shrink-0 font-bold text-sm shadow-xs border border-blue-700/60">
                🔔
            </div>
            <div class="flex-1 min-w-0 pt-0.5">
                <span class="text-xs font-black tracking-tight text-white block mb-0.5">Pemberitahuan Sistem</span>
                <p class="text-[11px] text-slate-200 leading-snug break-words">${escapeHtml(message)}</p>
            </div>
            <button type="button" class="text-slate-400 hover:text-white transition-colors p-1 -mr-1 -mt-1 cursor-pointer" onclick="this.parentElement.remove()">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        `;

        container.appendChild(toast);
        requestAnimationFrame(() => {
            toast.classList.remove('translate-y-4', 'opacity-0');
            toast.classList.add('translate-y-0', 'opacity-100');
        });

        setTimeout(() => {
            toast.classList.remove('translate-y-0', 'opacity-100');
            toast.classList.add('translate-y-2', 'opacity-0');
            setTimeout(() => {
                if (toast.parentElement) toast.remove();
            }, 300);
        }, 4000);
    }

    function highlightRespondentCard() {
        const card = document.getElementById('card-partisipasi-responden');
        if (!card) return;
        card.classList.add('ring-4', 'ring-blue-400/60', 'scale-[1.02]', 'bg-blue-50/70');
        setTimeout(() => {
            card.classList.remove('ring-4', 'ring-blue-400/60', 'scale-[1.02]', 'bg-blue-50/70');
        }, 2000);
    }

    /**
     * =========================================================================
     * 13. STORAGE EVENT LISTENER (ANTAR-TAB REAL-TIME)
     * =========================================================================
     */
    function initStorageEventListener() {
        window.addEventListener('storage', function (e) {
            if (e.key === 'lrs_survey_data') {
                try {
                    const newSurveys = JSON.parse(e.newValue || '[]');
                    const oldSurveys = JSON.parse(e.oldValue || '[]');

                    if (newSurveys.length > oldSurveys.length) {
                        const latest = newSurveys[newSurveys.length - 1];
                        const catName = latest.category_name || CATEGORY_NAMES[latest.category_id] || 'Pelaksanaan Proyek';

                        showAdminToast(`Survei baru masuk • ${catName} (${latest.project_name || 'Proyek LRS'})`);
                        highlightRespondentCard();
                        playNotificationChime();
                    }

                    updateNotificationBell();
                    renderOverviewData();
                    renderSurveysTable();
                    if (window.LrsCsiEngine && typeof window.LrsCsiEngine.refresh === 'function') {
                        window.LrsCsiEngine.refresh();
                    }
                } catch (err) {
                    console.error('Error saat menangani event storage survei:', err);
                }
            }

            if (e.key === 'lrs_complaint_data') {
                try {
                    const newComplaints = JSON.parse(e.newValue || '[]');
                    const oldComplaints = JSON.parse(e.oldValue || '[]');

                    if (newComplaints.length > oldComplaints.length) {
                        const latest = newComplaints[newComplaints.length - 1];
                        showAdminToast(`Keluhan baru masuk • ${latest.category || 'Keluhan'} (${latest.ticket_id})`);
                        playNotificationChime();
                    }

                    updateComplaintTabBadge();
                    renderComplaintsView();
                    renderOverviewData();
                } catch (err) {
                    console.error('Error saat menangani event storage keluhan:', err);
                }
            }

            if (e.key === 'lrs_qr_history') {
                try {
                    const newQrList = JSON.parse(e.newValue || '[]');
                    const oldQrList = JSON.parse(e.oldValue || '[]');

                    const oldMap = {};
                    oldQrList.forEach(function (item) {
                        if (item && item.qr_id) {
                            oldMap[item.qr_id] = item;
                        }
                    });

                    let triggeredSubmit = false;
                    let triggeredOpen = false;
                    let latestEventItem = null;

                    newQrList.forEach(function (item) {
                        if (!item || !item.qr_id) {
                            return;
                        }
                        const prev = oldMap[item.qr_id];
                        const prevSubmit = prev ? Number(prev.submit_count || 0) : 0;
                        const prevOpen = prev ? Number(prev.open_count || 0) : 0;
                        const currSubmit = Number(item.submit_count || 0);
                        const currOpen = Number(item.open_count || 0);

                        if (currSubmit > prevSubmit) {
                            triggeredSubmit = true;
                            latestEventItem = item;
                        } else if (currOpen > prevOpen && !triggeredSubmit) {
                            triggeredOpen = true;
                            latestEventItem = item;
                        }
                    });

                    if (triggeredSubmit && latestEventItem) {
                        const device = latestEventItem.last_device || 'Perangkat';
                        showAdminToast(`Survei selesai dikirim via ${latestEventItem.qr_id} (${device})`);
                        playNotificationChime();
                    } else if (triggeredOpen && latestEventItem) {
                        const device = latestEventItem.last_device || 'Perangkat';
                        showAdminToast(`Tautan ${latestEventItem.qr_id} baru saja dibuka (${device})`);
                    }

                    renderQrHistoryTable();

                    const activityModal = document.getElementById('qrActivityModal');
                    if (activityModal && !activityModal.classList.contains('hidden') && activeQrActivityId) {
                        renderQrActivityModalContent(activeQrActivityId);
                    }
                } catch (err) {
                    console.error('Error saat menangani event storage riwayat QR:', err);
                }
            }
        });
    }

    /**
     * =========================================================================
     * 14. UTILITAS DOWNLOAD FILE CSV
     * =========================================================================
     */
    function downloadCsvFile(csvContent, filename) {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    /**
     * =========================================================================
     * 15. INISIALISASI SAAT DOM READY
     * =========================================================================
     */
    document.addEventListener('DOMContentLoaded', function () {
        seedFallbackData();
        initSidebarState();
        initAutoplayAudioUnlock();
        initGeneralSurveyLinkCard();
        populateOverviewProjectFilter();
        populateSurveysProjectFilter();
        populateQrDropdowns();
        renderQrHistoryTable();
        renderOverviewData();
        renderComplaintsView();
        updateNotificationBell();
        updateComplaintTabBadge();
        initStorageEventListener();
        if (window.LrsCsiEngine && typeof window.LrsCsiEngine.refresh === 'function') {
            window.LrsCsiEngine.refresh();
        }

        // Tangani navigasi awal via hash
        window.addEventListener('hashchange', handleHashChange);
        handleHashChange();
    });

})();
