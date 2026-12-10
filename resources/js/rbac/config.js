/**
 * KAWAN LRS — Konfigurasi Terpusat Prototipe RBAC Dinamis (localStorage)
 * SATU sumber kebenaran untuk modul, 15 permission key, 4 role default,
 * 4 akun demo, alias kompatibilitas, dan label UI.
 */

export const RBAC_STORAGE_KEYS = {
    ROLES: 'kawan_rbac_roles',
    USERS: 'kawan_rbac_users',
    SESSION: 'kawan_rbac_session',
    AUDIT_LOGS: 'kawan_rbac_audit_logs',
    SEEDED: 'kawan_rbac_seeded_v1',
};

export const RBAC_MAX_AUDIT_LOGS = 100;

/**
 * Hash deterministik sinkron (kompatibel di localhost & IP LAN HTTP tanpa bergantung crypto.subtle)
 */
export function hashPrototypePassword(raw) {
    const str = `KAWAN_LRS_RBAC_V1::${String(raw || '')}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < str.length; i++) {
        const c = str.charCodeAt(i);
        h1 ^= c;
        h1 = Math.imul(h1, 0x01000193);
        h2 ^= c + (i << 1);
        h2 = Math.imul(h2, 0x85ebca6b);
    }
    return `proto_${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * Katalog 15 Permission Key dikelompokkan per modul
 */
export const PERMISSION_MODULES = [
    {
        id: 'dashboard',
        name: 'Dashboard & CSI',
        permissions: [
            { key: 'dashboard.view', label: 'Lihat Dashboard & CSI', description: 'Akses ringkasan eksekutif, gauge CSI, grafik tren, dan KPI utama.' },
        ],
    },
    {
        id: 'survey',
        name: 'Data Survei',
        permissions: [
            { key: 'survey.view', label: 'Lihat Rekap Survei', description: 'Melihat daftar responden, detail jawaban, alasan skor < 4, dan matriks CSI.' },
            { key: 'survey.delete', label: 'Hapus / Edit Data Survei', description: 'Mengubah metadata atau menghapus data survei responden.' },
        ],
    },
    {
        id: 'complaint',
        name: 'Keluhan (/admin#keluhan)',
        permissions: [
            { key: 'complaint.view', label: 'Lihat Daftar Keluhan', description: 'Melihat daftar tiket keluhan (tabel & papan Kanban) serta status SLA.' },
            { key: 'complaint.manage', label: 'Kelola & Tindak Lanjut Keluhan', description: 'Mengubah status tiket, menugaskan PIC, serta mengisi RCA & CAPA.' },
            { key: 'complaint.delete', label: 'Hapus Data Keluhan', description: 'Menghapus tiket keluhan dari penyimpanan.' },
        ],
    },
    {
        id: 'qr',
        name: 'Proyek & QR Code',
        permissions: [
            { key: 'qr.view', label: 'Lihat Proyek & QR Code', description: 'Melihat master proyek, personel pendamping, dan daftar QR tautan.' },
            { key: 'qr.manage', label: 'Kelola Proyek & Buat QR', description: 'Menambah/mengubah proyek, personel, serta membuat/menghapus QR Code.' },
        ],
    },
    {
        id: 'import',
        name: 'Import Excel',
        permissions: [
            { key: 'import.survey', label: 'Import Excel Survei', description: 'Mengunggah & mengimpor file Excel pada Tab Import Survei.' },
            { key: 'import.complaint', label: 'Import Excel Keluhan', description: 'Mengunggah & mengimpor file Excel pada Tab Import Keluhan.' },
            { key: 'import.rollback', label: 'Rollback Batch Import', description: 'Menghapus/membatalkan batch hasil import Excel secara 1-klik.' },
        ],
    },
    {
        id: 'export',
        name: 'Export Laporan',
        permissions: [
            { key: 'export.report', label: 'Export Laporan & Summary', description: 'Mengunduh laporan Excel (.xlsx), PDF (.pdf), dan CSV.' },
        ],
    },
    {
        id: 'rbac',
        name: 'RBAC & Akun',
        permissions: [
            { key: 'user.manage', label: 'Kelola Akun User & Override', description: 'Menambah, mengedit, menonaktifkan user, serta mengatur override izin per akun.' },
            { key: 'role.manage', label: 'Kelola Role, Matriks & Sistem', description: 'Mengubah matriks izin role, menambah/duplikat role, dan pengaturan sistem.' },
            { key: 'audit.view', label: 'Lihat Log Aktivitas RBAC', description: 'Melihat riwayat audit perubahan akses, login, dan aktivitas manajemen.' },
        ],
    },
];

export const ALL_PERMISSION_KEYS = PERMISSION_MODULES.flatMap((m) => m.permissions.map((p) => p.key));

/**
 * Peta alias agar atribut data-permission lama di partial Blade tetap kompatibel 100%
 */
export const PERMISSION_ALIASES = {
    'surveys.view': 'survey.view',
    'surveys.edit': 'import.survey',
    'surveys.edit_metadata': 'survey.delete',
    'surveys.delete': 'survey.delete',
    'complaints.view': 'complaint.view',
    'complaints.manage': 'complaint.manage',
    'complaints.edit': 'import.complaint',
    'complaints.delete': 'complaint.delete',
    'projects.view': 'qr.view',
    'projects.manage': 'qr.manage',
    'qr.create': 'qr.manage',
    'qr.delete': 'qr.manage',
    'qr.revoke': 'qr.manage',
    'reports.export': 'export.report',
    'settings.manage': 'role.manage',
    'settings.demo_reset': 'role.manage',
};

/**
 * Mapping section SPA Admin -> permission yang dibutuhkan (salah satu terpenuhi = boleh buka)
 */
export const SECTION_PERMISSION_MAP = {
    ringkasan: ['dashboard.view'],
    'data-survei': ['survey.view'],
    keluhan: ['complaint.view'],
    'qr-tautan': ['qr.view'],
    'proyek-personel': ['qr.view'],
    'akses-akun': ['user.manage', 'role.manage', 'audit.view'],
    notifikasi: ['role.manage'],
    pengaturan: ['role.manage', 'audit.view'],
};

export function buildDefaultRoles() {
    const now = new Date().toISOString();
    return [
        {
            id: 'role_super_admin',
            name: 'Super Admin',
            description: 'Akses penuh seluruh modul, pengaturan matriks RBAC, akun user, dan sistem.',
            is_super_admin: true,
            is_system: true,
            badge_class: 'bg-blue-50 text-[#003B73] border-blue-200',
            permissions: [...ALL_PERMISSION_KEYS],
            created_at: now,
            updated_at: now,
        },
        {
            id: 'role_qa_qc',
            name: 'Admin QA/QC',
            description: 'Kelola survei, tindak lanjut keluhan, proyek/QR, import Excel (tanpa rollback), dan export laporan.',
            is_super_admin: false,
            is_system: true,
            badge_class: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            permissions: [
                'dashboard.view',
                'survey.view',
                'complaint.view',
                'complaint.manage',
                'qr.view',
                'qr.manage',
                'import.survey',
                'import.complaint',
                'export.report',
            ],
            created_at: now,
            updated_at: now,
        },
        {
            id: 'role_pic_proyek',
            name: 'PIC Proyek',
            description: 'Pantau dashboard, survei, tindak lanjut keluhan, lihat QR, dan export laporan (tanpa import & RBAC).',
            is_super_admin: false,
            is_system: true,
            badge_class: 'bg-amber-50 text-amber-800 border-amber-200',
            permissions: [
                'dashboard.view',
                'survey.view',
                'complaint.view',
                'complaint.manage',
                'qr.view',
                'export.report',
            ],
            created_at: now,
            updated_at: now,
        },
        {
            id: 'role_viewer',
            name: 'Viewer Manajemen',
            description: 'Mode baca & export laporan untuk pemantauan eksekutif tanpa mengubah data.',
            is_super_admin: false,
            is_system: true,
            badge_class: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            permissions: [
                'dashboard.view',
                'survey.view',
                'complaint.view',
                'qr.view',
                'export.report',
            ],
            created_at: now,
            updated_at: now,
        },
    ];
}

export const DEMO_ACCOUNTS_QUICK_FILL = [
    { name: 'Super Admin LRS', email: 'superadmin@lrs.co.id', demoPassword: 'admin123', role_id: 'role_super_admin', roleLabel: 'Super Admin' },
    { name: 'Admin QA/QC LRS', email: 'qa@lrs.co.id', demoPassword: 'qa123', role_id: 'role_qa_qc', roleLabel: 'Admin QA/QC' },
    { name: 'PIC Proyek LRS', email: 'pic@lrs.co.id', demoPassword: 'pic123', role_id: 'role_pic_proyek', roleLabel: 'PIC Proyek' },
    { name: 'Viewer Manajemen', email: 'viewer@lrs.co.id', demoPassword: 'viewer123', role_id: 'role_viewer', roleLabel: 'Viewer Manajemen' },
];

export function buildDefaultUsers() {
    const now = new Date().toISOString();
    return DEMO_ACCOUNTS_QUICK_FILL.map((acc, idx) => ({
        id: `usr_demo_0${idx + 1}`,
        name: acc.name,
        email: acc.email,
        password_hash: hashPrototypePassword(acc.demoPassword),
        role_id: acc.role_id,
        is_active: true,
        overrides: {},
        created_at: now,
        updated_at: now,
    }));
}
