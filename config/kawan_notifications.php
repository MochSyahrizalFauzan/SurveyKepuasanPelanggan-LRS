<?php

return [
    'storage' => [
        'disk' => 'local',
        'recipients_path' => 'kawan/notification_recipients.json',
        'logs_path' => 'kawan/notification_logs.json',
        'max_logs' => 100,
    ],

    'brand' => [
        'system_name' => 'KAWAN LRS — PT Len Railway Systems',
        'company_name' => 'PT Len Railway Systems',
        'primary_color' => '#2E3192',
        'accent_color' => '#D94126',
        'timezone' => 'Asia/Jakarta',
        'smap_footer' => 'Sistem Manajemen Anti Penyuapan (SMAP) ISO 37001 • PT Len Railway Systems',
    ],

    'events' => [
        'survey_submitted' => [
            'key' => 'notify_survey',
            'label' => 'Survei Baru',
            'short_label' => 'Survei',
            'description' => 'Kirim notifikasi setiap kali responden mengirim formulir survei kepuasan.',
        ],
        'survey_low_score' => [
            'key' => 'notify_low_score',
            'label' => 'Alert Skor < 4',
            'short_label' => 'Skor < 4',
            'description' => 'Kirim peringatan prioritas bila ada indikator dengan skor kepuasan di bawah 4.',
        ],
        'complaint_submitted' => [
            'key' => 'notify_complaint',
            'label' => 'Keluhan Baru',
            'short_label' => 'Keluhan',
            'description' => 'Kirim notifikasi segera saat klien melaporkan keluhan atau pengaduan baru.',
        ],
    ],

    'subjects' => [
        'survey_submitted' => '[KAWAN LRS] Survei Kepuasan Baru — :project',
        'survey_low_score' => '[KAWAN LRS · Perhatian: Skor Kepuasan < 4] Survei — :project',
        'complaint_submitted' => '[KAWAN LRS · Keluhan Baru] :project',
        'test_email' => '[KAWAN LRS] Uji Coba Notifikasi Email Aktif',
    ],

    'ui' => [
        'tab_title' => 'Notifikasi Email',
        'tab_subtitle' => 'Kelola penerima notifikasi email dinamis berbasis JSON server tanpa database',
        'low_score_priority_label' => 'Perhatian: Skor Kepuasan < 4',
        'mailer_badges' => [
            'resend_active' => 'Resend API Aktif',
            'resend_missing_key' => 'Resend API Belum Dikonfigurasi (Isi RESEND_API_KEY di .env)',
            'mailtarget_active' => 'Mailtarget API Aktif',
            'mailtarget_missing_key' => 'Mailtarget API Belum Dikonfigurasi (Isi MAILTARGET_API_KEY di .env)',
            'smtp_active' => 'Mode SMTP Aktif',
            'log_mode' => 'Mode Simulasi Lokal (MAIL_MAILER=log)',
        ],
    ],
];
