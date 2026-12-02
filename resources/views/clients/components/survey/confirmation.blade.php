{{-- =========================================================================
     KOMPONEN BLADE: MODULAR CONFIRMATION SCREEN ("TERIMA KASIH" / "TIKET TERBIT")
     PT Len Railway Systems — Mendukung Mode Survei ('survey') & Keluhan ('complaint')
     Event-Driven: Mendengarkan custom event 'lrs:survey-submitted' & 'lrs:complaint-submitted'
     ========================================================================= --}}
@props([
    'mode' => 'survey',
])

@php
    $isComplaint = ($mode === 'complaint');
    $containerId = $isComplaint ? 'complaint-success-container' : 'survey-success-container';
    $titleId = $isComplaint ? 'txt-confirm-title' : 'txt-success-title';
    $subtitleId = $isComplaint ? 'txt-confirm-subtitle' : 'txt-success-msg';
    $containerSpacing = $isComplaint
        ? 'hidden min-h-[calc(100dvh-6rem)] flex flex-col justify-center py-2 sm:py-4'
        : 'hidden min-h-[calc(100dvh-5.5rem)] flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-6 sm:py-8';
@endphp

<div id="{{ $containerId }}"
     data-mode="{{ $mode }}"
     class="{{ $containerSpacing }}"
     aria-live="polite">
    <div class="my-auto w-full max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.06)] overflow-hidden transition-all duration-300 relative">

        {{-- Confetti Canvas Overlay (Khusus Skor 5 pada Mode Survei) --}}
        <canvas id="confirmation-confetti-canvas" class="absolute inset-0 pointer-events-none z-30 w-full h-full hidden" aria-hidden="true"></canvas>

        {{-- Garis aksen LRS di tepi paling atas kartu --}}
        <div class="h-1.5 w-full bg-gradient-to-r from-[#1a336e] via-[#2563eb] to-[#dc2626]" aria-hidden="true"></div>

        <div class="p-5 sm:p-7 lg:p-9 text-center space-y-5 sm:space-y-6 relative z-10">

            {{-- Icon Sukses Checkmark Lembut & Interaktif --}}
            <div id="hero-icon-container"
                 onclick="replayCheckmarkAnimation()"
                 onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();replayCheckmarkAnimation();}"
                 role="button"
                 tabindex="0"
                 class="checkmark-pop group/check relative w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-emerald-50 ring-8 ring-emerald-50/80 hover:ring-12 hover:ring-emerald-100 text-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/10 cursor-pointer select-none transition-all duration-300 hover:scale-108 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400"
                 title="Klik untuk memutar ulang animasi centang"
                 aria-label="{{ $isComplaint ? 'Laporan Keluhan Berhasil Diterbitkan - Klik untuk memutar ulang animasi' : 'Status Survei Berhasil Terkirim - Klik untuk memutar ulang animasi' }}">

                {{-- Gelombang Ambien Halus (Pulsing Halo) --}}
                <span class="absolute inset-0 rounded-full bg-emerald-400/25 animate-ping opacity-60 pointer-events-none" style="animation-duration: 2.8s;"></span>

                {{-- SVG Checkmark Dinamis dengan Efek Stroke Draw --}}
                <svg id="hero-icon-svg"
                     class="w-8 h-8 sm:w-10 sm:h-10 transition-transform duration-300 group-hover/check:scale-110 group-hover/check:rotate-6"
                     fill="none"
                     stroke="currentColor"
                     stroke-width="2.75"
                     stroke-linecap="round"
                     stroke-linejoin="round"
                     viewBox="0 0 24 24"
                     aria-hidden="true">
                    <path id="hero-checkmark-path"
                          class="checkmark-stroke"
                          d="M4.5 12.75l6 6 9-13.5" />
                </svg>
            </div>

            {{-- Pesan Konfirmasi Dinamis Sesuai Konteks (Survei vs Keluhan) --}}
            <div class="space-y-2.5">
                @if (!$isComplaint)
                    <div class="flex flex-wrap items-center justify-center gap-2">
                        <span id="txt-success-badge-wrap" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.6" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                            <span id="txt-success-badge">Survei Berhasil Terkirim</span>
                        </span>
                        <span id="hero-score-badge" class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200/90 shadow-2xs">
                            <span id="hero-score-stars" class="inline-flex items-center gap-0.5 text-amber-500" aria-hidden="true"></span>
                            <span id="hero-score-text">Skor Kepuasan: 5.0 / 5.0 · Luar Biasa!</span>
                        </span>
                    </div>
                @endif

                <h2 id="{{ $titleId }}" class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {{ $isComplaint ? 'Laporan Keluhan Berhasil Diterbitkan!' : 'Terima Kasih!' }}
                </h2>
                @if ($isComplaint)
                    <p id="{{ $subtitleId }}" class="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed pt-1">
                        Simpan nomor tiket di bawah ini untuk memantau perkembangan investigasi dan langkah perbaikan oleh tim PT Len Railway Systems.
                    </p>
                @else
                    <p id="{{ $subtitleId }}" class="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed pt-1">
                        Penilaian Anda untuk kategori <strong id="success-category-name" class="text-slate-800 font-bold">Layanan &amp; Dukungan</strong> telah berhasil disimpan dalam sistem kami.
                    </p>
                @endif
            </div>

            {{-- Tanda Terima Digital Dinamis --}}
            <div>
                <x-survey.confirmation-receipt :mode="$mode" />
            </div>

            {{-- Tombol Aksi Mode Keluhan vs Mode Survei --}}
            @if ($isComplaint)
                <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2 border-t border-slate-100 no-print">
                    <button type="button"
                            id="btn-track-created-ticket"
                            onclick="trackCreatedTicket()"
                            class="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-extrabold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <span id="txt-btn-track-created">Lacak Tiket Ini</span>
                    </button>
                    <button type="button"
                            id="btn-create-another-complaint"
                            onclick="resetToComplaintForm()"
                            class="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                        <span id="txt-btn-create-another">Buat Laporan Lain</span>
                    </button>
                </div>
            @else
                <div class="flex flex-wrap items-center justify-center gap-2.5 pt-2 border-t border-slate-100 no-print">
                    <button type="button"
                            id="btn-save-pdf-receipt"
                            onclick="window.print()"
                            class="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer">
                        <svg class="w-4 h-4 shrink-0 text-[#003B73]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        <span id="txt-btn-save-pdf">Simpan PDF</span>
                    </button>
                    <button type="button"
                            id="btn-download-json-receipt"
                            onclick="downloadSurveyReceiptJSON()"
                            class="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer">
                        <svg class="w-4 h-4 shrink-0 text-[#003B73]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        <span id="txt-btn-download-json">Unduh JSON</span>
                    </button>
                    <button type="button"
                            id="btn-fill-other-category"
                            onclick="actionFillOtherCategory()"
                            data-category-unlock-action="true"
                            class="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#003B73] border border-blue-200 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                        <span id="txt-btn-fill-other">Isi Kategori Lain</span>
                    </button>
                    <button type="button"
                            id="btn-back-home-survey"
                            onclick="actionBackToHome()"
                            class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-extrabold text-xs sm:text-sm shadow-sm inline-flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                        </svg>
                        <span id="txt-btn-back-home">Kembali ke Beranda</span>
                    </button>
                </div>
            @endif
        </div>

        {{-- Modern CSS Marquee Ticker (Pure CSS) --}}
        <x-survey.confirmation-marque />
    </div>
</div>

{{-- Controller Khusus Konfirmasi Dinamis (Event-Driven, Bilingual & Confetti) --}}
<script>
(function() {
    const CONFIRM_I18N = {
        id: {
            successBadge: 'Survei Berhasil Terkirim',
            surveyTitle: 'Terima Kasih!',
            surveyTitleAwesome: 'Terima Kasih Banyak!',
            surveyTitleNeedsCare: 'Terima Kasih atas Masukan Anda',
            complaintTitle: 'Laporan Keluhan Berhasil Diterbitkan!',
            surveyMsgPrefix: 'Penilaian Anda untuk kategori ',
            surveyMsgSuffix: ' telah berhasil disimpan dalam sistem kami.',
            complaintSubtitlePrefix: 'Simpan nomor tiket ',
            complaintSubtitleSuffix: 'di bawah ini untuk memantau perkembangan investigasi dan langkah perbaikan oleh tim PT Len Railway Systems.',
            summaryTitle: 'Ringkasan Data Survei',
            refLabel: 'Nomor Referensi:',
            lblRespId: 'ID RESPONDEN',
            lblProjName: 'PROYEK',
            lblCatSummary: 'KATEGORI',
            lblAttachName: 'FILE LAMPIRAN',
            noAttachment: 'Tidak ada lampiran',
            copy: 'Salin',
            copied: 'Tersalin!',
            btnSavePdf: 'Simpan PDF',
            btnDownloadJson: 'Unduh JSON',
            btnFillOther: 'Isi Kategori Lain',
            btnBackHome: 'Kembali ke Beranda',
            btnTrackCreated: 'Lacak Tiket Ini',
            btnCreateAnother: 'Buat Laporan Lain',
            indicatorUnit: 'Indikator',
            scorePrefix: 'Skor Kepuasan:',
            tierAwesome: 'Luar Biasa!',
            tierGood: 'Sangat Baik',
            tierNeutral: 'Cukup / Netral',
            tierReview: 'Perlu Evaluasi',
            categories: {
                A: 'Layanan & Dukungan',
                B: 'Pelaksanaan Proyek',
                C: 'Masa Pemeliharaan'
            }
        },
        en: {
            successBadge: 'Survey Successfully Submitted',
            surveyTitle: 'Thank You!',
            surveyTitleAwesome: 'Thank You Very Much!',
            surveyTitleNeedsCare: 'Thank You for Your Feedback',
            complaintTitle: 'Complaint Report Successfully Issued!',
            surveyMsgPrefix: 'Your evaluation for ',
            surveyMsgSuffix: ' has been successfully recorded in our system.',
            complaintSubtitlePrefix: 'Please save ticket number ',
            complaintSubtitleSuffix: 'below to monitor investigation progress and corrective actions by the PT Len Railway Systems team.',
            summaryTitle: 'Survey Summary',
            refLabel: 'Reference Number:',
            lblRespId: 'RESPONDENT ID',
            lblProjName: 'PROJECT',
            lblCatSummary: 'CATEGORY',
            lblAttachName: 'ATTACHED FILE',
            noAttachment: 'No attachment',
            copy: 'Copy',
            copied: 'Copied!',
            btnSavePdf: 'Save PDF',
            btnDownloadJson: 'Download JSON',
            btnFillOther: 'Fill Another Category',
            btnBackHome: 'Back to Home',
            btnTrackCreated: 'Track This Ticket',
            btnCreateAnother: 'Submit Another Report',
            indicatorUnit: 'Indicators',
            scorePrefix: 'Satisfaction Score:',
            tierAwesome: 'Outstanding!',
            tierGood: 'Very Good',
            tierNeutral: 'Fair / Neutral',
            tierReview: 'Needs Evaluation',
            categories: {
                A: 'Services & Support',
                B: 'Project Execution',
                C: 'Maintenance Period'
            }
        }
    };

    let lastSurveyDetail = null;
    let lastComplaintDetail = null;

    function buildStarSvgs(count) {
        const starPath = 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.447a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.539 1.118l-3.367-2.447a1 1 0 00-1.175 0l-3.367 2.447c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.98 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z';
        let html = '';
        for (let i = 0; i < count; i++) {
            html += `<svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d="${starPath}"/></svg>`;
        }
        return html;
    }

    /**
     * Engine Confetti Ringan Vanilla JS (Tanpa Dependensi Eksternal)
     * Menggunakan palet korporat PT Len Railway Systems
     */
    function launchConfettiScore5() {
        const canvas = document.getElementById('confirmation-confetti-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.classList.remove('hidden');
        canvas.width = canvas.parentElement.offsetWidth || 800;
        canvas.height = canvas.parentElement.offsetHeight || 600;

        const colors = ['#1a336e', '#2563eb', '#38bdf8', '#dc2626', '#f59e0b', '#10b981'];
        const particles = [];
        const particleCount = 65;

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: canvas.width / 2 + (Math.random() - 0.5) * 120,
                y: 60 + Math.random() * 40,
                size: Math.random() * 7 + 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() * -6) - 2,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 8,
                gravity: 0.18,
                opacity: 1
            });
        }

        let animationId;
        const startTime = Date.now();
        const duration = 2800;

        function animate() {
            const elapsed = Date.now() - startTime;
            if (elapsed > duration) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                canvas.classList.add('hidden');
                cancelAnimationFrame(animationId);
                return;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p) => {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += p.gravity;
                p.rotation += p.rotationSpeed;
                p.opacity = Math.max(0, 1 - (elapsed / duration));

                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.translate(p.x, p.y);
                ctx.rotate((p.rotation * Math.PI) / 180);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
                ctx.restore();
            });

            animationId = requestAnimationFrame(animate);
        }

        animate();
    }

    /**
     * Perbarui Tampilan Hero Dinamis Berdasarkan Skor (Mode Survei)
     */
    function updateHeroByScore(score, triggerEffects) {
        const badge = document.getElementById('hero-score-badge');
        const stars = document.getElementById('hero-score-stars');
        const text = document.getElementById('hero-score-text');
        const iconContainer = document.getElementById('hero-icon-container');
        const t = CONFIRM_I18N[getActiveLang()];

        const numScore = parseFloat(score) || 5;

        if (numScore >= 4.5) {
            if (badge) {
                badge.className = 'inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200/90 shadow-2xs';
            }
            if (stars) stars.innerHTML = buildStarSvgs(5);
            if (text) text.textContent = `${t.scorePrefix} ${numScore.toFixed(1)} / 5.0 · ${t.tierAwesome}`;
            if (iconContainer) {
                iconContainer.className = 'checkmark-pop group/check relative w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-emerald-50 ring-8 ring-emerald-50/80 hover:ring-12 hover:ring-emerald-100 text-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/10 cursor-pointer select-none transition-all duration-300 hover:scale-108 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400';
            }
            if (triggerEffects) {
                setTimeout(launchConfettiScore5, 300);
            }
        } else if (numScore >= 3.5) {
            if (badge) {
                badge.className = 'inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-blue-800 border border-blue-200/90 shadow-2xs';
            }
            if (stars) stars.innerHTML = buildStarSvgs(4);
            if (text) text.textContent = `${t.scorePrefix} ${numScore.toFixed(1)} / 5.0 · ${t.tierGood}`;
            if (iconContainer) {
                iconContainer.className = 'checkmark-pop group/check relative w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-blue-50 ring-8 ring-blue-50/80 hover:ring-12 hover:ring-blue-100 text-blue-600 flex items-center justify-center shadow-md shadow-blue-500/10 cursor-pointer select-none transition-all duration-300 hover:scale-108 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-400';
            }
        } else if (numScore >= 2.5) {
            if (badge) {
                badge.className = 'inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-sky-50 text-sky-800 border border-sky-200/90 shadow-2xs';
            }
            if (stars) stars.innerHTML = buildStarSvgs(3);
            if (text) text.textContent = `${t.scorePrefix} ${numScore.toFixed(1)} / 5.0 · ${t.tierNeutral}`;
            if (iconContainer) {
                iconContainer.className = 'checkmark-pop group/check relative w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-sky-50 ring-8 ring-sky-50/80 hover:ring-12 hover:ring-sky-100 text-sky-600 flex items-center justify-center shadow-md shadow-sky-500/10 cursor-pointer select-none transition-all duration-300 hover:scale-108 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400';
            }
        } else {
            if (badge) {
                badge.className = 'inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-amber-50 text-amber-800 border border-amber-200/90 shadow-2xs';
            }
            if (stars) stars.innerHTML = buildStarSvgs(2);
            if (text) text.textContent = `${t.scorePrefix} ${numScore.toFixed(1)} / 5.0 · ${t.tierReview}`;
            if (iconContainer) {
                iconContainer.className = 'checkmark-pop group/check relative w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-amber-50 ring-8 ring-amber-50/80 hover:ring-12 hover:ring-amber-100 text-amber-600 flex items-center justify-center shadow-md shadow-amber-500/10 cursor-pointer select-none transition-all duration-300 hover:scale-108 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400';
            }
        }
    }

    function getActiveLang() {
        const pill = document.getElementById('lang-switcher-pill');
        if (pill && pill.dataset.activeLang) {
            return pill.dataset.activeLang === 'en' ? 'en' : 'id';
        }
        try {
            return localStorage.getItem('lrs_client_lang') === 'en' ? 'en' : 'id';
        } catch (e) {
            return 'id';
        }
    }

    function formatSubmittedClock(submittedAt, isEn) {
        const dateObj = submittedAt ? new Date(submittedAt) : new Date();
        return dateObj.toLocaleTimeString((isEn ? 'en-US' : 'id-ID'), {
            hour: '2-digit',
            minute: '2-digit'
        }) + (isEn ? ' (Local)' : ' WIB');
    }

    function resolveSurveyCategoryLabel(detail, lang) {
        const t = CONFIRM_I18N[lang];
        const catId = String(detail?.categoryId || '').trim().toUpperCase();
        if (catId && t.categories[catId]) {
            return `${catId}. ${t.categories[catId]}`;
        }
        return detail?.serviceCategory || `A. ${t.categories.A}`;
    }

    /**
     * Terapkan Judul & Pesan Dinamis pada Layar Konfirmasi
     */
    function applyDynamicMessage(mode, detail) {
        const isComplaintMode = (mode === 'complaint');
        const lang = getActiveLang();
        const t = CONFIRM_I18N[lang];
        const titleEl = document.getElementById(isComplaintMode ? 'txt-confirm-title' : 'txt-success-title');
        const msgEl = document.getElementById(isComplaintMode ? 'txt-confirm-subtitle' : 'txt-success-msg');

        if (titleEl) {
            if (isComplaintMode) {
                titleEl.textContent = t.complaintTitle;
            } else {
                const numScore = parseFloat(detail?.score) || 5;
                if (numScore >= 4.5) titleEl.textContent = t.surveyTitleAwesome;
                else if (numScore < 2.5) titleEl.textContent = t.surveyTitleNeedsCare;
                else titleEl.textContent = t.surveyTitle;
            }
        }

        if (msgEl) {
            if (isComplaintMode) {
                if (detail?.message) {
                    msgEl.textContent = detail.message;
                } else {
                    const ticketLabel = detail?.ticketId || '';
                    msgEl.textContent = `${t.complaintSubtitlePrefix}${ticketLabel ? ticketLabel + ' ' : ''}${t.complaintSubtitleSuffix}`;
                }
            } else {
                const catText = resolveSurveyCategoryLabel(detail, lang);
                msgEl.textContent = '';
                msgEl.appendChild(document.createTextNode(t.surveyMsgPrefix));
                const strong = document.createElement('strong');
                strong.id = 'success-category-name';
                strong.className = 'text-slate-800 font-bold';
                strong.textContent = catText;
                msgEl.appendChild(strong);
                msgEl.appendChild(document.createTextNode(t.surveyMsgSuffix));
            }
        }
    }

    function applyConfirmationStaticTexts() {
        const lang = getActiveLang();
        const t = CONFIRM_I18N[lang];
        const isEn = (lang === 'en');

        const setTxt = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };

        setTxt('txt-success-badge', t.successBadge);
        setTxt('txt-btn-save-pdf', t.btnSavePdf);
        setTxt('txt-btn-download-json', t.btnDownloadJson);
        setTxt('txt-btn-fill-other', t.btnFillOther);
        setTxt('txt-btn-back-home', t.btnBackHome);
        setTxt('txt-btn-track-created', t.btnTrackCreated);
        setTxt('txt-btn-create-another', t.btnCreateAnother);
        setTxt('txt-summary-title', t.summaryTitle);
        setTxt('txt-ref-label', t.refLabel);
        setTxt('lbl-resp-id', t.lblRespId);
        setTxt('lbl-proj-name', t.lblProjName);
        setTxt('lbl-cat-summary', t.lblCatSummary);
        setTxt('lbl-attach-name', t.lblAttachName);

        if (lastSurveyDetail) {
            applyDynamicMessage('survey', lastSurveyDetail);
            updateHeroByScore(lastSurveyDetail.score || 5, false);

            const catText = resolveSurveyCategoryLabel(lastSurveyDetail, lang);
            const indCount = Number(lastSurveyDetail.indicatorCount || 0);
            const elCatSummary = document.getElementById('success-category-summary');
            if (elCatSummary) {
                elCatSummary.textContent = indCount > 0 ? `${catText} (${indCount} ${t.indicatorUnit})` : catText;
            }
            const elAttach = document.getElementById('success-attachment-name');
            if (elAttach) {
                elAttach.textContent = lastSurveyDetail.attachmentName || t.noAttachment;
            }
            const elTime = document.getElementById('success-submitted-time');
            if (elTime) {
                elTime.textContent = formatSubmittedClock(lastSurveyDetail.submittedAt, isEn);
            }
            const txtCopy = document.getElementById('txt-copy-ref');
            if (txtCopy && !txtCopy.classList.contains('text-emerald-600')) {
                txtCopy.textContent = t.copy;
            }
        } else {
            setTxt('txt-copy-ref', t.copy);
        }

        if (lastComplaintDetail) {
            const elTimeC = document.getElementById('confirm-submitted-time');
            if (elTimeC) {
                elTimeC.textContent = formatSubmittedClock(lastComplaintDetail.submittedAt, isEn);
            }
        }
    }

    /**
     * Interaktivitas: Putar Ulang Animasi Centang saat Diklik atau Saat Form Disubmit
     */
    window.replayCheckmarkAnimation = function() {
        const path = document.getElementById('hero-checkmark-path');
        const container = document.getElementById('hero-icon-container');

        if (path) {
            path.style.animation = 'none';
            void path.offsetWidth;
            path.style.animation = 'lrsCheckmarkDraw 0.65s cubic-bezier(0.65, 0, 0.45, 1) forwards';
        }

        if (container) {
            container.classList.remove('checkmark-pop');
            void container.offsetWidth;
            container.classList.add('checkmark-pop');
        }
    };

    /**
     * Handler Event Mode Survei: 'lrs:survey-submitted'
     */
    window.addEventListener('lrs:survey-submitted', function(event) {
        const detail = event.detail || {};
        lastSurveyDetail = detail;

        const step1 = document.getElementById('survey-step-1-category');
        const step2 = document.getElementById('survey-step-2-form');
        const successContainer = document.getElementById('survey-success-container');
        const lang = getActiveLang();
        const isEn = (lang === 'en');
        const t = CONFIRM_I18N[lang];

        if (step1) step1.classList.add('hidden');
        if (step2) step2.classList.add('hidden');
        if (successContainer) successContainer.classList.remove('hidden');

        applyDynamicMessage('survey', detail);
        applyConfirmationStaticTexts();

        const elRefNo = document.getElementById('success-reference-no');
        const elRespId = document.getElementById('success-respondent-id');
        const elProjName = document.getElementById('success-project-name');
        const elCatSummary = document.getElementById('success-category-summary');
        const elAttach = document.getElementById('success-attachment-name');
        const elTime = document.getElementById('success-submitted-time');
        const txtCopy = document.getElementById('txt-copy-ref');

        const catText = resolveSurveyCategoryLabel(detail, lang);
        const indCount = Number(detail.indicatorCount || 0);

        if (elRefNo) elRefNo.textContent = detail.referenceNumber || '-';
        if (elRespId) elRespId.textContent = detail.respondentName || 'PIC';
        if (elProjName) elProjName.textContent = detail.organization || '-';
        if (elCatSummary) elCatSummary.textContent = indCount > 0 ? `${catText} (${indCount} ${t.indicatorUnit})` : catText;
        if (elAttach) elAttach.textContent = detail.attachmentName || t.noAttachment;
        if (elTime) elTime.textContent = formatSubmittedClock(detail.submittedAt, isEn);

        if (txtCopy) {
            txtCopy.textContent = t.copy;
            txtCopy.classList.remove('text-emerald-600');
        }

        window.replayCheckmarkAnimation();
        updateHeroByScore(detail.score || 5, true);

        if (window.lrsPlayConfirmationChime) {
            window.lrsPlayConfirmationChime(false);
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    /**
     * Handler Event Mode Keluhan: 'lrs:complaint-submitted'
     */
    window.addEventListener('lrs:complaint-submitted', function(event) {
        const detail = event.detail || {};
        lastComplaintDetail = detail;

        const panelSubmit = document.getElementById('panel-submit-complaint');
        const panelTrack = document.getElementById('panel-track-ticket');
        const successContainer = document.getElementById('complaint-success-container');
        const lang = getActiveLang();
        const isEn = (lang === 'en');
        const t = CONFIRM_I18N[lang];

        if (panelSubmit) panelSubmit.classList.add('hidden');
        if (panelTrack) panelTrack.classList.add('hidden');
        if (successContainer) successContainer.classList.remove('hidden');

        applyDynamicMessage('complaint', detail);
        applyConfirmationStaticTexts();

        const elTicketId = document.getElementById('confirm-ticket-id');
        const elReporter = document.getElementById('sum-reporter');
        const elProject = document.getElementById('sum-project');
        const elCategory = document.getElementById('sum-category');
        const elUrgTime = document.getElementById('sum-urgency-time');
        const elTime = document.getElementById('confirm-submitted-time');
        const txtCopy = document.getElementById('txt-btn-copy-ticket');

        if (elTicketId) elTicketId.textContent = detail.ticketId || '#TKT-0000';
        if (elReporter) elReporter.textContent = detail.reporterName || '-';
        if (elProject) elProject.textContent = detail.projectName || '-';
        if (elCategory) elCategory.textContent = detail.categoryLabel || '-';
        if (elUrgTime) elUrgTime.textContent = detail.urgencyTime || '-';
        if (elTime) elTime.textContent = formatSubmittedClock(detail.submittedAt, isEn);

        if (txtCopy) {
            txtCopy.textContent = t.copy;
            txtCopy.classList.remove('text-emerald-600');
        }

        window.replayCheckmarkAnimation();

        if (window.lrsPlayConfirmationChime) {
            window.lrsPlayConfirmationChime(false);
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Sinkronisasi instan saat toggle bahasa diklik tanpa reload
    window.addEventListener('lrs:lang-changed', applyConfirmationStaticTexts);
    document.addEventListener('DOMContentLoaded', applyConfirmationStaticTexts);
})();
</script>

<style>
/* Animasi Stroke Draw & Spring Pop Orisinal untuk Icon Centang (Clean & Modern) */
@keyframes lrsCheckmarkDraw {
    0% {
        stroke-dashoffset: 32;
        opacity: 0.2;
    }
    40% {
        opacity: 1;
    }
    100% {
        stroke-dashoffset: 0;
        opacity: 1;
    }
}

@keyframes lrsCheckmarkPop {
    0% {
        transform: scale(0.4);
        opacity: 0;
    }
    60% {
        transform: scale(1.14);
        opacity: 1;
    }
    85% {
        transform: scale(0.96);
    }
    100% {
        transform: scale(1);
        opacity: 1;
    }
}

.checkmark-stroke {
    stroke-dasharray: 32;
    stroke-dashoffset: 0;
    animation: lrsCheckmarkDraw 0.65s cubic-bezier(0.65, 0, 0.45, 1) forwards;
}

.checkmark-pop {
    animation: lrsCheckmarkPop 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}
</style>
