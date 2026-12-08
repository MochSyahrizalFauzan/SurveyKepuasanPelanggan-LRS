@extends('layouts.app')

@php
    $isEn = app()->getLocale() === 'en';
    $queryParams = $queryParams ?? request()->query();
    $surveyUrl = $surveyUrl ?? route('survey.index', $queryParams);
    $complaintUrl = $complaintUrl ?? route('complaint.create', $queryParams);
    $langIdUrl = request()->fullUrlWithQuery(['lang' => 'id']);
    $langEnUrl = request()->fullUrlWithQuery(['lang' => 'en']);
@endphp

@section('title', $isEn ? 'KAWAN LRS — Customer Satisfaction Portal · PT Len Railway Systems' : 'KAWAN LRS — Portal Kepuasan Pelanggan · PT Len Railway Systems')
@section('meta_description', $isEn ? 'KAWAN LRS Decision Gateway — Customer Satisfaction Survey & Complaint Portal of PT Len Railway Systems' : 'KAWAN LRS — Gerbang Layanan Survei Kepuasan Pelanggan & Pengaduan PT Len Railway Systems')

@section('content')
<div id="gateway-root" class="min-h-screen flex flex-col justify-between bg-slate-50/90 text-slate-800 antialiased w-full overflow-x-hidden relative">

    {{-- =========================================================================
         1. HEADER UTAMA: LOGO RESMI LRS + IDENTITAS KAWAN LRS + SWITCHER ID | EN
         ========================================================================= --}}
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        {{-- Garis Aksen Tri-Warna Korporat --}}
        <div class="h-1 w-full bg-gradient-to-r from-[#1E3A8A] via-sky-500 to-[#DC2626]"></div>

        <div class="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            {{-- Kiri: Logo Resmi PT Len Railway Systems & Nama Sistem KAWAN LRS --}}
            <a href="{{ route('portal.gateway', $queryParams) }}"
               id="gateway-brand-link"
               class="flex items-center gap-3 min-w-0 group focus:outline-none">
                <div class="h-10 sm:h-11 px-2.5 sm:px-3 rounded-xl bg-white flex items-center justify-center shrink-0 border border-slate-200 shadow-2xs group-hover:border-blue-200 transition-colors">
                    <img src="{{ asset('images/logo.png') }}"
                         alt="Logo PT Len Railway Systems"
                         class="h-7 sm:h-8 w-auto object-contain">
                </div>
                <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-sm sm:text-base font-black text-[#1E3A8A] tracking-tight">PT Len Railway Systems</span>
                    </div>
                    <p class="text-[11px] font-semibold text-slate-500 truncate hidden sm:block">
                        {{ $isEn ? 'Customer Satisfaction & Complaints Portal' : 'Portal Kepuasan & Keluhan Pelanggan' }}
                    </p>
                </div>
            </a>

            {{-- Kanan: Pemilih Bahasa ID | EN (Pojok Kanan Atas) --}}
            <nav aria-label="{{ $isEn ? 'Language switcher' : 'Pemilih bahasa' }}"
                 class="inline-flex items-center p-1 rounded-full bg-slate-100 border border-slate-200/90 shadow-inner shrink-0">
                <a href="{{ $langIdUrl }}"
                   id="btn-gateway-lang-id"
                   onclick="try { localStorage.setItem('lrs_client_lang', 'id'); } catch (e) {}"
                   aria-current="{{ ! $isEn ? 'true' : 'false' }}"
                   class="px-3 py-1.5 rounded-full text-xs font-extrabold tracking-wide transition-all {{ ! $isEn ? 'bg-[#1E3A8A] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900' }}">
                    ID
                </a>
                <a href="{{ $langEnUrl }}"
                   id="btn-gateway-lang-en"
                   onclick="try { localStorage.setItem('lrs_client_lang', 'en'); } catch (e) {}"
                   aria-current="{{ $isEn ? 'true' : 'false' }}"
                   class="px-3 py-1.5 rounded-full text-xs font-extrabold tracking-wide transition-all {{ $isEn ? 'bg-[#1E3A8A] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900' }}">
                    EN
                </a>
            </nav>
        </div>
    </header>

    {{-- =========================================================================
         2. AREA HERO DECISION GATE (SPLIT LAYOUT 2 KOLOM RESPONSIF)
         ========================================================================= --}}
    <main class="flex-1 flex items-center relative py-7 sm:py-10 lg:py-12 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <x-kawan-ambient-bg />

        {{-- Gelombang Bawah Biru-Hijau Korporat Halus --}}
        <div class="pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden leading-none opacity-80" aria-hidden="true">
            <svg class="w-full h-24 sm:h-32 md:h-40" viewBox="0 0 1440 160" preserveAspectRatio="none">
                <defs>
                    <linearGradient id="kawanWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#1E3A8A" stop-opacity="0.12" />
                        <stop offset="55%" stop-color="#0284C7" stop-opacity="0.10" />
                        <stop offset="100%" stop-color="#0D9488" stop-opacity="0.14" />
                    </linearGradient>
                </defs>
                <path fill="url(#kawanWaveGrad)" d="M0,96 C240,148 480,32 760,82 C1040,132 1260,52 1440,86 L1440,160 L0,160 Z" />
            </svg>
        </div>

        <div class="max-w-7xl mx-auto w-full relative z-10">
            <div class="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">

                {{-- Kolom Kiri (Above the fold di mobile): Identitas KAWAN LRS, Headline & 2 Tombol CTA Utama --}}
                <div class="lg:col-span-6 order-1">
                    <div class="relative max-w-xl">
                        {{-- Ornamen PCB tepat di belakang blok KAWAN LRS & 2 tombol CTA --}}
                        <x-kawan-pcb-ornament />

                        <div class="relative z-10 space-y-5 sm:space-y-6">
                            <div class="space-y-3">
                        <h1 class="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight text-slate-900 leading-[1.12]">
                            KAWAN LRS
                        </h1>
                        <h5 class="sm:text-1xl xl:text-1xl font-black tracking-tight text-slate-600 leading-[1.12]">
                            Kepuasan, Aspirasi, Wahana, Aduan dan Layanan LRS
                        </h5>

                        <p class="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                            {{ $isEn
                                ? 'Choose a service channel below to submit your satisfaction evaluation or report an issue for PT Len Railway Systems.'
                                : 'Silakan pilih layanan di bawah ini untuk menyampaikan penilaian kepuasan maupun pengaduan bagi PT Len Railway Systems.' }}
                        </p>
                    </div>

                    {{-- 2 Tombol CTA Utama Ramah Sentuh (Tinggi Min 64-76px, Jarak 16px / gap-4) --}}
                    <div class="flex flex-col gap-4 pt-1 max-w-xl">
                        {{-- CTA 1: Survei Kepuasan (#1E3A8A) --}}
                        <a href="{{ $surveyUrl }}"
                           id="btn-gateway-survey"
                           class="group w-full min-h-[70px] py-4 md:py-5 px-5 sm:px-6 rounded-2xl bg-[#1E3A8A] hover:bg-blue-950 text-white shadow-lg shadow-blue-900/20 hover:shadow-xl hover:shadow-blue-900/25 active:scale-[0.98] transition-all flex items-center justify-between gap-4 border border-blue-800">
                            <div class="flex items-center gap-4 min-w-0">
                                <div class="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                                    {{-- Ikon Senyum --}}
                                    <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                        <circle cx="12" cy="12" r="9" />
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M8.5 14.25A4.25 4.25 0 0012 16a4.25 4.25 0 003.5-1.75" />
                                        <circle cx="9" cy="9.5" r="0.75" fill="currentColor" stroke="none" />
                                        <circle cx="15" cy="9.5" r="0.75" fill="currentColor" stroke="none" />
                                    </svg>
                                </div>
                                <div class="min-w-0 text-left">
                                    <span class="block text-base sm:text-lg font-extrabold tracking-tight leading-snug">
                                        {{ $isEn ? 'Customer Satisfaction Survey' : 'Survei Kepuasan' }}
                                    </span>
                                    <span class="block text-xs sm:text-sm text-blue-100/90 font-medium mt-0.5">
                                        {{ $isEn
                                            ? 'Evaluate our service, project execution, & maintenance'
                                            : 'Beri penilaian layanan, pelaksanaan proyek, & pemeliharaan' }}
                                    </span>
                                </div>
                            </div>
                            <svg class="w-6 h-6 shrink-0 text-blue-100 group-hover:translate-x-1.5 transition-transform" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                            </svg>
                        </a>

                        {{-- CTA 2: Keluhan / Pengaduan (#DC2626) --}}
                        <a href="{{ $complaintUrl }}"
                           id="btn-gateway-complaint"
                           class="group w-full min-h-[70px] py-4 md:py-5 px-5 sm:px-6 rounded-2xl bg-[#DC2626] hover:bg-red-700 text-white shadow-lg shadow-red-600/20 hover:shadow-xl hover:shadow-red-700/25 active:scale-[0.98] transition-all flex items-center justify-between gap-4 border border-red-500/80">
                            <div class="flex items-center gap-4 min-w-0">
                                <div class="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                                    {{-- Ikon Tanda Seru --}}
                                    <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                        <circle cx="12" cy="12" r="9" />
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4.5m0 3.25h.01" />
                                    </svg>
                                </div>
                                <div class="min-w-0 text-left">
                                    <span class="block text-base sm:text-lg font-extrabold tracking-tight leading-snug">
                                        {{ $isEn ? 'Complaints & Feedback' : 'Keluhan / Pengaduan' }}
                                    </span>
                                    <span class="block text-xs sm:text-sm text-red-50/90 font-medium mt-0.5">
                                        {{ $isEn
                                            ? 'Report technical or service issues & track resolution'
                                            : 'Laporkan kendala layanan atau proyek & pantau tindak lanjut' }}
                                    </span>
                                </div>
                            </div>
                            <svg class="w-6 h-6 shrink-0 text-red-100 group-hover:translate-x-1.5 transition-transform" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                            </svg>
                        </a>
                    </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </main>

    {{-- =========================================================================
         3. FOOTER SINGKAT KORPORAT
         ========================================================================= --}}
    <footer class="bg-white/90 backdrop-blur-sm border-t border-slate-200/80 py-3.5 px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p class="font-semibold text-center sm:text-left">
                &copy; {{ date('Y') }} PT Len Railway Systems &middot; <span class="font-bold text-[#1E3A8A]">KAWAN LRS</span>
            </p>
            <p class="text-[11px] text-slate-400 text-center sm:text-right">
                {{ $isEn
                    ? 'Integrated Customer Satisfaction & Complaint Portal'
                    : 'Gerbang Terpadu Survei Kepuasan & Pengaduan Pelanggan' }}
            </p>
        </div>
    </footer>
</div>
@endsection

@push('scripts')
@if (!file_exists(public_path('build/manifest.json')) && !file_exists(public_path('hot')))
    <script src="{{ asset('js/qr-tracker.js') }}"></script>
@endif
<script>
    (function () {
        const serverLocale = '{{ app()->getLocale() }}';
        const serverPresetCategory = @json($presetCategory ?? null);
        const serverQrRecord = @json($qrRecord ?? null);

        function normalizeCategoryCode(raw) {
            if (window.LrsQrTracker && typeof window.LrsQrTracker.normalizeCategoryCode === 'function') {
                return window.LrsQrTracker.normalizeCategoryCode(raw);
            }
            if (raw === null || raw === undefined) return null;
            const val = String(raw).trim().toLowerCase();
            if (!val || val === 'all' || val === 'semua' || val === 'semua_lingkup') return null;
            const normalized = val.replace(/[&\s-]+/g, '_').replace(/_+/g, '_');
            if (['a', 'layanan_dukungan', 'layanan_dan_dukungan', 'layanan', 'services_support', 'services_and_support'].includes(normalized)) return 'A';
            if (['b', 'pelaksanaan_proyek', 'proyek', 'project_execution'].includes(normalized)) return 'B';
            if (['c', 'masa_pemeliharaan', 'pemeliharaan', 'maintenance_period', 'maintenance'].includes(normalized)) return 'C';
            return null;
        }

        function updateGatewayButtonUrls(autoCategory) {
            const surveyBtn = document.getElementById('btn-gateway-survey');
            if (surveyBtn) {
                try {
                    const url = new URL(surveyBtn.getAttribute('href') || '/survei', window.location.origin);
                    const currentParams = new URLSearchParams(window.location.search);
                    currentParams.forEach((value, key) => {
                        if (key !== 'auto_category') {
                            url.searchParams.set(key, value);
                        }
                    });
                    if (autoCategory) {
                        url.searchParams.set('auto_category', autoCategory);
                        surveyBtn.dataset.presetCategory = autoCategory;
                    } else {
                        url.searchParams.delete('auto_category');
                        delete surveyBtn.dataset.presetCategory;
                    }
                    surveyBtn.setAttribute('href', url.toString());
                } catch (e) {}
            }

            const complaintBtn = document.getElementById('btn-gateway-complaint');
            if (complaintBtn) {
                try {
                    const url = new URL(complaintBtn.getAttribute('href') || '/keluhan', window.location.origin);
                    const currentParams = new URLSearchParams(window.location.search);
                    currentParams.forEach((value, key) => {
                        url.searchParams.set(key, value);
                    });
                    complaintBtn.setAttribute('href', url.toString());
                } catch (e) {}
            }
        }

        async function initGatewayQrContext() {
            try {
                if (serverLocale === 'id' || serverLocale === 'en') {
                    localStorage.setItem('lrs_client_lang', serverLocale);
                }
                if (window.location.search) {
                    sessionStorage.setItem('lrs_gateway_qr_query', window.location.search);
                }

                const params = new URLSearchParams(window.location.search);
                const tracker = window.LrsQrTracker;
                const qrLookup = params.get('short_code') || params.get('qr') || params.get('qr_id') || '';

                if (tracker && serverQrRecord && typeof serverQrRecord === 'object' && serverQrRecord.short_code && serverQrRecord.qr_id) {
                    tracker.upsertQrRecord?.(serverQrRecord);
                }

                let record = serverQrRecord
                    || (qrLookup && tracker ? (tracker.findQrRecord?.(qrLookup) || tracker.findQrRecordByShortCode?.(qrLookup)) : null);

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
                const modeParam = (params.get('mode') || params.get('type') || record?.mode || record?.qr_type || '').toLowerCase();
                const isGeneral = modeParam === 'general'
                    || String(resolvedQrId || '').toUpperCase() === 'QR-GENERAL'
                    || String(qrLookup || '').toLowerCase() === 'qr-general';

                const rawCategory = params.get('auto_category')
                    || params.get('category')
                    || params.get('kategori')
                    || record?.locked_category
                    || record?.category_id
                    || record?.category
                    || serverPresetCategory
                    || '';
                const presetCategory = !isGeneral ? normalizeCategoryCode(rawCategory) : null;

                updateGatewayButtonUrls(presetCategory);

                if (resolvedQrId) {
                    sessionStorage.setItem('lrs_active_qr_id', resolvedQrId);
                    if (tracker) {
                        tracker.hydrateProjectSession?.(resolvedQrId, {
                            ...(record || {}),
                            qr_id: resolvedQrId,
                            mode: isGeneral ? 'general' : (record?.mode || 'project'),
                            qr_type: record?.qr_type || (isGeneral ? 'general' : 'project'),
                            category_id: presetCategory || record?.category_id || (isGeneral ? 'all' : ''),
                            locked_category: presetCategory || null
                        });
                        tracker.trackQrOpened?.(resolvedQrId);
                    }
                }
            } catch (e) {}
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initGatewayQrContext);
        } else {
            initGatewayQrContext();
        }
    })();
</script>
@endpush
