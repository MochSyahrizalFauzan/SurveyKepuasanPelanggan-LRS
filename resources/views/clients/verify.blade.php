@extends('layouts.app')

@section('title', 'Verifikasi Akses Klien · PT Len Railway Systems')

@section('content')
<div class="min-h-screen bg-transparent flex flex-col antialiased text-slate-800 w-full flex-1 justify-between">

    {{-- Top Bar Sederhana --}}
    <header class="bg-white/95 backdrop-blur-md border-b border-slate-200/70 sticky top-0 z-40 shadow-xs">
        <div class="h-1 w-full bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F]"></div>
        <div class="max-w-7xl mx-auto px-4 py-3 md:px-6 md:py-3.5 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
                <div class="h-10 px-2.5 rounded-xl bg-white flex items-center justify-center shrink-0 border border-slate-200 shadow-xs">
                    <img src="{{ asset('images/logo.png') }}"
                         alt="Logo PT Len Railway Systems"
                         class="h-7 w-auto object-contain">
                </div>
                <div>
                    <span class="text-sm md:text-base font-black text-[#003B73] tracking-tight">PT Len Railway Systems</span>
                    <span id="txt-verify-badge" class="ml-2 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#003B73] border border-blue-100">Verifikasi Akses</span>
                </div>
            </div>

            <div class="flex items-center gap-3">
                {{-- Switcher Bahasa ID | EN --}}
                <div class="inline-flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200/80 shadow-2xs" role="group" aria-label="Language Selector">
                    <button type="button"
                            id="btn-lang-id"
                            onclick="setLanguage('id')"
                            class="px-2.5 py-1 rounded-lg text-xs font-black transition-all bg-[#003B73] text-white shadow-xs">
                        ID
                    </button>
                    <button type="button"
                            id="btn-lang-en"
                            onclick="setLanguage('en')"
                            class="px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 transition-all">
                        EN
                    </button>
                </div>

                <a href="{{ route('admin.dashboard') }}"
                   class="text-xs px-3 py-1.5 rounded-xl font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 flex items-center gap-1.5">
                    <svg class="w-3.5 h-3.5 text-[#003B73] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                    </svg>
                    <span class="hidden sm:inline">Admin Portal</span>
                </a>
            </div>
        </div>
    </header>

    {{-- Konten Utama: Card Verifikasi Zero-Login --}}
    <main class="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        <div class="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-[0_10px_35px_-10px_rgba(0,59,115,0.15)] p-6 sm:p-8 space-y-6">

            <div class="text-center space-y-2">
                <div class="w-14 h-14 mx-auto rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#003B73] shadow-xs">
                    <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/>
                    </svg>
                </div>
                <h1 id="txt-verify-title" class="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                    Portal Layanan &amp; Umpan Balik Klien
                </h1>
                <p id="txt-verify-subtitle" class="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    Masukkan nomor kontrak, kode proyek, atau token akses untuk memulai pengisian survei kepuasan atau pelaporan kendala.
                </p>
            </div>

            {{-- Pemberitahuan QR Kedaluwarsa / Dicabut --}}
            <div id="verify-qr-blocked-box" class="hidden rounded-2xl border border-rose-200 bg-rose-50/75 p-5 text-center space-y-3" role="alert">
                <div class="w-12 h-12 mx-auto rounded-2xl bg-white border border-rose-200 text-rose-600 flex items-center justify-center shadow-2xs">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z"/>
                    </svg>
                </div>
                <h2 id="txt-verify-blocked-title" class="text-base font-extrabold text-rose-800">Tautan Tidak Berlaku</h2>
                <p id="txt-verify-blocked-desc" class="text-xs text-rose-700 leading-relaxed"></p>
                <p id="txt-verify-blocked-meta" class="text-[11px] font-mono font-bold text-rose-600 hidden"></p>
                <p id="txt-verify-blocked-standard" class="text-xs text-slate-600 leading-relaxed">
                    Pembatasan akses ini mendukung pengendalian dokumen dan integritas proses sesuai ISO 9001 dan SMAP ISO 37001.
                </p>
                <div class="pt-1 flex flex-col gap-2">
                    <a href="{{ route('complaint.create', request()->query()) }}"
                       class="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-bold text-xs shadow-sm transition-all">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
                        </svg>
                        <span id="txt-verify-blocked-btn">Sampaikan via Pusat Keluhan (/keluhan)</span>
                    </a>
                    <a href="/verify"
                       class="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m0 0l-6-6m6 6l-6 6"/>
                        </svg>
                        <span id="txt-verify-blocked-return">Kembali ke Verifikasi</span>
                    </a>
                </div>
            </div>

            {{-- Formulir Verifikasi Zero-Login --}}
            <form id="verify-form" onsubmit="handleVerification(event)" class="space-y-4">
                <div>
                    <label id="lbl-contract-input" for="contract-input" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Nomor Kontrak / Kode Proyek
                    </label>
                    <input type="text"
                           id="contract-input"
                           name="contract_number"
                           placeholder="Contoh: LRS/PROJ/2026-001"
                           class="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/80 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                           autocomplete="off">
                    <p id="verify-error" class="text-xs text-rose-600 font-bold mt-1.5 hidden flex items-center gap-1.5">
                        <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z"/>
                        </svg>
                        <span id="txt-verify-error-msg">Nomor kontrak atau kode proyek wajib diisi!</span>
                    </p>
                </div>

                <div class="pt-2">
                    <button type="submit"
                            id="btn-access-portal"
                            class="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#003B73] to-blue-700 hover:from-[#002D59] hover:to-blue-800 text-white font-bold text-sm shadow-md shadow-[#003B73]/25 hover:shadow-lg transition-all active:scale-[0.99] flex items-center justify-center gap-2">
                        <span id="txt-btn-access">Akses Portal Klien</span>
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                        </svg>
                    </button>
                </div>

                <div id="txt-verify-footer-note" class="text-[11px] text-slate-400 text-center leading-relaxed pt-2 border-t border-slate-100">
                    Akses Zero-Login aman disimulasikan melalui browser lokal Anda untuk kenyamanan evaluasi tanpa hambatan kata sandi.
                </div>
            </form>

        </div>
    </main>

    {{-- Global Footer PT Len Railway Systems --}}
    <x-footer />

</div>

<script src="{{ asset('js/rate-limiter.js') }}"></script>
<script src="{{ asset('js/qr-tracker.js') }}"></script>
<script>
const VERIFY_LANG = {
    id: {
        badge: "Verifikasi Akses",
        title: "Portal Layanan & Umpan Balik Klien",
        subtitle: "Masukkan nomor kontrak, kode proyek, atau token akses untuk memulai pengisian survei kepuasan atau pelaporan kendala.",
        label: "Nomor Kontrak / Kode Proyek",
        placeholder: "Contoh: LRS/PROJ/2026-001",
        error: "Nomor kontrak atau kode proyek wajib diisi!",
        btn: "Akses Portal Klien",
        note: "Akses Zero-Login aman disimulasikan melalui browser lokal Anda untuk kenyamanan evaluasi tanpa hambatan kata sandi.",
        pageTitle: "Verifikasi Akses Klien · PT Len Railway Systems",
        footerSocialDesc: "Terhubung dengan kanal resmi kami untuk informasi inovasi dan keandalan sistem perkeretaapian nasional.",
        footerWbsDesc: "Saluran pengaduan independen untuk melaporkan dugaan pelanggaran integritas, etika bisnis, dan tata kelola secara aman dan rahasia.",
        footerWbsBtn: "Laporkan Pelanggaran (Report)"
    },
    en: {
        badge: "Access Verification",
        title: "Client Service & Feedback Portal",
        subtitle: "Enter contract number, project code, or access token to begin satisfaction survey or submit a complaint.",
        label: "Contract Number / Project Code",
        placeholder: "e.g. LRS/PROJ/2026-001",
        error: "Contract number or project code is required!",
        btn: "Access Client Portal",
        note: "Zero-Login access is securely simulated via your local browser for passwordless convenience.",
        pageTitle: "Client Access Verification · PT Len Railway Systems",
        footerSocialDesc: "Connect with our official channels for updates on national railway system innovation and reliability.",
        footerWbsDesc: "Independent reporting channel to report suspected violations of integrity, business ethics, and governance securely and confidentially.",
        footerWbsBtn: "Report a Violation (WBS)"
    }
};

let activeBlockedQrCheck = null;

function renderVerifyQrBlockedState(checkResult, lang) {
    activeBlockedQrCheck = checkResult;
    if (window.LrsQrTracker && typeof window.LrsQrTracker.clearActiveQrSession === 'function') {
        window.LrsQrTracker.clearActiveQrSession(checkResult?.qr_id);
    }
    const activeLang = lang === 'en' ? 'en' : 'id';
    const box = document.getElementById('verify-qr-blocked-box');
    const formEl = document.getElementById('verify-form');
    if (!box || !checkResult || checkResult.valid) return;

    if (formEl) formEl.classList.add('hidden');
    box.classList.remove('hidden');

    const titleEl = document.getElementById('txt-verify-blocked-title');
    const descEl = document.getElementById('txt-verify-blocked-desc');
    const metaEl = document.getElementById('txt-verify-blocked-meta');
    const btnEl = document.getElementById('txt-verify-blocked-btn');

    const isRevoked = checkResult.reason === 'revoked';
    if (titleEl) {
        titleEl.textContent = isRevoked
            ? (activeLang === 'en' ? 'Survey Link Has Been Revoked' : 'Tautan Survei Telah Dicabut')
            : (activeLang === 'en' ? 'Survey Link Has Expired' : 'Tautan Survei Telah Kedaluwarsa');
    }
    if (descEl) {
        if (isRevoked) {
            const reasonSuffix = checkResult.revoked_reason ? ` (${checkResult.revoked_reason})` : '';
            descEl.textContent = activeLang === 'en'
                ? `This QR/survey link was deactivated by the PT Len Railway Systems administrator${reasonSuffix}. Access control supports document control and process integrity under ISO 9001 and the Anti-Bribery Management System (SMAP) ISO 37001. You may still reach us via the Client Complaint Center.`
                : `Tautan atau QR Code survei ini telah dicabut oleh administrator PT Len Railway Systems${reasonSuffix}. Pembatasan akses mendukung pengendalian dokumen dan integritas proses sesuai ISO 9001 dan SMAP ISO 37001. Anda tetap dapat menghubungi Pusat Keluhan Klien.`;
        } else {
            descEl.textContent = activeLang === 'en'
                ? 'The validity period for this QR/survey link has ended. Access control supports document control and process integrity under ISO 9001 and the Anti-Bribery Management System (SMAP) ISO 37001. Please request a new link from our project PIC or contact the Client Complaint Center.'
                : 'Masa berlaku tautan atau QR Code survei ini telah berakhir. Pembatasan akses mendukung pengendalian dokumen dan integritas proses sesuai ISO 9001 dan SMAP ISO 37001. Silakan hubungi PIC proyek untuk tautan baru atau Pusat Keluhan Klien.';
        }
    }
    if (metaEl) {
        const parts = [];
        if (checkResult.qr_id) parts.push(`QR: ${checkResult.qr_id}`);
        if (checkResult.project_name) parts.push(`${activeLang === 'en' ? 'Project' : 'Proyek'}: ${checkResult.project_name}`);
        if (checkResult.contract_number) parts.push(`${activeLang === 'en' ? 'Contract' : 'Kontrak'}: ${checkResult.contract_number}`);
        if (checkResult.expires_at) {
            try {
                parts.push(`${activeLang === 'en' ? 'Expiry (WIB)' : 'Masa berlaku (WIB)'}: ${new Date(checkResult.expires_at).toLocaleString(activeLang === 'en' ? 'en-GB' : 'id-ID', { timeZone: 'Asia/Jakarta' })}`);
            } catch (_) {}
        }
        metaEl.textContent = parts.join(' • ');
        metaEl.classList.toggle('hidden', parts.length === 0);
    }
    if (btnEl) {
        btnEl.textContent = activeLang === 'en' ? 'Go to Complaint Center (/keluhan)' : 'Buka Pusat Keluhan (/keluhan)';
    }
    const returnBtn = document.getElementById('txt-verify-blocked-return');
    if (returnBtn) returnBtn.textContent = activeLang === 'en' ? 'Return to Verification' : 'Kembali ke Verifikasi';
    const standards = document.getElementById('txt-verify-blocked-standard');
    if (standards) {
        standards.textContent = activeLang === 'en'
            ? 'This access control supports document control and process integrity under ISO 9001 and the Anti-Bribery Management System (SMAP) ISO 37001.'
            : 'Pembatasan akses ini mendukung pengendalian dokumen dan integritas proses sesuai ISO 9001 dan SMAP ISO 37001.';
    }
}

function setLanguage(lang) {
    const activeLang = lang === 'en' ? 'en' : 'id';
    try {
        localStorage.setItem('lrs_client_lang', activeLang);
    } catch (e) {}

    const btnId = document.getElementById('btn-lang-id');
    const btnEn = document.getElementById('btn-lang-en');
    if (btnId && btnEn) {
        if (activeLang === 'en') {
            btnEn.className = "px-2.5 py-1 rounded-lg text-xs font-black transition-all bg-[#003B73] text-white shadow-xs cursor-pointer";
            btnId.className = "px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 transition-all cursor-pointer";
        } else {
            btnId.className = "px-2.5 py-1 rounded-lg text-xs font-black transition-all bg-[#003B73] text-white shadow-xs cursor-pointer";
            btnEn.className = "px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 transition-all cursor-pointer";
        }
    }

    const t = VERIFY_LANG[activeLang];
    document.title = t.pageTitle;
    const textMap = {
        'txt-verify-badge': t.badge,
        'txt-verify-title': t.title,
        'txt-verify-subtitle': t.subtitle,
        'lbl-contract-input': t.label,
        'txt-verify-error-msg': t.error,
        'txt-btn-access': t.btn,
        'txt-verify-footer-note': t.note,
        'footer-social-desc': t.footerSocialDesc,
        'footer-wbs-desc': t.footerWbsDesc,
        'footer-wbs-btn-text': t.footerWbsBtn
    };
    Object.entries(textMap).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    });
    const elInput = document.getElementById('contract-input');
    if (elInput) elInput.placeholder = t.placeholder;
    if (activeBlockedQrCheck && !activeBlockedQrCheck.valid) {
        renderVerifyQrBlockedState(activeBlockedQrCheck, activeLang);
    }
}

document.addEventListener('DOMContentLoaded', function () {
    let savedLang = 'id';
    try {
        savedLang = localStorage.getItem('lrs_client_lang') || 'id';
    } catch (e) {}
    setLanguage(savedLang);

    // Deteksi & validasi masa berlaku QR jika halaman /verify diakses dengan ?qr_id=... atau ?qr=...
    try {
        const params = new URLSearchParams(window.location.search);
        const qrId = params.get('qr_id') || params.get('qr');
        if (qrId && window.LrsQrTracker) {
            const access = typeof window.LrsQrTracker.evaluateQrAccess === 'function'
                ? window.LrsQrTracker.evaluateQrAccess(qrId)
                : { valid: true };
            if (!access.valid) {
                renderVerifyQrBlockedState(access, savedLang);
                return;
            }
            if (typeof window.LrsQrTracker.hydrateProjectSession === 'function') {
                window.LrsQrTracker.hydrateProjectSession(qrId);
            }
            window.LrsQrTracker.trackQrOpened(qrId);
        }
        const prefillProj = params.get('ctr') || params.get('proyek');
        const inputEl = document.getElementById('contract-input');
        if (inputEl && prefillProj && !inputEl.value) {
            inputEl.value = prefillProj;
        }
    } catch (e) {}
});

function handleVerification(event) {
    event.preventDefault();
    const input = document.getElementById('contract-input');
    const error = document.getElementById('verify-error');
    const val = input.value.trim();

    if (!val) {
        error.classList.remove('hidden');
        input.classList.add('border-rose-400', 'bg-rose-50/40');
        input.focus();
        return;
    }

    error.classList.add('hidden');
    input.classList.remove('border-rose-400', 'bg-rose-50/40');

    const params = new URLSearchParams(window.location.search);
    const activeQrId = params.get('qr_id') || params.get('qr') || (window.LrsQrTracker && window.LrsQrTracker.getActiveQrId()) || null;
    if (activeQrId && window.LrsQrTracker && typeof window.LrsQrTracker.evaluateQrAccess === 'function') {
        const access = window.LrsQrTracker.evaluateQrAccess(activeQrId);
        if (!access.valid) {
            let langNow = 'id';
            try { langNow = localStorage.getItem('lrs_client_lang') || 'id'; } catch (_) {}
            renderVerifyQrBlockedState(access, langNow);
            return;
        }
    }
    const activeVisitId = (window.LrsQrTracker && activeQrId && window.LrsQrTracker.getActiveVisitId(activeQrId)) || null;

    // Simpan sesi aktif ke localStorage sesuai PRD (termasuk qr_id & visit_id agar tetap terbawa ke /form)
    try {
        const existingSession = window.LrsQrTracker?.hydrateProjectSession
            ? window.LrsQrTracker.hydrateProjectSession(activeQrId)
            : JSON.parse(localStorage.getItem('lrs_active_session') || '{}');
        const sessionData = {
            ...existingSession,
            respondent_id: 'PIC-' + Math.floor(100 + Math.random() * 900),
            contract_number: val,
            project_code: existingSession.project_code || params.get('ctr') || val,
            project_name: existingSession.project_name || params.get('prj') || val,
            qr_id: activeQrId,
            visit_id: activeVisitId,
            verified_at: new Date().toISOString()
        };
        localStorage.setItem('lrs_active_session', JSON.stringify(sessionData));
        if (activeQrId && window.LrsQrTracker) {
            window.LrsQrTracker.persistActiveQrId(activeQrId, activeVisitId);
        }
    } catch (e) {
        console.error('Error saving session:', e);
    }

    // Arahkan langsung ke portal survei sambil membawa parameter qr_id / kategori jika ada
    const targetUrl = new URL("{{ route('survey.index') }}", window.location.origin);
    if (activeQrId) targetUrl.searchParams.set('qr_id', activeQrId);
    ['kategori', 'personel', 'type', 'prj', 'ctr', 'cln', 'pic', 'exp', 'source', 'session', 'visit', 'lang'].forEach(key => {
        const value = params.get(key);
        if (value) targetUrl.searchParams.set(key, value);
    });
    window.location.href = targetUrl.toString();
}
</script>
@endsection

