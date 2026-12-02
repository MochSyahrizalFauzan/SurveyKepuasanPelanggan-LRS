/**
 * PT Len Railway Systems — Demo Data Seeder
 * Auto-seed data simulasi realistis sektor perkeretaapian ke localStorage.
 * Hanya berjalan otomatis jika 'lrs_demo_initialized' belum ada DAN 'lrs_survey_data' masih kosong.
 */
(function () {
    'use strict';

    const SEED_FLAG = 'lrs_demo_initialized';
    const TRANSACTION_KEYS = [
        'lrs_survey_data',
        'lrs_complaint_data',
        'lrs_qr_history',
        'lrs_projects_data',
        'lrs_personnel_data',
        'lrs_admin_audit_logs',
        'lrs_notification_logs',
        'lrs_dismissed_notifications'
    ];

    function hoursAgoIso(hours) {
        return new Date(Date.now() - hours * 3600 * 1000).toISOString();
    }

    function daysAgoIso(days) {
        return new Date(Date.now() - days * 24 * 3600 * 1000).toISOString();
    }

    function daysFromNowIso(days) {
        return new Date(Date.now() + days * 24 * 3600 * 1000).toISOString();
    }

    function buildDemoProjects() {
        return [
            {
                id: 'proj-1',
                code: 'CTR-LRS-2026-001',
                name: 'Sistem Persinyalan Elektrik Lintas Manggarai - Bekasi',
                client: 'PT Kereta Api Indonesia (Persero)',
                target_pic: 10,
                status: 'Aktif'
            },
            {
                id: 'proj-2',
                code: 'CTR-LRS-2026-014',
                name: 'Upgrade Jaringan Telekomunikasi Operasi KRL Jabodetabek',
                client: 'PT KAI Commuter',
                target_pic: 8,
                status: 'Aktif'
            },
            {
                id: 'proj-3',
                code: 'CTR-LRS-2025-032',
                name: 'Pemasangan Platform Screen Door (PSD) Stasiun MRT Fase 2',
                client: 'PT MRT Jakarta (Perseroda)',
                target_pic: 8,
                status: 'Aktif'
            },
            {
                id: 'proj-4',
                code: 'CTR-LRS-2025-078',
                name: 'Pemeliharaan Berkala Interlocking & Gardu Traksi Lintas Jawa',
                client: 'Ditjen Perkeretaapian Kemenhub',
                target_pic: 12,
                status: 'Aktif'
            },
            {
                id: 'proj-5',
                code: 'CTR-LRS-2024-105',
                name: 'Modernisasi Sistem Persinyalan LRT Jabodebek Segmen Dukuh Atas',
                client: 'PT Adhi Karya / KAI LRT',
                target_pic: 6,
                status: 'Selesai'
            }
        ];
    }

    function buildDemoPersonnel() {
        return [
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
                email: 'annisa.rahmadani@lrs.co.id'
            },
            {
                id: 'pers-3',
                name: 'Reza Firmansyah, S.T.',
                division: 'Divisi Telekomunikasi & SCADA Kereta',
                whatsapp: '081234567803',
                email: 'reza.firmansyah@lrs.co.id'
            },
            {
                id: 'pers-4',
                name: 'Fajar Nugraha, S.T.',
                division: 'Divisi Pemeliharaan Fasilitas Operasi',
                whatsapp: '081234567804',
                email: 'fajar.nugraha@lrs.co.id'
            },
            {
                id: 'pers-5',
                name: 'Budi Santoso, Dipl.Eng.',
                division: 'Divisi Konstruksi & K3L Lapangan',
                whatsapp: '081234567805',
                email: 'budi.santoso@lrs.co.id'
            }
        ];
    }

    function buildDemoSurveys(projects, personnel) {
        const auditTime = daysAgoIso(1);
        const auditEntry = {
            id: 'AUD-1764489000001-1001',
            timestamp: auditTime,
            actor: 'Admin Portal',
            module: 'Survei',
            action: 'Edit Metadata Responden',
            target_ref: 'SRV-20260212-0002',
            reference_no: 'SRV-20260212-0002',
            changed_at: auditTime,
            changed_by: 'Admin Portal',
            reason: 'Penyesuaian nama PIC dan jabatan sesuai surat penugasan resmi PT KAI Commuter.',
            changes: [
                {
                    field: 'Nama Klien / Responden',
                    old_value: 'Dian P.',
                    new_value: 'Dian Pertiwi, S.T.'
                },
                {
                    field: 'Instansi / Jabatan',
                    old_value: 'Staf Teknik',
                    new_value: 'Supervisor Teknik Telekomunikasi · PT KAI Commuter'
                }
            ]
        };

        const globalAuditLogs = [
            auditEntry,
            {
                id: 'AUD-1764489000002-1002',
                timestamp: daysAgoIso(19),
                actor: 'Admin Portal',
                module: 'Proyek & Personel',
                action: 'Tambah Proyek',
                target_ref: projects[0].code,
                reason: 'Registrasi proyek kontrak baru untuk evaluasi CSI triwulan I',
                changes: [
                    { field: 'Nama Proyek', old_value: '-', new_value: projects[0].name },
                    { field: 'Klien', old_value: '-', new_value: projects[0].client },
                    { field: 'Status', old_value: '-', new_value: 'Aktif' }
                ]
            },
            {
                id: 'AUD-1764489000003-1003',
                timestamp: daysAgoIso(14),
                actor: 'Admin Portal',
                module: 'QR & Tautan',
                action: 'Buat Tautan QR Proyek',
                target_ref: 'QR-2026-001',
                reason: 'Survei Berkala Persinyalan Manggarai-Bekasi',
                changes: [
                    { field: 'Proyek', old_value: '-', new_value: projects[0].name },
                    { field: 'Personel', old_value: '-', new_value: personnel[0].name }
                ]
            },
            {
                id: 'AUD-1764489000004-1004',
                timestamp: hoursAgoIso(12),
                actor: 'Admin Portal',
                module: 'Keluhan',
                action: 'Update Status & CAPA Keluhan',
                target_ref: 'TKT-2026-004',
                reason: 'Pemasangan cable protector standar K3L serta verifikasi jalur permanen.',
                changes: [
                    { field: 'Status', old_value: 'In Progress', new_value: 'Resolved' },
                    { field: 'PIC Penanganan', old_value: '-', new_value: 'Fajar Nugraha, S.T.' }
                ]
            },
            {
                id: 'AUD-1764489000005-1005',
                timestamp: hoursAgoIso(10),
                actor: 'Admin Portal',
                module: 'Keluhan',
                action: 'Update Status & CAPA Keluhan',
                target_ref: 'TKT-2026-002',
                reason: 'Penerbitan salinan digital terverifikasi melalui portal dokumentasi proyek.',
                changes: [
                    { field: 'Status', old_value: 'Open', new_value: 'In Progress' },
                    { field: 'PIC Penanganan', old_value: '-', new_value: 'Reza Firmansyah, S.T.' }
                ]
            },
            {
                id: 'AUD-1764489000006-1006',
                timestamp: hoursAgoIso(6),
                actor: 'Admin Portal',
                module: 'Pengaturan',
                action: 'Ubah Target CSI',
                target_ref: 'SYSTEM',
                reason: 'Penetapan standar acuan mutu CSI korporat PT Len Railway Systems sebesar 80.0%',
                changes: [
                    { field: 'Target Mutu CSI (%)', old_value: '78.0%', new_value: '80.0%' }
                ]
            },
            {
                id: 'AUD-1764489000007-1007',
                timestamp: hoursAgoIso(3),
                actor: 'Admin Portal',
                module: 'Ekspor',
                action: 'Ekspor Matriks CSI (CSV)',
                target_ref: 'ALL-PROJECTS',
                reason: 'Ekspor 21 indikator matriks CSI (10 responden terhitung) untuk tinjauan manajemen',
                changes: []
            }
        ];

        const surveys = [
            {
                reference_no: 'SRV-20260201-0001',
                respondent_id: 'PIC-801101',
                client_name: 'Hendra Kusuma, S.T.',
                client_role: 'Manajer Operasi Persinyalan · PT KAI (Persero)',
                survey_source: 'contract',
                project_code: projects[0].code,
                project_name: projects[0].name,
                category_id: 'A',
                category_name: 'Layanan & Dukungan',
                accompanying_personnel: personnel[0].name,
                personnel_wa_status: 'Terkirim',
                submitted_at: daysAgoIso(18),
                attachment_name: 'Berita_Acara_Rapat_Teknis_Manggarai.pdf',
                general_notes: 'Tim persinyalan sangat responsif dalam membahas integrasi sistem eksisting di lintas Manggarai.',
                is_read: true,
                answers: [
                    { question_id: 'A1', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'A2', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'A3', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'A4', category: 'Layanan & Dukungan', kepentingan: 4, kepuasan: 5 },
                    { question_id: 'A5', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 4 }
                ]
            },
            {
                reference_no: 'SRV-20260212-0002',
                respondent_id: 'PIC-801102',
                client_name: 'Dian Pertiwi, S.T.',
                client_role: 'Supervisor Teknik Telekomunikasi · PT KAI Commuter',
                survey_source: 'contract',
                project_code: projects[1].code,
                project_name: projects[1].name,
                category_id: 'A',
                category_name: 'Layanan & Dukungan',
                accompanying_personnel: personnel[2].name,
                personnel_wa_status: 'Terkirim',
                submitted_at: daysAgoIso(15),
                attachment_name: null,
                general_notes: 'Perlu peningkatan kecepatan tanggap pada window time perawatan malam hari.',
                is_read: true,
                metadataUpdatedAt: auditTime,
                metadata_audit_logs: [auditEntry],
                answers: [
                    { question_id: 'A1', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 3, reason: 'Respon eskalasi gangguan transmisi fiber pada window time malam hari masih melebihi 2 jam.' },
                    { question_id: 'A2', category: 'Layanan & Dukungan', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'A3', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'A4', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 3, reason: 'Ketersediaan personel standby akhir pekan masih terbatas ketika ada cutover mendadak.' },
                    { question_id: 'A5', category: 'Layanan & Dukungan', kepentingan: 4, kepuasan: 4 }
                ]
            },
            {
                reference_no: 'SRV-20260214-0003',
                respondent_id: 'PIC-GEN-204',
                client_name: 'Fajar Prasetyo',
                client_role: 'Konsultan Transportasi Perkeretaapian',
                survey_source: 'general',
                project_code: 'GENERAL',
                project_name: 'Survei Umum (Non-Kontrak)',
                category_id: 'A',
                category_name: 'Layanan & Dukungan',
                accompanying_personnel: 'Layanan Umum LRS',
                personnel_wa_status: 'Terkirim',
                submitted_at: daysAgoIso(12),
                attachment_name: null,
                general_notes: 'Pemaparan teknis produk persinyalan lokal LRS sangat jelas dan informatif.',
                is_read: true,
                answers: [
                    { question_id: 'A1', category: 'Layanan & Dukungan', kepentingan: 4, kepuasan: 5 },
                    { question_id: 'A2', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'A3', category: 'Layanan & Dukungan', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'A4', category: 'Layanan & Dukungan', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'A5', category: 'Layanan & Dukungan', kepentingan: 5, kepuasan: 5 }
                ]
            },
            {
                reference_no: 'SRV-20260216-0004',
                respondent_id: 'PIC-801104',
                client_name: 'Ir. Santosa Wibowo, M.T.',
                client_role: 'Project Director · PT KAI (Persero)',
                survey_source: 'contract',
                project_code: projects[0].code,
                project_name: projects[0].name,
                category_id: 'B',
                category_name: 'Pelaksanaan Proyek',
                accompanying_personnel: personnel[0].name,
                personnel_wa_status: 'Terkirim',
                submitted_at: daysAgoIso(10),
                attachment_name: 'Laporan_Commissioning_Wesel_Bekasi.pdf',
                general_notes: 'Prosedur K3L di area rel aktif dijalankan dengan sangat disiplin oleh tim lapangan.',
                is_read: false,
                answers: [
                    { question_id: 'B1', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B2', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'B3', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'B4', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'B5', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'B6', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B7', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B8', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'B9', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'B10', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'B11', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 5 }
                ]
            },
            {
                reference_no: 'SRV-20260218-0005',
                respondent_id: 'PIC-801105',
                client_name: 'Maya Sari Kusumawati, S.T.',
                client_role: 'Kepala Divisi Sistem Stasiun · PT MRT Jakarta',
                survey_source: 'contract',
                project_code: projects[2].code,
                project_name: projects[2].name,
                category_id: 'B',
                category_name: 'Pelaksanaan Proyek',
                accompanying_personnel: personnel[4].name,
                personnel_wa_status: 'Terkirim',
                submitted_at: daysAgoIso(8),
                attachment_name: 'Catatan_Inspeksi_PSD_Fase2.jpg',
                general_notes: 'Kualitas instalasi mekanik baik, namun keterlambatan pengadaan sensor pintu perlu diantisipasi.',
                is_read: false,
                answers: [
                    { question_id: 'B1', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 2, reason: 'Pengiriman komponen sensor pintu otomatis mengalami keterlambatan hampir 2 minggu dari jadwal kontrak.' },
                    { question_id: 'B2', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B3', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B4', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B5', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 3, reason: 'Sebagian dokumen hasil factory acceptance test masih memerlukan revisi penomoran.' },
                    { question_id: 'B6', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B7', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B8', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B9', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'B10', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'B11', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 }
                ]
            },
            {
                reference_no: 'SRV-20260220-0006',
                respondent_id: 'PIC-801106',
                client_name: 'Drs. Bambang Priyono',
                client_role: 'Pejabat Pembuat Komitmen · Ditjen Perkeretaapian',
                survey_source: 'contract',
                project_code: projects[3].code,
                project_name: projects[3].name,
                category_id: 'B',
                category_name: 'Pelaksanaan Proyek',
                accompanying_personnel: personnel[3].name,
                personnel_wa_status: 'Terkirim',
                submitted_at: daysAgoIso(6),
                attachment_name: null,
                general_notes: 'Pelaporan progres mingguan sangat rapi dan mudah diaudit.',
                is_read: true,
                answers: [
                    { question_id: 'B1', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'B2', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B3', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 5 },
                    { question_id: 'B4', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'B5', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'B6', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'B7', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'B8', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B9', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 5 },
                    { question_id: 'B10', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'B11', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 5 }
                ]
            },
            {
                reference_no: 'SRV-20260221-0007',
                respondent_id: 'PIC-GEN-319',
                client_name: 'Rina Oktavia',
                client_role: 'Pengawas Independen Keselamatan Rel',
                survey_source: 'general',
                project_code: 'GENERAL',
                project_name: 'Survei Umum - Pengawas Independen Keselamatan Rel',
                category_id: 'B',
                category_name: 'Pelaksanaan Proyek',
                accompanying_personnel: 'Layanan Umum LRS',
                personnel_wa_status: 'Terkirim',
                submitted_at: daysAgoIso(4),
                attachment_name: null,
                general_notes: 'Mohon perketat pengawasan penataan kabel sementara di area akses stasiun.',
                is_read: true,
                answers: [
                    { question_id: 'B1', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B2', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B3', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'B4', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 3, reason: 'Masih ditemukan pelindung kabel sementara yang belum terpasang penuh di koridor teknisi.' },
                    { question_id: 'B5', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'B6', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'B7', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'B8', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B9', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 3, reason: 'Area penyimpanan sisa material pembungkus kabel perlu dirapikan segera setelah pekerjaan selesai.' },
                    { question_id: 'B10', category: 'Pelaksanaan Proyek', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'B11', category: 'Pelaksanaan Proyek', kepentingan: 4, kepuasan: 4 }
                ]
            },
            {
                reference_no: 'SRV-20260223-0008',
                respondent_id: 'PIC-801108',
                client_name: 'Joko Widarsono, M.T.',
                client_role: 'Maintenance Manager · PT MRT Jakarta',
                survey_source: 'contract',
                project_code: projects[2].code,
                project_name: projects[2].name,
                category_id: 'C',
                category_name: 'Masa Pemeliharaan',
                accompanying_personnel: personnel[1].name,
                personnel_wa_status: 'Terkirim',
                submitted_at: daysAgoIso(3),
                attachment_name: 'Log_Preventive_Maintenance_PSD.pdf',
                general_notes: 'Ketersediaan suku cadang dan alih pengetahuan ke tim operasional MRT berjalan optimal.',
                is_read: true,
                answers: [
                    { question_id: 'C1', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'C2', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'C3', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'C4', category: 'Masa Pemeliharaan', kepentingan: 4, kepuasan: 5 },
                    { question_id: 'C5', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 5 }
                ]
            },
            {
                reference_no: 'SRV-20260225-0009',
                respondent_id: 'PIC-801109',
                client_name: 'Agus Hermawan, S.T.',
                client_role: 'Kepala Unit Sintelis · Ditjen Perkeretaapian',
                survey_source: 'contract',
                project_code: projects[3].code,
                project_name: projects[3].name,
                category_id: 'C',
                category_name: 'Masa Pemeliharaan',
                accompanying_personnel: personnel[3].name,
                personnel_wa_status: 'Terkirim',
                submitted_at: daysAgoIso(2),
                attachment_name: null,
                general_notes: 'Harap siapkan ringkasan panduan troubleshooting cepat berbahasa Indonesia untuk teknisi stasiun.',
                is_read: false,
                answers: [
                    { question_id: 'C1', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'C2', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 3, reason: 'Lead time pengiriman modul cadangan track circuit untuk wilayah Jawa Timur perlu dipercepat.' },
                    { question_id: 'C3', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'C4', category: 'Masa Pemeliharaan', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'C5', category: 'Masa Pemeliharaan', kepentingan: 4, kepuasan: 3, reason: 'Modul pelatihan lanjutan troubleshooting belum mencakup studi kasus gangguan petir.' }
                ]
            },
            {
                reference_no: 'SRV-20260227-0010',
                respondent_id: 'PIC-801110',
                client_name: 'Nurul Hidayah, S.T.',
                client_role: 'Asset Reliability Lead · PT KAI Commuter',
                survey_source: 'contract',
                project_code: projects[4].code,
                project_name: projects[4].name,
                category_id: 'C',
                category_name: 'Masa Pemeliharaan',
                accompanying_personnel: personnel[1].name,
                personnel_wa_status: 'Terkirim',
                submitted_at: hoursAgoIso(18),
                attachment_name: null,
                general_notes: 'Performa interlocking sangat stabil selama periode operasi puncak.',
                is_read: true,
                answers: [
                    { question_id: 'C1', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'C2', category: 'Masa Pemeliharaan', kepentingan: 4, kepuasan: 4 },
                    { question_id: 'C3', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 5 },
                    { question_id: 'C4', category: 'Masa Pemeliharaan', kepentingan: 5, kepuasan: 4 },
                    { question_id: 'C5', category: 'Masa Pemeliharaan', kepentingan: 4, kepuasan: 5 }
                ]
            }
        ];

        return { surveys, auditLogs: globalAuditLogs };
    }

    function buildDemoComplaints(projects) {
        return [
            {
                ticket_id: 'TKT-2026-001',
                reporter_name: 'Ir. Santosa Wibowo, M.T.',
                client_name: 'Ir. Santosa Wibowo, M.T.',
                reporter_contact: 'santosa.wibowo@kai.id',
                project_name: projects[0].name,
                project_code: projects[0].code,
                category: 'Teknis & Produk',
                title: 'Fluktuasi Pembacaan Sensor Wesel No. 12 Stasiun Manggarai',
                subject: 'Fluktuasi Pembacaan Sensor Wesel No. 12 Stasiun Manggarai',
                description: 'Terjadi jeda indikasi status wesel pada panel OCC selama 3 detik saat kereta melintas pada jam sibuk pagi.',
                attachment_name: 'Log_Event_Interlocking_MGR.pdf',
                urgency: 'Kritis',
                status: 'Open',
                sla_hours: 12,
                created_at: hoursAgoIso(16),
                in_progress_at: null,
                resolved_at: null,
                pic: 'Ir. Dwi Suryanto, S.T.',
                pic_name: 'Ir. Dwi Suryanto, S.T.',
                rca: '',
                capa: '',
                root_cause: null,
                action_taken: null,
                is_read: false,
                timeline_notes: [
                    { timestamp: hoursAgoIso(16), status: 'Open', pic_name: null, note: 'Tiket keluhan prioritas kritis diterima dari OCC Manggarai.' }
                ],
                audit_trail: [
                    { timestamp: hoursAgoIso(16), status: 'Open', note: 'Tiket keluhan diterima dan menunggu pemeriksaan modul sensor.' }
                ]
            },
            {
                ticket_id: 'TKT-2026-002',
                reporter_name: 'Dian Pertiwi, S.T.',
                client_name: 'Dian Pertiwi, S.T.',
                reporter_contact: 'dian.pertiwi@krl.co.id',
                project_name: projects[1].name,
                project_code: projects[1].code,
                category: 'Layanan',
                title: 'Keterlambatan Penyerahan Berita Acara Uji Redundansi Fiber',
                subject: 'Keterlambatan Penyerahan Berita Acara Uji Redundansi Fiber',
                description: 'Dokumen berita acara pengujian failover ring fiber optik lintas Bogor-Jakarta belum diterima oleh tim pengawas.',
                attachment_name: null,
                urgency: 'Sedang',
                status: 'In Progress',
                sla_hours: 24,
                created_at: hoursAgoIso(32),
                in_progress_at: hoursAgoIso(10),
                resolved_at: null,
                pic: 'Reza Firmansyah, S.T.',
                pic_name: 'Reza Firmansyah, S.T.',
                rca: 'Proses verifikasi tanda tangan pengawas lintas masih menunggu sinkronisasi jadwal inspeksi.',
                capa: 'Penerbitan salinan digital terverifikasi melalui portal dokumentasi proyek.',
                root_cause: 'Proses verifikasi tanda tangan pengawas lintas masih menunggu sinkronisasi jadwal inspeksi.',
                action_taken: 'Penerbitan salinan digital terverifikasi melalui portal dokumentasi proyek.',
                is_read: true,
                timeline_notes: [
                    { timestamp: hoursAgoIso(32), status: 'Open', pic_name: null, note: 'Tiket diterima oleh tim administrasi proyek.' },
                    { timestamp: hoursAgoIso(10), status: 'In Progress', pic_name: 'Reza Firmansyah, S.T.', note: 'Dokumen sedang difinalisasi untuk pengiriman digital.' }
                ],
                audit_trail: [
                    { timestamp: hoursAgoIso(32), status: 'Open', note: 'Tiket masuk ke antrean tindak lanjut.' },
                    { timestamp: hoursAgoIso(10), status: 'In Progress', note: 'Ditugaskan ke Reza Firmansyah, S.T.' }
                ]
            },
            {
                ticket_id: 'TKT-2026-003',
                reporter_name: 'Maya Sari Kusumawati, S.T.',
                client_name: 'Maya Sari Kusumawati, S.T.',
                reporter_contact: 'maya.sari@jakartamrt.co.id',
                project_name: projects[2].name,
                project_code: projects[2].code,
                category: 'Pelaksanaan Proyek',
                title: 'Penyesuaian Jadwal Kalibrasi Pintu Platform Stasiun Sudirman',
                subject: 'Penyesuaian Jadwal Kalibrasi Pintu Platform Stasiun Sudirman',
                description: 'Diperlukan penjadwalan ulang kalibrasi sensor halangan pintu PSD #4 agar tidak berbenturan dengan uji dinamis malam.',
                attachment_name: 'Jadwal_Window_Time_MRT.xlsx',
                urgency: 'Tinggi',
                status: 'In Progress',
                sla_hours: 24,
                created_at: hoursAgoIso(22),
                in_progress_at: hoursAgoIso(5),
                resolved_at: null,
                pic: 'Budi Santoso, Dipl.Eng.',
                pic_name: 'Budi Santoso, Dipl.Eng.',
                rca: 'Terdapat perubahan jadwal uji coba rangkaian oleh operator stasiun.',
                capa: 'Koordinasi slot window time baru pukul 00.30-03.30 WIB bersama tim operasi MRT.',
                root_cause: 'Terdapat perubahan jadwal uji coba rangkaian oleh operator stasiun.',
                action_taken: 'Koordinasi slot window time baru pukul 00.30-03.30 WIB bersama tim operasi MRT.',
                is_read: true,
                timeline_notes: [
                    { timestamp: hoursAgoIso(22), status: 'Open', pic_name: null, note: 'Permintaan penjadwalan ulang kalibrasi diterima.' },
                    { timestamp: hoursAgoIso(5), status: 'In Progress', pic_name: 'Budi Santoso, Dipl.Eng.', note: 'Tim lapangan sedang melakukan penyesuaian slot kerja malam.' }
                ],
                audit_trail: [
                    { timestamp: hoursAgoIso(22), status: 'Open', note: 'Tiket dibuka.' },
                    { timestamp: hoursAgoIso(5), status: 'In Progress', note: 'Tim PSD melakukan koordinasi window time.' }
                ]
            },
            {
                ticket_id: 'TKT-2026-004',
                reporter_name: 'Drs. Bambang Priyono',
                client_name: 'Drs. Bambang Priyono',
                reporter_contact: 'bambang.priyono@dephub.go.id',
                project_name: projects[3].name,
                project_code: projects[3].code,
                category: 'Masa Pemeliharaan',
                title: 'Permintaan Pelindung Kabel Grounding Koridor Gardu Traksi',
                subject: 'Permintaan Pelindung Kabel Grounding Koridor Gardu Traksi',
                description: 'Kabel pentanahan sementara di koridor teknisi perlu dipasang pelindung lantai agar aman dilalui saat inspeksi.',
                attachment_name: 'Foto_Koridor_Gardu.jpg',
                urgency: 'Rendah',
                status: 'Resolved',
                sla_hours: 48,
                created_at: hoursAgoIso(72),
                in_progress_at: hoursAgoIso(48),
                resolved_at: hoursAgoIso(12),
                pic: 'Fajar Nugraha, S.T.',
                pic_name: 'Fajar Nugraha, S.T.',
                rca: 'Kabel pengujian sementara belum ditutup pelindung karet setelah uji resistansi.',
                capa: 'Pemasangan cable protector standar K3L serta verifikasi jalur permanen.',
                root_cause: 'Kabel pengujian sementara belum ditutup pelindung karet setelah uji resistansi.',
                action_taken: 'Pemasangan cable protector standar K3L serta verifikasi jalur permanen.',
                is_read: true,
                timeline_notes: [
                    { timestamp: hoursAgoIso(72), status: 'Open', pic_name: null, note: 'Temuan inspeksi K3L dicatat ke sistem.' },
                    { timestamp: hoursAgoIso(48), status: 'In Progress', pic_name: 'Fajar Nugraha, S.T.', note: 'Teknisi pemeliharaan membawa material pelindung ke lokasi.' },
                    { timestamp: hoursAgoIso(12), status: 'Resolved', pic_name: 'Fajar Nugraha, S.T.', note: 'Jalur kabel sudah terpasang pelindung karet dan dinyatakan aman.' }
                ],
                audit_trail: [
                    { timestamp: hoursAgoIso(72), status: 'Open', note: 'Tiket diterima.' },
                    { timestamp: hoursAgoIso(48), status: 'In Progress', note: 'Penanganan oleh Fajar Nugraha, S.T.' },
                    { timestamp: hoursAgoIso(12), status: 'Resolved', note: 'Tiket ditutup setelah verifikasi lapangan.' }
                ]
            }
        ];
    }

    function buildDemoQrHistory(projects, personnel) {
        const origin = window.location.origin || '';
        return [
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
                created_at: daysAgoIso(20),
                expires_at: null,
                expiry_preset: 'never',
                is_revoked: false,
                revoked_reason: null,
                open_count: 3,
                submit_count: 2,
                last_opened_at: daysAgoIso(4),
                last_submitted_at: daysAgoIso(4),
                last_device: 'Desktop',
                visit_logs: [
                    {
                        visit_id: 'VST-GEN-003',
                        status: 'submitted',
                        opened_at: daysAgoIso(4),
                        submitted_at: daysAgoIso(4),
                        duration_seconds: 142,
                        device: 'Desktop',
                        respondent_id: 'PIC-GEN-319',
                        submissions: [{ survey_ref: 'SRV-20260221-0007', category_name: 'Pelaksanaan Proyek', submitted_at: daysAgoIso(4) }]
                    },
                    {
                        visit_id: 'VST-GEN-002',
                        status: 'opened',
                        opened_at: daysAgoIso(7),
                        submitted_at: null,
                        duration_seconds: null,
                        device: 'Smartphone',
                        respondent_id: null,
                        submissions: []
                    },
                    {
                        visit_id: 'VST-GEN-001',
                        status: 'submitted',
                        opened_at: daysAgoIso(12),
                        submitted_at: daysAgoIso(12),
                        duration_seconds: 118,
                        device: 'Desktop',
                        respondent_id: 'PIC-GEN-204',
                        submissions: [{ survey_ref: 'SRV-20260214-0003', category_name: 'Layanan & Dukungan', submitted_at: daysAgoIso(12) }]
                    }
                ]
            },
            {
                id: 'qr-1',
                qr_id: 'QR-2026-001',
                title: 'Survei Berkala Persinyalan Manggarai-Bekasi',
                project_name: projects[0].name,
                project_code: projects[0].code,
                personnel_name: personnel[0].name,
                category_id: 'all',
                category_name: 'Semua Lingkup',
                url: `${origin}/?proyek=${encodeURIComponent(projects[0].code)}&personel=${encodeURIComponent(personnel[0].name)}&kategori=all&qr_id=QR-2026-001`,
                created_at: daysAgoIso(19),
                expires_at: daysFromNowIso(30),
                expiry_preset: '30d',
                is_revoked: false,
                revoked_reason: null,
                open_count: 3,
                submit_count: 2,
                last_opened_at: daysAgoIso(10),
                last_submitted_at: daysAgoIso(10),
                last_device: 'Smartphone',
                visit_logs: [
                    {
                        visit_id: 'VST-SIG-003',
                        status: 'submitted',
                        opened_at: daysAgoIso(10),
                        submitted_at: daysAgoIso(10),
                        duration_seconds: 165,
                        device: 'Smartphone',
                        respondent_id: 'PIC-801104',
                        submissions: [{ survey_ref: 'SRV-20260216-0004', category_name: 'Pelaksanaan Proyek', submitted_at: daysAgoIso(10) }]
                    },
                    {
                        visit_id: 'VST-SIG-002',
                        status: 'opened',
                        opened_at: daysAgoIso(14),
                        submitted_at: null,
                        duration_seconds: null,
                        device: 'Tablet',
                        respondent_id: null,
                        submissions: []
                    },
                    {
                        visit_id: 'VST-SIG-001',
                        status: 'submitted',
                        opened_at: daysAgoIso(18),
                        submitted_at: daysAgoIso(18),
                        duration_seconds: 96,
                        device: 'Desktop',
                        respondent_id: 'PIC-801101',
                        submissions: [{ survey_ref: 'SRV-20260201-0001', category_name: 'Layanan & Dukungan', submitted_at: daysAgoIso(18) }]
                    }
                ]
            },
            {
                id: 'qr-2',
                qr_id: 'QR-2026-002',
                title: 'Evaluasi Masa Pemeliharaan MRT Fase 2',
                project_name: projects[2].name,
                project_code: projects[2].code,
                personnel_name: personnel[1].name,
                category_id: 'C',
                category_name: 'Masa Pemeliharaan',
                url: `${origin}/?proyek=${encodeURIComponent(projects[2].code)}&personel=${encodeURIComponent(personnel[1].name)}&kategori=C&qr_id=QR-2026-002`,
                created_at: daysAgoIso(9),
                expires_at: daysFromNowIso(7),
                expiry_preset: '7d',
                is_revoked: false,
                revoked_reason: null,
                open_count: 2,
                submit_count: 1,
                last_opened_at: daysAgoIso(3),
                last_submitted_at: daysAgoIso(3),
                last_device: 'Tablet',
                visit_logs: [
                    {
                        visit_id: 'VST-PSD-002',
                        status: 'submitted',
                        opened_at: daysAgoIso(3),
                        submitted_at: daysAgoIso(3),
                        duration_seconds: 89,
                        device: 'Tablet',
                        respondent_id: 'PIC-801108',
                        submissions: [{ survey_ref: 'SRV-20260223-0008', category_name: 'Masa Pemeliharaan', submitted_at: daysAgoIso(3) }]
                    },
                    {
                        visit_id: 'VST-PSD-001',
                        status: 'opened',
                        opened_at: daysAgoIso(5),
                        submitted_at: null,
                        duration_seconds: null,
                        device: 'Smartphone',
                        respondent_id: null,
                        submissions: []
                    }
                ]
            },
            {
                id: 'qr-3',
                qr_id: 'QR-2026-003',
                title: 'Survei Pemeliharaan Interlocking Lintas Jawa',
                project_name: projects[3].name,
                project_code: projects[3].code,
                personnel_name: personnel[3].name,
                category_id: 'C',
                category_name: 'Masa Pemeliharaan',
                url: `${origin}/?proyek=${encodeURIComponent(projects[3].code)}&personel=${encodeURIComponent(personnel[3].name)}&kategori=C&qr_id=QR-2026-003`,
                created_at: daysAgoIso(5),
                expires_at: daysAgoIso(1),
                expiry_preset: '24h',
                is_revoked: false,
                revoked_reason: null,
                open_count: 2,
                submit_count: 1,
                last_opened_at: daysAgoIso(2),
                last_submitted_at: daysAgoIso(2),
                last_device: 'Smartphone',
                visit_logs: [
                    {
                        visit_id: 'VST-MTC-002',
                        status: 'submitted',
                        opened_at: daysAgoIso(2),
                        submitted_at: daysAgoIso(2),
                        duration_seconds: 112,
                        device: 'Smartphone',
                        respondent_id: 'PIC-801109',
                        submissions: [{ survey_ref: 'SRV-20260225-0009', category_name: 'Masa Pemeliharaan', submitted_at: daysAgoIso(2) }]
                    },
                    {
                        visit_id: 'VST-MTC-001',
                        status: 'opened',
                        opened_at: daysAgoIso(4),
                        submitted_at: null,
                        duration_seconds: null,
                        device: 'Desktop',
                        respondent_id: null,
                        submissions: []
                    }
                ]
            }
        ];
    }

    function buildDemoNotificationLogs() {
        return [
            {
                id: 'notif-5',
                recipient: 'Administrator & Tim Quality Control LRS',
                channel: 'Sistem Web & Email',
                type: 'Keluhan Baru (Kritis): Fluktuasi Pembacaan Sensor Wesel No. 12',
                timestamp: '2026-02-26 08:15',
                status: 'Terkirim',
                reference_no: '#TKT-2026-001',
                entity_type: 'complaint',
                target_ref: '#TKT-2026-001',
                is_read: false,
                severity: 'critical'
            },
            {
                id: 'notif-4',
                recipient: 'Administrator Sistem LRS',
                channel: 'Sistem Web & Email',
                type: 'Rekap Survei Masuk (Ada Skor < 4)',
                timestamp: '2026-02-18 11:05',
                status: 'Terkirim',
                reference_no: 'SRV-20260218-0005',
                entity_type: 'survey',
                target_ref: 'SRV-20260218-0005',
                is_read: false,
                severity: 'warning'
            },
            {
                id: 'notif-3',
                recipient: 'Administrator Sistem LRS',
                channel: 'Sistem Web & Email',
                type: 'Rekap Survei Masuk',
                timestamp: '2026-02-25 09:45',
                status: 'Terkirim',
                reference_no: 'SRV-20260225-0009',
                entity_type: 'survey',
                target_ref: 'SRV-20260225-0009',
                is_read: true,
                severity: 'normal'
            },
            {
                id: 'notif-2',
                recipient: 'Personel Pendamping (Ir. Dwi Suryanto, S.T.)',
                channel: 'WhatsApp',
                type: 'Notifikasi Konfirmasi Klien',
                timestamp: '2026-02-16 14:20',
                status: 'Terkirim',
                reference_no: 'SRV-20260216-0004',
                entity_type: 'survey',
                target_ref: 'SRV-20260216-0004',
                is_read: true,
                severity: 'normal'
            },
            {
                id: 'notif-1',
                recipient: 'Pelanggan (Ir. Santosa Wibowo, M.T.)',
                channel: 'WhatsApp',
                type: 'Tanda Terima Survei',
                timestamp: '2026-02-16 14:20',
                status: 'Terkirim',
                reference_no: 'SRV-20260216-0004',
                entity_type: 'survey',
                target_ref: 'SRV-20260216-0004',
                is_read: true,
                severity: 'normal'
            }
        ];
    }

    function runSeeder() {
        const projects = buildDemoProjects();
        const personnel = buildDemoPersonnel();
        const surveyData = buildDemoSurveys(projects, personnel);
        const complaints = buildDemoComplaints(projects);
        const qrHistory = buildDemoQrHistory(projects, personnel);
        const notifLogs = buildDemoNotificationLogs();

        try {
            localStorage.setItem('lrs_projects_data', JSON.stringify(projects));
            localStorage.setItem('lrs_personnel_data', JSON.stringify(personnel));
            localStorage.setItem('lrs_survey_data', JSON.stringify(surveyData.surveys));
            localStorage.setItem('lrs_admin_audit_logs', JSON.stringify(surveyData.auditLogs));
            localStorage.setItem('lrs_complaint_data', JSON.stringify(complaints));
            localStorage.setItem('lrs_qr_history', JSON.stringify(qrHistory));
            localStorage.setItem('lrs_notification_logs', JSON.stringify(notifLogs));
        } catch (e) {
            console.error('[LrsDemoSeeder] Gagal menyimpan data demo ke localStorage:', e);
        }
    }

    /**
     * Auto-seed hanya jika flag belum ada DAN lrs_survey_data masih kosong.
     */
    function initDemoDataIfEmpty() {
        try {
            if (localStorage.getItem(SEED_FLAG)) {
                return false;
            }
            const parsedSurveys = JSON.parse(localStorage.getItem('lrs_survey_data') || '[]');
            if (Array.isArray(parsedSurveys) && parsedSurveys.length > 0) {
                localStorage.setItem(SEED_FLAG, 'true');
                return false;
            }
            runSeeder();
            localStorage.setItem(SEED_FLAG, 'true');
            return true;
        } catch (e) {
            runSeeder();
            try {
                localStorage.setItem(SEED_FLAG, 'true');
            } catch (_) {}
            return true;
        }
    }

    /**
     * Reset seluruh key transaksi lrs_* lalu jalankan ulang seeder demo.
     */
    function resetAndReload() {
        TRANSACTION_KEYS.forEach(key => {
            try {
                localStorage.removeItem(key);
            } catch (_) {}
        });
        try {
            localStorage.removeItem(SEED_FLAG);
        } catch (_) {}
        runSeeder();
        try {
            localStorage.setItem(SEED_FLAG, 'true');
        } catch (_) {}
    }

    /**
     * Kosongkan semua data transaksi, tetap set lrs_demo_initialized='true'
     * agar tidak auto-seed ulang saat halaman di-refresh (uji Empty State).
     */
    function clearAllData() {
        TRANSACTION_KEYS.forEach(key => {
            try {
                localStorage.removeItem(key);
            } catch (_) {}
        });
        try {
            localStorage.setItem(SEED_FLAG, 'true');
        } catch (_) {}
    }

    window.LrsDemoSeeder = {
        initDemoDataIfEmpty: initDemoDataIfEmpty,
        init: initDemoDataIfEmpty,
        resetAndReload: resetAndReload,
        clearAllData: clearAllData
    };

    initDemoDataIfEmpty();
})();
