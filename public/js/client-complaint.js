/**
 * PT Len Railway Systems — Pusat Keluhan Klien (/keluhan)
 * Script Interaktif Standalone: Tab Laporan Keluhan, Konfirmasi Tiket, Pelacakan 3-Tahap & Bilingual (ID/EN)
 * Penyimpanan lokal: window.localStorage ('lrs_complaint_data', 'lrs_active_session', 'lrs_client_lang')
 */
(function () {
    'use strict';

    if (!document.getElementById('complaint-page-root')) return;
    if (window.__lrs_complaint_page_initialized) return;
    window.__lrs_complaint_page_initialized = true;

    let currentLang = 'id';
    let currentAttachmentName = null;
    let lastCreatedTicketId = null;
    let activeTrackedTicketId = null;
    let toastTimer = null;
    let activeComplaintRateLimit = null;
    let complaintRateLimitTimer = null;

    function showComplaintRateLimitBanner(rlResult) {
        activeComplaintRateLimit = rlResult;
        const alertBox = document.getElementById('complaint-rate-limit-alert');
        const titleEl = document.getElementById('complaint-rate-limit-title');
        const msgEl = document.getElementById('complaint-rate-limit-msg');
        if (!alertBox || !rlResult) return;

        alertBox.classList.remove('hidden');

        const updateText = () => {
            const isEn = currentLang === 'en';
            const remSec = rlResult.blockedUntilMs
                ? Math.max(0, Math.ceil((rlResult.blockedUntilMs - Date.now()) / 1000))
                : 0;
            if (remSec <= 0) {
                if (complaintRateLimitTimer) {
                    clearInterval(complaintRateLimitTimer);
                    complaintRateLimitTimer = null;
                }
                alertBox.classList.add('hidden');
                activeComplaintRateLimit = null;
                return;
            }
            if (titleEl) {
                titleEl.textContent = isEn ? 'Temporary Submission Limit Reached' : 'Batas Pengiriman Sementara Tercapai';
            }
            if (msgEl) {
                const waitFmt = (window.LRSRateLimiter && typeof window.LRSRateLimiter.formatRemaining === 'function')
                    ? window.LRSRateLimiter.formatRemaining(remSec, isEn ? 'en' : 'id')
                    : `${remSec}s`;
                msgEl.textContent = isEn
                    ? `Too many complaint submissions from IP ${rlResult.ip}. Please wait ${waitFmt} before trying again.`
                    : `Terlalu banyak pengiriman keluhan dari IP ${rlResult.ip}. Silakan tunggu ${waitFmt} sebelum mencoba kembali.`;
            }
        };

        updateText();
        if (complaintRateLimitTimer) clearInterval(complaintRateLimitTimer);
        complaintRateLimitTimer = setInterval(updateText, 1000);
    }

    const I18N = {
        id: {
            pageTitle: 'Portal Keluhan Klien · PT Len Railway Systems',
            headerBadge: 'PORTAL KELUHAN KLIEN',
            headerSubtitle: 'Pelaporan Kendala Layanan, Proyek & Pelacakan Status Tiket',
            backToGateway: '← Kembali',
            backToSurvey: 'Survei Kepuasan',
            heroPill: 'Layanan Tanggap Keluhan',
            heroTitle: 'Pusat Keluhan & Pelacakan Status Keluhan',
            heroSubtitle: 'Laporkan kendala teknis, pelaksanaan proyek, atau layanan pemeliharaan kapan saja. Setiap laporan dipantau progres penyelesaiannya oleh PT Len Railway Systems.',
            tabSubmit: 'Buat Laporan Keluhan',
            // tabTrack: 'Lacak Status Keluhan',

            // Form Tab 1
            sessionPrefill: 'Identitas proyek & pelapor diisi otomatis dari sesi aktif Anda (tetap dapat diubah).',
            sectionIdentity: 'Identitas Pelapor & Proyek',
            lblReporter: 'Nama Pelapor / PIC',
            phReporter: 'Contoh: Ir. Budi Santoso',
            errReporter: 'Nama pelapor wajib diisi.',
            lblProject: 'Nama Proyek / Instansi',
            phProject: 'Contoh: LRT Jakarta Fase 1B atau No. Kontrak',
            errProject: 'Nama proyek atau instansi wajib diisi.',
            lblContact: 'Kontak / Email Pelapor',
            optLabel: '(Opsional)',
            phContact: 'Contoh: budi@instansi.co.id / 0812xxxx',
            lblCategory: 'Kategori Keluhan',
            catPlaceholder: '— Pilih kategori keluhan —',
            catService: 'Layanan',
            catProject: 'Pelaksanaan Proyek',
            catTechnical: 'Teknis & Produk',
            catMaintenance: 'Masa Pemeliharaan',
            catOthers: 'Lainnya',
            errCategory: 'Silakan pilih kategori keluhan.',
            lblUrgency: 'Tingkat Urgensi',
            urgLow: 'Rendah',
            urgMedium: 'Sedang',
            urgHigh: 'Tinggi',
            urgCritical: 'Kritis',
            errUrgency: 'Silakan pilih tingkat urgensi penanganan.',
            lblTitle: 'Judul Singkat Kendala',
            phTitle: 'Contoh: Fluktuasi pembacaan sensor wesel Stasiun X',
            errTitle: 'Judul singkat kendala wajib diisi.',
            lblDescription: 'Uraian Detail Kendala',
            phDescription: 'Jelaskan lokasi, kronologi kejadian, serta dampak terhadap operasional...',
            errDescription: 'Uraian detail kendala wajib diisi.',
            lblAttachment: 'Unggah Bukti Pendukung',
            uploadTitle: 'Klik untuk melampirkan foto / dokumen bukti pendukung',
            uploadHint: 'Format JPG, PNG, PDF, DOCX (Maks. 10 MB — nama file dicatat otomatis)',
            btnRemoveFile: 'Hapus',
            btnSubmit: 'Kirim Laporan Keluhan',

            // Konfirmasi
            confirmTitle: 'Laporan Keluhan Berhasil Diterbitkan!',
            confirmSubtitle: '',
            confirmTicketLbl: '',
            btnCopy: 'Salin',
            btnCopied: 'Tersalin!',
            sumReporter: 'Pelapor',
            sumProject: 'Proyek / Instansi',
            sumCategory: 'Kategori',
            sumUrgencyTime: 'Urgensi & Waktu Lapor',
            smapTitle: 'Sistem Manajemen Anti Penyuapan (SMAP) ISO 37001',
            smapDesc: 'PT Len Railway Systems berkomitmen menerapkan Prinsip 4 NOs (No Bribery, No Kickback, No Gift, No Luxurious Hospitality) dan menjamin seluruh penanganan keluhan berlangsung secara transparan, objektif, serta bebas benturan kepentingan.',
            linkSmap: 'Pelajari Kebijakan SMAP',
            btnTrackCreated: 'Lacak Tiket Ini',
            btnCreateAnother: 'Buat Laporan Lain',
            footerSocialDesc: 'Terhubung dengan kanal resmi kami untuk informasi inovasi dan keandalan sistem perkeretaapian nasional.',
            footerWbsDesc: 'Saluran pengaduan independen untuk melaporkan dugaan pelanggaran integritas, etika bisnis, dan tata kelola secara aman dan rahasia.',
            footerWbsBtn: 'Laporkan Pelanggaran (Report)',

            // Track Tab 2
            trackTitle: 'Lacak Progres Penanganan Keluhan',
            trackSubtitle: 'Masukkan nomor tiket keluhan Anda (contoh: #TKT-1234 atau TKT-1234) untuk melihat status terbaru.',
            phTrackInput: 'Contoh: #TKT-1234',
            btnTrackSearch: 'Lacak',
            recentTicketsLabel: 'Tiket Terbaru Anda',
            noRecentTickets: 'Belum ada riwayat tiket yang dibuat di peramban ini.',
            notFoundTitle: 'Nomor Tiket Tidak Ditemukan',
            notFoundDesc: 'Pastikan penulisan nomor tiket sudah benar (contoh: #TKT-1234) atau periksa kembali daftar tiket terbaru Anda di atas.',

            // Stepper, Timeline & Tracking Detail
            timelineHeading: 'Linimasa Penanganan Tiket',
            liveSyncBadge: 'Sinkron Real-Time',
            stepOpen: 'Baru Masuk (Open)',
            stepProgress: 'Sedang Diproses (In Progress)',
            stepResolved: 'Selesai (Resolved)',
            stepOpenTitle: 'Baru Masuk',
            stepProgressTitle: 'Sedang Diproses',
            stepResolvedTitle: 'Selesai',
            badgeCurrent: 'Saat Ini',
            badgeDone: 'Selesai',
            recordedInSystem: 'Tercatat di sistem',
            stagePendingTime: 'Menunggu',
            stepOpenDesc: 'Laporan diterima sistem dan menunggu peninjauan tim PT Len Railway Systems.',
            stepProgressDescDefault: 'Tim teknis sedang menindaklanjuti kendala di lapangan.',
            stepProgressPicPrefix: 'Ditangani oleh',
            stepResolvedDescDefault: 'Kendala telah selesai ditangani dan tiket ditutup.',
            detailTicketLbl: 'Nomor Tiket',
            detailReporterLbl: 'Pelapor',
            detailProjectLbl: 'Proyek / Instansi',
            detailCategoryLbl: 'Kategori',
            detailUrgencyLbl: 'Urgensi',
            detailDateLbl: 'Tanggal Lapor',
            detailAttachmentLbl: 'Lampiran',
            noAttachment: 'Tidak ada lampiran',
            followupHeader: 'Tindak Lanjut Tim PT Len Railway Systems',
            picLbl: 'PIC Penanganan',
            rootCauseLbl: 'Akar Masalah / Pemeriksaan',
            actionTakenLbl: 'Langkah Perbaikan yang Dilakukan',
            pendingFollowup: 'Tim teknis PT Len Railway Systems sedang meninjau laporan Anda.',

            // Toasts
            toastValidationTitle: 'Formulir Belum Lengkap',
            toastValidationDesc: 'Mohon lengkapi seluruh kolom wajib yang ditandai merah.',
            toastSubmittedTitle: 'Tiket Diterbitkan!',
            toastSubmittedDesc: 'Laporan Anda tersimpan dengan nomor tiket',
            toastCopiedTitle: 'Disalin',
            toastCopiedDesc: 'Nomor tiket berhasil disalin ke clipboard.',
            toastEmptySearchTitle: 'Nomor Tiket Kosong',
            toastEmptySearchDesc: 'Masukkan nomor tiket yang ingin dilacak terlebih dahulu.',
            toastTicketUpdatedTitle: 'Pembaruan Tiket',
            toastTicketUpdatedDesc: 'Status tiket baru saja diperbarui'
        },
        en: {
            pageTitle: 'Client Complaint Center · PT Len Railway Systems',
            headerBadge: 'CLIENT COMPLAINT CENTER',
            headerSubtitle: 'Service & Project Issue Reporting and Ticket Status Tracking',
            backToGateway: '← Back',
            backToSurvey: 'Satisfaction Survey',
            heroPill: 'Responsive Complaint Service · Zero-Login',
            heroTitle: 'Complaint Center & Ticket Tracking',
            heroSubtitle: 'Report technical, project execution, or maintenance issues anytime. Each report receives an official ticket number to monitor resolution progress by PT Len Railway Systems.',
            tabSubmit: 'Submit Complaint',
            tabTrack: 'Track Ticket Status',

            // Form Tab 1
            sessionPrefill: 'Project & reporter details auto-filled from your active session (editable).',
            sectionIdentity: 'Reporter & Project Identity',
            lblReporter: 'Reporter / PIC Name',
            phReporter: 'e.g. Ir. Budi Santoso',
            errReporter: 'Reporter name is required.',
            lblProject: 'Project / Institution Name',
            phProject: 'e.g. LRT Jakarta Phase 1B or Contract No.',
            errProject: 'Project or institution name is required.',
            lblContact: 'Reporter Contact / Email',
            optLabel: '(Optional)',
            phContact: 'e.g. budi@company.co.id / +62812xxxx',
            lblCategory: 'Complaint Category',
            catPlaceholder: '— Select complaint category —',
            catService: 'Services',
            catProject: 'Project Execution',
            catTechnical: 'Technical & Product',
            catMaintenance: 'Maintenance Period',
            catOthers: 'Others',
            errCategory: 'Please select a complaint category.',
            lblUrgency: 'Urgency Level',
            urgLow: 'Low',
            urgMedium: 'Medium',
            urgHigh: 'High',
            urgCritical: 'Critical',
            errUrgency: 'Please select handling urgency level.',
            lblTitle: 'Brief Issue Title',
            phTitle: 'e.g. Point machine sensor reading fluctuation at Station X',
            errTitle: 'Brief issue title is required.',
            lblDescription: 'Detailed Issue Description',
            phDescription: 'Describe the location, chronology, and operational impact...',
            errDescription: 'Detailed issue description is required.',
            lblAttachment: 'Upload Supporting Evidence',
            uploadTitle: 'Click to attach supporting photo or document',
            uploadHint: 'Supports JPG, PNG, PDF, DOCX (Max. 10 MB — file name recorded automatically)',
            btnRemoveFile: 'Remove',
            btnSubmit: 'Submit Complaint Report',

            // Konfirmasi
            confirmTitle: 'Complaint Ticket Successfully Issued!',
            confirmSubtitle: 'Save the ticket number below to monitor investigation progress and corrective actions by PT Len Railway Systems.',
            confirmTicketLbl: 'Official Ticket Number',
            btnCopy: 'Copy',
            btnCopied: 'Copied!',
            sumReporter: 'Reporter',
            sumProject: 'Project / Institution',
            sumCategory: 'Category',
            sumUrgencyTime: 'Urgency & Reported At',
            smapTitle: 'Anti-Bribery Management System (ABMS) ISO 37001',
            smapDesc: 'PT Len Railway Systems is committed to upholding the 4 NOs Principles (No Bribery, No Kickback, No Gift, No Luxurious Hospitality) and ensuring all complaint handling remains transparent, objective, and free from conflict of interest.',
            linkSmap: 'Learn More About SMAP Policy',
            btnTrackCreated: 'Track This Ticket',
            btnCreateAnother: 'Submit Another Report',
            footerSocialDesc: 'Connect with our official channels for updates on national railway system innovation and reliability.',
            footerWbsDesc: 'Independent reporting channel to report suspected violations of integrity, business ethics, and governance securely and confidentially.',
            footerWbsBtn: 'Report a Violation (WBS)',

            // Track Tab 2
            trackTitle: 'Track Ticket Resolution Progress',
            trackSubtitle: 'Enter your complaint ticket number (e.g. #TKT-1234 or TKT-1234) to view the latest status.',
            phTrackInput: 'e.g. #TKT-1234',
            btnTrackSearch: 'Track',
            recentTicketsLabel: 'Your Recent Tickets',
            noRecentTickets: 'No tickets have been created in this browser yet.',
            notFoundTitle: 'Ticket Number Not Found',
            notFoundDesc: 'Please ensure the ticket number is entered correctly (e.g. #TKT-1234) or select from your recent tickets above.',

            // Stepper, Timeline & Tracking Detail
            timelineHeading: 'Ticket Resolution Timeline',
            liveSyncBadge: 'Real-Time Sync',
            stepOpen: 'Received (Open)',
            stepProgress: 'In Progress',
            stepResolved: 'Resolved',
            stepOpenTitle: 'Received',
            stepProgressTitle: 'In Progress',
            stepResolvedTitle: 'Resolved',
            badgeCurrent: 'Current',
            badgeDone: 'Completed',
            recordedInSystem: 'Recorded',
            stagePendingTime: 'Pending',
            stepOpenDesc: 'Report received by the system and awaiting review by PT Len Railway Systems team.',
            stepProgressDescDefault: 'Technical team is following up on the issue in the field.',
            stepProgressPicPrefix: 'Handled by',
            stepResolvedDescDefault: 'Issue has been resolved and the ticket is closed.',
            detailTicketLbl: 'Ticket Number',
            detailReporterLbl: 'Reporter',
            detailProjectLbl: 'Project / Institution',
            detailCategoryLbl: 'Category',
            detailUrgencyLbl: 'Urgency',
            detailDateLbl: 'Reported Date',
            detailAttachmentLbl: 'Attachment',
            noAttachment: 'No attachment',
            followupHeader: 'PT Len Railway Systems Team Follow-Up',
            picLbl: 'Assigned PIC',
            rootCauseLbl: 'Root Cause / Investigation',
            actionTakenLbl: 'Corrective Action Taken',
            pendingFollowup: 'PT Len Railway Systems technical team is reviewing your report.',

            // Toasts
            toastValidationTitle: 'Incomplete Form',
            toastValidationDesc: 'Please complete all required fields highlighted in red.',
            toastSubmittedTitle: 'Ticket Issued!',
            toastSubmittedDesc: 'Your report has been saved with ticket number',
            toastCopiedTitle: 'Copied',
            toastCopiedDesc: 'Ticket number copied to clipboard.',
            toastEmptySearchTitle: 'Empty Ticket Number',
            toastEmptySearchDesc: 'Please enter the ticket number to track.',
            toastTicketUpdatedTitle: 'Ticket Updated',
            toastTicketUpdatedDesc: 'Ticket status has just been updated'
        }
    };

    /**
     * Helper Escape HTML untuk Mencegah XSS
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

    function normalizeTicketKey(val) {
        return String(val || '').trim().toUpperCase().replace(/^#/, '');
    }

    function formatDisplayTicket(ticketId) {
        const clean = normalizeTicketKey(ticketId);
        return clean ? '#' + clean : '-';
    }

    /**
     * Format Tanggal Ringkas Tanpa Potongan Teks
     * ID: "25 Nov 2026, 10:15 WIB" | EN: "25 Nov 2026, 10:15 AM"
     */
    function formatCompactDateTime(dateInput, lang) {
        if (!dateInput) return '';
        const d = new Date(dateInput);
        if (isNaN(d.getTime())) return '';

        const monthsId = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const day = String(d.getDate()).padStart(2, '0');
        const monthName = (lang === 'en' ? monthsEn : monthsId)[d.getMonth()];
        const year = d.getFullYear();
        const mins = String(d.getMinutes()).padStart(2, '0');

        if (lang === 'en') {
            let hours = d.getHours();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12 || 12;
            return `${day} ${monthName} ${year}, ${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
        }

        const hrs = String(d.getHours()).padStart(2, '0');
        return `${day} ${monthName} ${year}, ${hrs}:${mins} WIB`;
    }

    /**
     * Ambil Timestamp Tahap Timeline (Kompatibel Data Lama & Baru)
     */
    function resolveStageTimestamp(ticket, targetStatus) {
        const key = String(targetStatus || '').toLowerCase();
        if (key === 'open' && ticket.created_at) return ticket.created_at;
        if (key === 'in progress' && ticket.in_progress_at) return ticket.in_progress_at;
        if (key === 'resolved' && ticket.resolved_at) return ticket.resolved_at;

        const sources = []
            .concat(Array.isArray(ticket.timeline_notes) ? ticket.timeline_notes : [])
            .concat(Array.isArray(ticket.audit_trail) ? ticket.audit_trail : []);
        const match = sources.find(entry => entry && String(entry.status || '').toLowerCase() === key && entry.timestamp);
        return match ? match.timestamp : null;
    }

    function getCategoryLabel(catVal) {
        const t = I18N[currentLang];
        const map = {
            'Layanan': t.catService,
            'Pelaksanaan Proyek': t.catProject,
            'Teknis & Produk': t.catTechnical,
            'Teknis': t.catTechnical,
            'Masa Pemeliharaan': t.catMaintenance,
            'Lainnya': t.catOthers
        };
        return map[catVal] || catVal || '-';
    }

    function getUrgencyMeta(urgVal) {
        const t = I18N[currentLang];
        const map = {
            'Rendah': { label: t.urgLow, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
            'Sedang': { label: t.urgMedium, cls: 'bg-blue-50 text-[#003B73] border-blue-200' },
            'Tinggi': { label: t.urgHigh, cls: 'bg-amber-50 text-amber-800 border-amber-200' },
            'Kritis': { label: t.urgCritical, cls: 'bg-rose-50 text-rose-700 border-rose-200' }
        };
        return map[urgVal] || { label: urgVal || '-', cls: 'bg-slate-100 text-slate-700 border-slate-200' };
    }

    /**
     * Toast Notifikasi (Dengan Ikon SVG, Tanpa Emoji)
     */
    function showToast(type, title, desc) {
        const toast = document.getElementById('complaint-toast');
        const elIcon = document.getElementById('complaint-toast-icon');
        const elTitle = document.getElementById('complaint-toast-title');
        const elDesc = document.getElementById('complaint-toast-desc');
        if (!toast || !elTitle || !elDesc) return;

        if (elIcon) {
            const svgByType = {
                warn: '<svg class="w-4 h-4 text-amber-300" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z"/></svg>',
                success: '<svg class="w-4 h-4 text-emerald-300" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>',
                info: '<svg class="w-4 h-4 text-sky-300" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>'
            };
            elIcon.innerHTML = svgByType[type] || svgByType.info;
        }
        elTitle.textContent = title;
        elDesc.textContent = desc;
        toast.classList.remove('hidden');

        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.add('hidden');
        }, 4000);
    }

    /**
     * Pengalih Bahasa Bilingual (ID | EN) Instan Tanpa Reload
     */
    window.setLanguage = function (lang, skipServerSync) {
        currentLang = (lang === 'en') ? 'en' : 'id';
        try {
            localStorage.setItem('lrs_client_lang', currentLang);
        } catch (e) {}

        if (!skipServerSync && typeof window.fetch === 'function' && /^https?:$/i.test(window.location.protocol || '')) {
            try {
                const syncUrl = new URL(window.location.href);
                syncUrl.searchParams.set('lang', currentLang);
                window.fetch(syncUrl.toString(), {
                    method: 'GET',
                    credentials: 'same-origin',
                    headers: { 'X-Requested-With': 'XMLHttpRequest' }
                }).catch(() => {});
            } catch (e) {}
        }

        const pill = document.getElementById('lang-switcher-pill');
        const knob = document.getElementById('lang-flag-knob');
        const flagId = document.getElementById('lang-flag-id');
        const flagEn = document.getElementById('lang-flag-en');
        const btnId = document.getElementById('btn-lang-id');
        const btnEn = document.getElementById('btn-lang-en');

        if (pill) {
            pill.dataset.activeLang = currentLang;
        }
        if (knob && flagId && flagEn) {
            if (currentLang === 'en') {
                knob.classList.remove('translate-x-10');
                knob.classList.add('translate-x-0');
                flagId.classList.add('hidden');
                flagEn.classList.remove('hidden');
            } else {
                knob.classList.remove('translate-x-0');
                knob.classList.add('translate-x-10');
                flagEn.classList.add('hidden');
                flagId.classList.remove('hidden');
            }
        }
        if (btnId && btnEn) {
            if (currentLang === 'en') {
                btnId.setAttribute('aria-pressed', 'false');
                btnEn.setAttribute('aria-pressed', 'true');
                btnId.classList.add('opacity-0');
                btnEn.classList.remove('opacity-0');
            } else {
                btnId.setAttribute('aria-pressed', 'true');
                btnEn.setAttribute('aria-pressed', 'false');
                btnId.classList.remove('opacity-0');
                btnEn.classList.add('opacity-0');
            }
        }

        const t = I18N[currentLang];
        document.title = t.pageTitle;

        const setText = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };
        const setHtmlReq = (id, labelText) => {
            const el = document.getElementById(id);
            if (el) el.innerHTML = `${escapeHtml(labelText)} <span class="text-rose-500">*</span>`;
        };
        const setPh = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.placeholder = val;
        };

        // Header & Hero & Tabs
        setText('txt-complaint-header-badge', t.headerBadge);
        setText('txt-complaint-header-subtitle', t.headerSubtitle);
        setText('txt-btn-back-gateway', t.backToGateway);
        setText('txt-link-back-survey', t.backToSurvey);
        const heroPillSpan = document.querySelector('#txt-hero-pill span:last-child');
        if (heroPillSpan) heroPillSpan.textContent = t.heroPill;
        setText('txt-hero-title', t.heroTitle);
        setText('txt-hero-subtitle', t.heroSubtitle);
        setText('txt-tab-submit', t.tabSubmit);
        setText('txt-tab-track', t.tabTrack);

        // Form Tab 1
        setText('txt-session-prefill', t.sessionPrefill);
        setText('txt-section-identity', t.sectionIdentity);
        setHtmlReq('lbl-c-reporter', t.lblReporter);
        setPh('c-reporter', t.phReporter);
        setText('err-c-reporter', t.errReporter);

        setHtmlReq('lbl-c-project', t.lblProject);
        setPh('c-project', t.phProject);
        setText('err-c-project', t.errProject);

        const lblContact = document.getElementById('lbl-c-contact');
        if (lblContact) {
            lblContact.innerHTML = `${escapeHtml(t.lblContact)} <span id="txt-c-contact-opt" class="text-slate-400 font-semibold normal-case">${escapeHtml(t.optLabel)}</span>`;
        }
        setPh('c-contact', t.phContact);

        setHtmlReq('lbl-c-category', t.lblCategory);
        setText('opt-c-cat-placeholder', t.catPlaceholder);
        setText('opt-c-cat-service', t.catService);
        setText('opt-c-cat-project', t.catProject);
        setText('opt-c-cat-technical', t.catTechnical);
        setText('opt-c-cat-maintenance', t.catMaintenance);
        setText('opt-c-cat-others', t.catOthers);
        setText('err-c-category', t.errCategory);

        setHtmlReq('lbl-c-urgency', t.lblUrgency);
        setText('txt-urg-low', t.urgLow);
        setText('txt-urg-medium', t.urgMedium);
        setText('txt-urg-high', t.urgHigh);
        setText('txt-urg-critical', t.urgCritical);
        setText('err-c-urgency', t.errUrgency);

        setHtmlReq('lbl-c-title', t.lblTitle);
        setPh('c-title', t.phTitle);
        setText('err-c-title', t.errTitle);

        setHtmlReq('lbl-c-description', t.lblDescription);
        setPh('c-description', t.phDescription);
        setText('err-c-description', t.errDescription);

        const lblAttach = document.getElementById('lbl-c-attachment');
        if (lblAttach) {
            lblAttach.innerHTML = `${escapeHtml(t.lblAttachment)} <span id="txt-c-attach-opt" class="text-slate-400 font-semibold normal-case">${escapeHtml(t.optLabel)}</span>`;
        }
        setText('txt-c-upload-title', t.uploadTitle);
        setText('txt-c-upload-hint', t.uploadHint);
        setText('btn-remove-c-file', t.btnRemoveFile);
        setText('txt-btn-submit-complaint', t.btnSubmit);

        // Confirmation
        setText('txt-confirm-title', t.confirmTitle);
        setText('txt-confirm-subtitle', t.confirmSubtitle);
        setText('txt-confirm-summary-title', currentLang === 'en' ? 'Complaint Report Summary' : 'Ringkasan Laporan Keluhan');
        setText('txt-confirm-ticket-lbl', t.confirmTicketLbl);
        setText('txt-btn-copy-ticket', t.btnCopy);
        setText('lbl-sum-reporter', t.sumReporter);
        setText('lbl-sum-project', t.sumProject);
        setText('lbl-sum-category', t.sumCategory);
        setText('lbl-sum-urgency', t.sumUrgencyTime);
        setText('txt-smap-title', t.smapTitle);
        setText('txt-smap-desc', t.smapDesc);
        setText('txt-link-smap', t.linkSmap);
        setText('txt-btn-track-created', t.btnTrackCreated);
        setText('txt-btn-create-another', t.btnCreateAnother);

        // Track Tab 2
        setText('txt-track-title', t.trackTitle);
        setText('txt-track-subtitle', t.trackSubtitle);
        setPh('track-ticket-input', t.phTrackInput);
        setText('txt-btn-track-search', t.btnTrackSearch);
        setText('txt-recent-tickets-label', t.recentTicketsLabel);
        setText('txt-track-not-found-title', t.notFoundTitle);
        setText('txt-track-not-found-desc', t.notFoundDesc);

        // SMAP Marquee (kedua segmen loop) & Footer
        document.querySelectorAll('.smap-marquee-title').forEach(el => { el.textContent = t.smapTitle; });
        document.querySelectorAll('.smap-marquee-desc').forEach(el => { el.textContent = t.smapDesc; });
        document.querySelectorAll('.smap-marquee-link-text').forEach(el => { el.textContent = t.linkSmap; });
        setText('footer-social-desc', t.footerSocialDesc);
        setText('footer-wbs-desc', t.footerWbsDesc);
        setText('footer-wbs-btn-text', t.footerWbsBtn);

        renderRecentTickets();
        if (activeTrackedTicketId) {
            renderTrackTicketResult(activeTrackedTicketId);
        }
        if (lastCreatedTicketId) {
            refreshConfirmationSummary(lastCreatedTicketId);
        }
        if (activeComplaintRateLimit && activeComplaintRateLimit.blockedUntilMs > Date.now()) {
            showComplaintRateLimitBanner(activeComplaintRateLimit);
        }
        window.dispatchEvent(new CustomEvent('lrs:lang-changed', { detail: { lang: currentLang } }));
    };

    /**
     * Navigasi 2 Tab Utama
     */
    window.switchComplaintTab = function (tab) {
        const panelSubmit = document.getElementById('panel-submit-complaint');
        const panelTrack = document.getElementById('panel-track-ticket');
        const successBox = document.getElementById('complaint-success-container');
        const btnSubmit = document.getElementById('tab-btn-submit');
        const btnTrack = document.getElementById('tab-btn-track');

        const activeClass = 'w-full min-h-[48px] px-4 py-3 rounded-xl font-extrabold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 bg-[#003B73] text-white shadow-sm cursor-pointer';
        const inactiveClass = 'w-full min-h-[48px] px-4 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer';

        if (successBox) successBox.classList.add('hidden');

        if (tab === 'track') {
            if (panelSubmit) panelSubmit.classList.add('hidden');
            if (panelTrack) panelTrack.classList.remove('hidden');
            if (btnTrack) {
                btnTrack.className = activeClass;
                btnTrack.setAttribute('aria-selected', 'true');
            }
            if (btnSubmit) {
                btnSubmit.className = inactiveClass;
                btnSubmit.setAttribute('aria-selected', 'false');
            }
            renderRecentTickets();
        } else {
            if (panelTrack) panelTrack.classList.add('hidden');
            if (panelSubmit) panelSubmit.classList.remove('hidden');
            if (btnSubmit) {
                btnSubmit.className = activeClass;
                btnSubmit.setAttribute('aria-selected', 'true');
            }
            if (btnTrack) {
                btnTrack.className = inactiveClass;
                btnTrack.setAttribute('aria-selected', 'false');
            }
        }
    };

    /**
     * Auto-fill Identitas dari lrs_active_session jika tersedia
     */
    function prefillFromActiveSession() {
        try {
            const raw = localStorage.getItem('lrs_active_session');
            if (!raw) return;

            const session = JSON.parse(raw);
            if (!session || typeof session !== 'object') return;

            const projVal = session.project_name || session.projectName || session.contract_number || '';
            const repVal = session.client_name || session.respondent_id || '';

            const elProj = document.getElementById('c-project');
            const elRep = document.getElementById('c-reporter');
            const notice = document.getElementById('session-prefill-notice');

            let prefilled = false;
            if (elProj && projVal && !elProj.value) {
                elProj.value = projVal;
                prefilled = true;
            }
            if (elRep && repVal && !elRep.value) {
                elRep.value = repVal;
                prefilled = true;
            }
            if (prefilled && notice) {
                notice.classList.remove('hidden');
            }
        } catch (e) {
            console.error('Gagal membaca sesi aktif:', e);
        }
    }

    /**
     * Dummy File Attachment Handler
     */
    window.handleStandaloneComplaintFile = function (event) {
        const input = event.target;
        if (input.files && input.files[0]) {
            currentAttachmentName = input.files[0].name;
            const nameEl = document.getElementById('c-attached-filename');
            const dropzone = document.getElementById('c-upload-dropzone');
            const preview = document.getElementById('c-file-preview');

            if (nameEl) nameEl.textContent = currentAttachmentName;
            if (dropzone) dropzone.classList.add('hidden');
            if (preview) {
                preview.classList.remove('hidden');
                preview.classList.add('flex');
            }
        }
    };

    window.removeStandaloneComplaintFile = function (event) {
        if (event) event.stopPropagation();
        const input = document.getElementById('c-attachment-input');
        if (input) input.value = '';
        currentAttachmentName = null;

        const dropzone = document.getElementById('c-upload-dropzone');
        const preview = document.getElementById('c-file-preview');
        if (preview) {
            preview.classList.add('hidden');
            preview.classList.remove('flex');
        }
        if (dropzone) dropzone.classList.remove('hidden');
    };

    /**
     * Validasi & Submit Formulir Keluhan
     */
    function setupComplaintForm() {
        const form = document.getElementById('form-client-complaint');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            const elReporter = document.getElementById('c-reporter');
            const elProject = document.getElementById('c-project');
            const elContact = document.getElementById('c-contact');
            const elCategory = document.getElementById('c-category');
            const elUrgency = document.querySelector('input[name="urgency"]:checked');
            const elTitle = document.getElementById('c-title');
            const elDescription = document.getElementById('c-description');

            const reporterName = elReporter?.value.trim() || '';
            const projectName = elProject?.value.trim() || '';
            const contactVal = elContact?.value.trim() || '';
            const categoryVal = elCategory?.value.trim() || '';
            const urgencyVal = elUrgency?.value || '';
            const titleVal = elTitle?.value.trim() || '';
            const descVal = elDescription?.value.trim() || '';

            const toggleErr = (errId, inputEl, hasErr) => {
                const errEl = document.getElementById(errId);
                if (errEl) errEl.classList.toggle('hidden', !hasErr);
                if (inputEl) {
                    inputEl.classList.toggle('border-rose-400', hasErr);
                    inputEl.classList.toggle('bg-rose-50/40', hasErr);
                }
            };

            let valid = true;
            if (!reporterName) { toggleErr('err-c-reporter', elReporter, true); valid = false; } else { toggleErr('err-c-reporter', elReporter, false); }
            if (!projectName) { toggleErr('err-c-project', elProject, true); valid = false; } else { toggleErr('err-c-project', elProject, false); }
            if (!categoryVal) { toggleErr('err-c-category', elCategory, true); valid = false; } else { toggleErr('err-c-category', elCategory, false); }
            if (!urgencyVal) { toggleErr('err-c-urgency', null, true); valid = false; } else { toggleErr('err-c-urgency', null, false); }
            if (!titleVal) { toggleErr('err-c-title', elTitle, true); valid = false; } else { toggleErr('err-c-title', elTitle, false); }
            if (!descVal) { toggleErr('err-c-description', elDescription, true); valid = false; } else { toggleErr('err-c-description', elDescription, false); }

            const t = I18N[currentLang];
            if (!valid) {
                showToast('warn', t.toastValidationTitle, t.toastValidationDesc);
                return;
            }

            if (window.LRSRateLimiter && typeof window.LRSRateLimiter.consume === 'function') {
                const rlRes = window.LRSRateLimiter.consume('complaint_submit', null, { detail: categoryVal });
                if (!rlRes.allowed) {
                    showComplaintRateLimitBanner(rlRes);
                    showToast(
                        'warn',
                        (currentLang === 'en' ? 'Rate Limit Active' : 'Batas Pengiriman IP'),
                        (currentLang === 'en' ? rlRes.messageEn : rlRes.messageId)
                    );
                    return;
                }
            }

            let sessionMeta = {};
            try {
                sessionMeta = JSON.parse(localStorage.getItem('lrs_active_session') || '{}');
            } catch (errSess) {}

            // Format ticket_id: TKT-XXXX (ditampilkan #TKT-XXXX pada UI)
            const ticketId = 'TKT-' + String(Math.floor(1000 + Math.random() * 9000));
            const createdIso = new Date().toISOString();

            const urlParams = new URLSearchParams(window.location.search);
            const activeQrId = sessionMeta.qr_id
                || (window.LrsQrTracker && typeof window.LrsQrTracker.getActiveQrId === 'function' ? window.LrsQrTracker.getActiveQrId() : null)
                || urlParams.get('qr_id')
                || urlParams.get('qr')
                || null;

            const payload = {
                ticket_id: ticketId,
                qr_id: activeQrId,
                short_code: sessionMeta.short_code || urlParams.get('short_code') || null,
                reporter_name: reporterName,
                client_name: reporterName,
                reporter_contact: contactVal || null,
                project_name: projectName,
                project_code: sessionMeta.project_code || sessionMeta.contract_number || null,
                survey_source: sessionMeta.survey_source || 'complaint_portal',
                category: categoryVal,
                urgency: urgencyVal,
                title: titleVal,
                subject: titleVal,
                description: descVal,
                attachment_name: currentAttachmentName || null,
                status: 'Open',
                pic: '',
                pic_name: null,
                root_cause: null,
                action_taken: null,
                rca: '',
                capa: '',
                is_read: false,
                language: currentLang,
                sla_hours: urgencyVal === 'Kritis' ? 12 : (urgencyVal === 'Tinggi' ? 24 : 48),
                created_at: createdIso,
                in_progress_at: null,
                resolved_at: null,
                timeline_notes: [
                    {
                        timestamp: createdIso,
                        status: 'Open',
                        pic_name: null,
                        note: 'Laporan keluhan diterima melalui Pusat Keluhan Klien (/keluhan).'
                    }
                ],
                audit_trail: [
                    {
                        timestamp: createdIso,
                        status: 'Open',
                        note: 'Laporan keluhan diterima melalui Pusat Keluhan Klien (/keluhan).'
                    }
                ]
            };

            try {
                const existing = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
                existing.push(payload);
                localStorage.setItem('lrs_complaint_data', JSON.stringify(existing));

                try {
                    const settings = JSON.parse(localStorage.getItem('lrs_admin_settings') || '{}');
                    const logs = JSON.parse(localStorage.getItem('lrs_notification_logs') || '[]');
                    const nowFormatted = new Date().toISOString().slice(0, 16).replace('T', ' ');
                    const notifSeverity = (urgencyVal === 'Kritis' || urgencyVal === 'Tinggi') ? 'critical' : 'normal';
                    const ticketRef = `#${ticketId}`;
                    const baseTs = Date.now();

                    logs.unshift({
                        id: 'notif-' + baseTs + '-cmp-admin',
                        recipient: 'Administrator & Tim Quality Control LRS',
                        channel: 'Sistem Web & Email',
                        type: `Keluhan Baru (${urgencyVal}): ${titleVal}`,
                        timestamp: nowFormatted,
                        status: 'Terkirim',
                        reference_no: ticketRef,
                        entity_type: 'complaint',
                        target_ref: ticketRef,
                        is_read: false,
                        severity: notifSeverity
                    });

                    if (settings.enable_wa_simulation !== false) {
                        logs.unshift({
                            id: 'notif-' + baseTs + '-cmp-wa',
                            recipient: `Pelapor (${reporterName})`,
                            channel: 'WhatsApp',
                            type: `Tanda Terima Keluhan ${ticketRef}`,
                            timestamp: nowFormatted,
                            status: 'Terkirim',
                            reference_no: ticketRef,
                            entity_type: 'complaint',
                            target_ref: ticketRef,
                            is_read: false,
                            severity: notifSeverity
                        });
                    }

                    localStorage.setItem('lrs_notification_logs', JSON.stringify(logs));
                } catch (errNotif) {
                    console.error('Gagal mencatat log notifikasi keluhan:', errNotif);
                }

                lastCreatedTicketId = ticketId;
                showConfirmationScreen(payload);
                showToast('success', t.toastSubmittedTitle, `${t.toastSubmittedDesc} #${ticketId}`);
            } catch (err) {
                console.error('Gagal menyimpan keluhan ke localStorage:', err);
            }
        });
    }

    function buildComplaintConfirmationDetail(payload) {
        const t = I18N[currentLang];
        const urgMeta = getUrgencyMeta(payload.urgency);
        const timeStr = formatCompactDateTime(payload.created_at, currentLang) || t.recordedInSystem;
        const displayTicketId = formatDisplayTicket(payload.ticket_id);
        const categoryLabel = getCategoryLabel(payload.category);

        const dynamicMessage = currentLang === 'en'
            ? `Your ${categoryLabel} complaint (${urgMeta.label} priority) has been registered under ticket ${displayTicketId}. Please keep this ticket number to monitor investigation progress.`
            : `Laporan keluhan kategori ${categoryLabel} (urgensi ${urgMeta.label}) telah tercatat dengan nomor tiket ${displayTicketId}. Simpan nomor ini untuk memantau progres investigasi dan tindak lanjut tim PT Len Railway Systems.`;

        return {
            type: 'complaint',
            title: t.confirmTitle,
            message: dynamicMessage,
            ticketId: displayTicketId,
            reporterName: payload.reporter_name || payload.client_name || '-',
            projectName: payload.project_name || '-',
            categoryLabel: categoryLabel,
            urgencyLabel: urgMeta.label,
            urgencyTime: `${urgMeta.label} · ${timeStr}`,
            attachmentName: payload.attachment_name || null,
            submittedAt: payload.created_at
        };
    }

    function showConfirmationScreen(payload) {
        const detail = buildComplaintConfirmationDetail(payload);

        // Event-Driven: Kirim CustomEvent 'lrs:complaint-submitted' ke komponen konfirmasi terpadu
        window.dispatchEvent(new CustomEvent('lrs:complaint-submitted', {
            detail: detail
        }));

        refreshConfirmationSummary(payload.ticket_id, payload);
    }

    function refreshConfirmationSummary(ticketId, preloaded) {
        let payload = preloaded;
        if (!payload) {
            const list = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
            payload = list.find(item => normalizeTicketKey(item.ticket_id) === normalizeTicketKey(ticketId));
        }
        if (!payload) return;

        const detail = buildComplaintConfirmationDetail(payload);
        const t = I18N[currentLang];

        const elConfirmSummaryTitle = document.getElementById('txt-confirm-summary-title');
        const elConfirmTitle = document.getElementById('txt-confirm-title');
        const elConfirmSubtitle = document.getElementById('txt-confirm-subtitle');
        const elTicketId = document.getElementById('confirm-ticket-id');
        const elReporter = document.getElementById('sum-reporter');
        const elProject = document.getElementById('sum-project');
        const elCategory = document.getElementById('sum-category');
        const elUrgTime = document.getElementById('sum-urgency-time');

        if (elConfirmSummaryTitle) {
            elConfirmSummaryTitle.textContent = currentLang === 'en' ? 'Complaint Report Summary' : 'Ringkasan Laporan Keluhan';
        }
        if (elConfirmTitle) elConfirmTitle.textContent = detail.title || t.confirmTitle;
        if (elConfirmSubtitle) elConfirmSubtitle.textContent = detail.message || t.confirmSubtitle;
        if (elTicketId) elTicketId.textContent = detail.ticketId;
        if (elReporter) elReporter.textContent = detail.reporterName;
        if (elProject) elProject.textContent = detail.projectName;
        if (elCategory) elCategory.textContent = detail.categoryLabel;
        if (elUrgTime) elUrgTime.textContent = detail.urgencyTime;
    }

    window.copyCreatedTicketId = function () {
        const elTicket = document.getElementById('confirm-ticket-id');
        const text = elTicket ? elTicket.textContent.trim() : '';
        if (!text || text === '-') return;

        const t = I18N[currentLang];
        const btnTxt = document.getElementById('txt-btn-copy-ticket');
        const onSuccess = () => {
            if (btnTxt) {
                btnTxt.textContent = t.btnCopied;
                setTimeout(() => {
                    btnTxt.textContent = I18N[currentLang].btnCopy;
                }, 2000);
            }
            showToast('success', t.toastCopiedTitle, t.toastCopiedDesc);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(onSuccess).catch(() => fallbackCopy(text, onSuccess));
        } else {
            fallbackCopy(text, onSuccess);
        }
    };

    function fallbackCopy(text, cb) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'absolute';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            if (cb) cb();
        } catch (e) {}
        document.body.removeChild(ta);
    }

    window.trackCreatedTicket = function () {
        if (!lastCreatedTicketId) return;
        window.switchComplaintTab('track');
        const input = document.getElementById('track-ticket-input');
        if (input) input.value = formatDisplayTicket(lastCreatedTicketId);
        renderTrackTicketResult(lastCreatedTicketId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.resetToComplaintForm = function () {
        const form = document.getElementById('form-client-complaint');
        if (form) form.reset();
        window.removeStandaloneComplaintFile();
        lastCreatedTicketId = null;
        prefillFromActiveSession();
        window.switchComplaintTab('submit');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    /**
     * Tab 2: Render Daftar Singkat "Tiket Terbaru Anda" (Maks 3 Tiket)
     */
    function renderRecentTickets() {
        const container = document.getElementById('recent-tickets-container');
        if (!container) return;

        const t = I18N[currentLang];
        let list = [];
        try {
            list = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
        } catch (e) {}

        const recent = [...list].reverse().slice(0, 3);
        if (recent.length === 0) {
            container.innerHTML = `<span class="text-xs text-slate-400 italic">${escapeHtml(t.noRecentTickets)}</span>`;
            return;
        }

        container.innerHTML = recent.map(item => {
            const dispId = formatDisplayTicket(item.ticket_id);
            const titleText = item.title || item.subject || item.category || '';
            const safeRawId = escapeHtml(item.ticket_id);
            return `
                <button type="button"
                        data-ticket-id="${safeRawId}"
                        onclick="selectRecentTicket(this.dataset.ticketId)"
                        class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#003B73] border border-slate-200 hover:border-blue-200 text-xs font-bold transition-all cursor-pointer max-w-full">
                    <span class="font-black text-[#003B73]">${escapeHtml(dispId)}</span>
                    <span class="text-slate-400">·</span>
                    <span class="truncate max-w-[180px]">${escapeHtml(titleText)}</span>
                </button>
            `;
        }).join('');
    }

    window.selectRecentTicket = function (ticketId) {
        const input = document.getElementById('track-ticket-input');
        if (input) input.value = formatDisplayTicket(ticketId);
        renderTrackTicketResult(ticketId);
    };

    window.handleTrackSearch = function (event) {
        if (event) event.preventDefault();
        const input = document.getElementById('track-ticket-input');
        const query = input ? input.value.trim() : '';
        const t = I18N[currentLang];

        if (!query) {
            showToast('warn', t.toastEmptySearchTitle, t.toastEmptySearchDesc);
            return;
        }

        renderTrackTicketResult(query);
    };

    /**
     * Render Kartu Hasil Pelacakan dengan Timeline Responsif (Vertical Mobile <-> Horizontal Desktop) & Tindak Lanjut Tim LRS
     */
    function renderTrackTicketResult(rawQuery) {
        const resultContainer = document.getElementById('track-result-container');
        const notFoundBox = document.getElementById('track-not-found');
        if (!resultContainer || !notFoundBox) return false;

        const targetKey = normalizeTicketKey(rawQuery);
        let list = [];
        try {
            list = JSON.parse(localStorage.getItem('lrs_complaint_data') || '[]');
        } catch (e) {}

        const ticket = list.find(item => normalizeTicketKey(item.ticket_id) === targetKey);
        if (!ticket) {
            activeTrackedTicketId = null;
            resultContainer.classList.add('hidden');
            notFoundBox.classList.remove('hidden');
            return false;
        }

        activeTrackedTicketId = ticket.ticket_id;
        notFoundBox.classList.add('hidden');
        resultContainer.classList.remove('hidden');

        const t = I18N[currentLang];
        const statusNorm = String(ticket.status || 'Open').toLowerCase();
        const stepIdx = statusNorm === 'resolved' ? 3 : (statusNorm === 'in progress' ? 2 : 1);

        const picName = String(ticket.pic_name || ticket.pic || '').trim();
        const rootCause = String(ticket.root_cause || ticket.rca || '').trim();
        const actionTaken = String(ticket.action_taken || ticket.capa || '').trim();
        const hasFollowup = Boolean(picName || rootCause || actionTaken);

        const openIso = resolveStageTimestamp(ticket, 'Open');
        const progressIso = resolveStageTimestamp(ticket, 'In Progress');
        const resolvedIso = resolveStageTimestamp(ticket, 'Resolved');

        const stepItems = [
            {
                num: 1,
                title: t.stepOpenTitle,
                iso: openIso,
                desc: t.stepOpenDesc,
                state: stepIdx > 1 ? 'completed' : 'current'
            },
            {
                num: 2,
                title: t.stepProgressTitle,
                iso: progressIso,
                desc: picName ? `${t.stepProgressPicPrefix} ${picName}. ${t.stepProgressDescDefault}` : t.stepProgressDescDefault,
                state: stepIdx > 2 ? 'completed' : (stepIdx === 2 ? 'current' : 'pending')
            },
            {
                num: 3,
                title: t.stepResolvedTitle,
                iso: resolvedIso,
                desc: actionTaken || t.stepResolvedDescDefault,
                state: stepIdx === 3 ? 'completed' : 'pending'
            }
        ];

        const urgMeta = getUrgencyMeta(ticket.urgency);
        const createdFormatted = formatCompactDateTime(ticket.created_at, currentLang) || t.recordedInSystem;

        const setElText = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };

        setElText('track-detail-ticket-lbl', t.detailTicketLbl);
        setElText('track-detail-ticket-id', formatDisplayTicket(ticket.ticket_id));

        const elUrgBadge = document.getElementById('track-detail-urgency-badge');
        if (elUrgBadge) {
            elUrgBadge.className = `px-3 py-1 rounded-full text-xs font-extrabold border ${urgMeta.cls}`;
            elUrgBadge.textContent = `${t.detailUrgencyLbl}: ${urgMeta.label}`;
        }

        setElText('track-timeline-heading', t.timelineHeading);
        setElText('txt-track-live-sync', t.liveSyncBadge);

        const timelineListEl = document.getElementById('ticket-timeline-list');
        if (timelineListEl) {
            timelineListEl.innerHTML = stepItems.map((st, idx) => {
                const isLast = idx === stepItems.length - 1;
                const isDone = st.state === 'completed';
                const isCurrent = st.state === 'current';

                let circleClass = 'bg-white border-2 border-slate-200 text-slate-400';
                let pingHtml = '';
                let iconHtml = `<span>${st.num}</span>`;
                let titleClass = 'text-slate-400 font-bold';
                let timeClass = 'text-slate-400 font-medium';
                let descClass = 'text-slate-400';
                let badgeHtml = '';

                if (isDone) {
                    circleClass = (stepIdx === 3 && st.num === 3)
                        ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                        : 'bg-emerald-600 text-white';
                    iconHtml = '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7" /></svg>';
                    titleClass = 'text-slate-900 font-extrabold';
                    timeClass = 'text-emerald-700 font-semibold';
                    descClass = 'text-slate-600';
                    badgeHtml = `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">${escapeHtml(t.badgeDone)}</span>`;
                } else if (isCurrent) {
                    const isProgressStep = st.num === 2;
                    circleClass = isProgressStep
                        ? 'bg-amber-500 text-white ring-4 ring-amber-100'
                        : 'bg-[#1a336e] text-white ring-4 ring-blue-100';
                    const pingColor = isProgressStep ? 'bg-amber-400/40' : 'bg-[#1a336e]/35';
                    const badgeCls = isProgressStep
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-blue-50 text-[#1a336e] border-blue-200';
                    pingHtml = `<span class="absolute inset-0 rounded-full ${pingColor} animate-ping pointer-events-none" style="animation-duration: 2.2s;" aria-hidden="true"></span>`;
                    titleClass = 'text-slate-900 font-extrabold';
                    timeClass = isProgressStep ? 'text-amber-700 font-semibold' : 'text-[#1a336e] font-semibold';
                    descClass = 'text-slate-700';
                    badgeHtml = `<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${badgeCls}">${escapeHtml(t.badgeCurrent)}</span>`;
                }

                // Garis penghubung antar tahap
                const lineDone = stepIdx > st.num;
                const lineColor = lineDone ? 'bg-emerald-500' : 'bg-slate-200';
                const connectorHtml = !isLast
                    ? `<div class="w-0.5 flex-1 min-h-6 my-1 md:w-auto md:h-0.5 md:flex-1 md:my-0 md:mx-2 rounded-full ${lineColor}" aria-hidden="true"></div>`
                    : '';

                // Format <time>
                const formattedIso = st.iso ? formatCompactDateTime(st.iso, currentLang) : '';
                let timeHtml = '';
                if (formattedIso) {
                    timeHtml = `<time datetime="${escapeHtml(st.iso)}" class="block text-[11px] ${timeClass} mt-0.5 break-words">${escapeHtml(formattedIso)}</time>`;
                } else if (isDone || isCurrent) {
                    timeHtml = `<time class="block text-[11px] ${timeClass} mt-0.5">${escapeHtml(t.recordedInSystem)}</time>`;
                } else {
                    timeHtml = `<time class="block text-[11px] ${timeClass} mt-0.5">${escapeHtml(t.stagePendingTime)}</time>`;
                }

                const contentPad = !isLast ? 'pb-6 md:pb-0 md:pr-5' : '';

                return `
                    <li class="relative flex flex-row md:flex-col md:flex-1 gap-3.5 md:gap-3 min-w-0">
                        <div class="flex flex-col items-center md:flex-row md:w-full shrink-0">
                            <div class="relative w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shrink-0 z-10 ${circleClass}">
                                ${pingHtml}
                                <span class="relative z-10 flex items-center justify-center">${iconHtml}</span>
                            </div>
                            ${connectorHtml}
                        </div>
                        <div class="flex-1 min-w-0 ${contentPad}">
                            <div class="flex flex-wrap items-center gap-1.5">
                                <span class="text-xs sm:text-sm leading-tight ${titleClass}">${escapeHtml(st.title)}</span>
                                ${badgeHtml}
                            </div>
                            ${timeHtml}
                            <p class="text-xs leading-relaxed mt-1 break-words ${descClass}">${escapeHtml(st.desc)}</p>
                        </div>
                    </li>
                `;
            }).join('');
        }

        setElText('track-detail-title', ticket.title || ticket.subject || '-');
        setElText('track-detail-description', ticket.description || '-');

        setElText('track-meta-lbl-reporter', t.detailReporterLbl);
        setElText('track-meta-val-reporter', ticket.reporter_name || ticket.client_name || '-');
        setElText('track-meta-lbl-project', t.detailProjectLbl);
        setElText('track-meta-val-project', ticket.project_name || '-');
        setElText('track-meta-lbl-category', t.detailCategoryLbl);
        setElText('track-meta-val-category', getCategoryLabel(ticket.category));
        setElText('track-meta-lbl-date', t.detailDateLbl);

        const elDateVal = document.getElementById('track-meta-val-date');
        if (elDateVal) {
            elDateVal.textContent = createdFormatted;
            if (ticket.created_at) {
                elDateVal.setAttribute('datetime', ticket.created_at);
            } else {
                elDateVal.removeAttribute('datetime');
            }
        }

        setElText('track-meta-lbl-attachment', `${t.detailAttachmentLbl}:`);
        setElText('track-meta-val-attachment', ticket.attachment_name || t.noAttachment);

        const followupEl = document.getElementById('track-followup-container');
        if (followupEl) {
            followupEl.innerHTML = hasFollowup
                ? `
                    <div class="p-4 sm:p-5 rounded-2xl bg-blue-50/70 border border-blue-200/90 space-y-3">
                        <div class="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#003B73]">
                            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                            </svg>
                            <span>${escapeHtml(t.followupHeader)}</span>
                        </div>
                        ${picName ? `
                            <div>
                                <span class="block text-[11px] font-bold text-slate-500 uppercase">${escapeHtml(t.picLbl)}</span>
                                <p class="text-xs sm:text-sm font-semibold text-slate-800 mt-0.5 break-words">${escapeHtml(picName)}</p>
                            </div>
                        ` : ''}
                        ${rootCause ? `
                            <div>
                                <span class="block text-[11px] font-bold text-slate-500 uppercase">${escapeHtml(t.rootCauseLbl)}</span>
                                <p class="text-xs sm:text-sm text-slate-800 mt-0.5 leading-relaxed break-words">${escapeHtml(rootCause)}</p>
                            </div>
                        ` : ''}
                        ${actionTaken ? `
                            <div>
                                <span class="block text-[11px] font-bold text-slate-500 uppercase">${escapeHtml(t.actionTakenLbl)}</span>
                                <p class="text-xs sm:text-sm text-slate-800 mt-0.5 leading-relaxed break-words">${escapeHtml(actionTaken)}</p>
                            </div>
                        ` : ''}
                    </div>
                `
                : `
                    <div class="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-500 flex items-center gap-2.5">
                        <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span>${escapeHtml(t.pendingFollowup)}</span>
                    </div>
                `;
        }

        return true;
    }

    /**
     * Sinkronisasi Real-Time Antar-Tab (Admin <-> Klien) via storage Event
     */
    window.addEventListener('storage', function (e) {
        if (e.key === 'lrs_complaint_data') {
            renderRecentTickets();
            if (activeTrackedTicketId) {
                const updated = renderTrackTicketResult(activeTrackedTicketId);
                if (updated) {
                    const t = I18N[currentLang];
                    showToast('info', t.toastTicketUpdatedTitle, t.toastTicketUpdatedDesc);
                }
            }
        } else if (e.key === 'lrs_client_lang' && e.newValue) {
            window.setLanguage(e.newValue);
        }
    });

    async function hydrateQrContextOnComplaintPage(params) {
        try {
            const tracker = window.LrsQrTracker;
            const qrLookup = params.get('short_code') || params.get('qr') || params.get('qr_id') || '';
            if (!qrLookup && params.get('mode') !== 'general') return;

            let record = qrLookup && tracker
                ? (tracker.findQrRecord?.(qrLookup) || tracker.findQrRecordByShortCode?.(qrLookup))
                : null;

            if (qrLookup && !record && typeof window.fetch === 'function' && /^https?:$/i.test(window.location.protocol || '')) {
                try {
                    const res = await fetch(new URL(`/api/qr-links/${encodeURIComponent(qrLookup)}`, window.location.origin), {
                        headers: { Accept: 'application/json' },
                        credentials: 'same-origin'
                    });
                    if (res.ok) {
                        const data = await res.json();
                        if (data?.item) {
                            record = data.item;
                            if (data.valid !== false) {
                                tracker?.upsertQrRecord?.(data.item);
                            }
                        }
                    }
                } catch (e) {}
            }

            const resolvedQrId = record?.qr_id || (params.get('mode') === 'general' ? 'QR-GENERAL' : qrLookup);
            if (resolvedQrId && tracker?.hydrateProjectSession) {
                tracker.hydrateProjectSession(resolvedQrId, {
                    ...(record || {}),
                    qr_id: resolvedQrId,
                    project_name: params.get('prj') || params.get('proyek') || record?.project_name || record?.project || '',
                    contract_number: params.get('ctr') || record?.contract_number || record?.project_code || '',
                    client_institution: params.get('cln') || record?.client_institution || record?.client_name || '',
                    respondent_name: params.get('name') || record?.respondent_name || record?.client_name || ''
                });
                prefillFromActiveSession();
            }
        } catch (e) {}
    }

    document.addEventListener('DOMContentLoaded', function () {
        let savedLang = 'id';
        try {
            savedLang = localStorage.getItem('lrs_client_lang') || 'id';
        } catch (e) {}
        const params = new URLSearchParams(window.location.search);
        const urlLang = params.get('lang');
        const serverLocale = document.documentElement?.dataset?.serverLocale;
        const resolvedLang = (urlLang === 'en' || urlLang === 'id')
            ? urlLang
            : ((serverLocale === 'en' || serverLocale === 'id') ? serverLocale : savedLang);

        prefillFromActiveSession();
        hydrateQrContextOnComplaintPage(params);
        setupComplaintForm();
        window.setLanguage(resolvedLang, true);

        const tabParam = params.get('tab');
        const ticketParam = params.get('tiket');
        if (tabParam === 'track' || ticketParam) {
            window.switchComplaintTab('track');
            if (ticketParam) {
                const input = document.getElementById('track-ticket-input');
                if (input) input.value = formatDisplayTicket(ticketParam);
                renderTrackTicketResult(ticketParam);
            }
        }
    });
})();
