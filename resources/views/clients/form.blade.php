@extends('layouts.app')

@php
    $isEn = app()->getLocale() === 'en';
    $gatewayQuery = \Illuminate\Support\Arr::except(request()->query(), ['auto_category']);
    $gatewayUrl = route('portal.gateway', $gatewayQuery);
    $complaintUrl = route('complaint.create', $gatewayQuery);
@endphp

@section('title', $isEn ? 'Client Satisfaction Survey Portal · PT Len Railway Systems' : 'Portal Survei Kepuasan Klien · PT Len Railway Systems')

@section('content')
<div class="min-h-screen bg-transparent flex flex-col antialiased text-slate-800 w-full">

    {{-- =========================================================================
         1. TOP BAR UTAMA: BRAND, NAVIGASI KEMBALI & TAUTAN KELUHAN
         Sticky top-0 z-40 agar seluruh konten di bawahnya terdorong rapi tanpa overlap.
         ========================================================================= --}}
    <header class="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/70 shadow-xs">
        {{-- Garis Aksen Tri-Warna Khas Len --}}
        <div class="h-1 w-full bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F]"></div>

        <div class="max-w-7xl mx-auto px-4 py-3 md:px-6 md:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">

            {{-- Brand & Identitas Client Portal (Klik Logo kembali ke Gateway '/') --}}
            <a href="{{ $gatewayUrl }}"
               id="link-header-logo-gateway"
               class="flex items-center gap-3 group focus:outline-none">
                <div class="h-10 md:h-11 px-2.5 rounded-xl bg-white flex items-center justify-center shrink-0 border border-slate-200 shadow-xs group-hover:border-blue-200 transition-colors">
                    <img src="{{ asset('images/logo.png') }}"
                         alt="Logo PT Len Railway Systems"
                         class="h-7 w-auto object-contain">
                </div>
                <div>
                    <div class="flex items-center gap-2">
                        <span class="text-sm md:text-base font-black text-[#003B73] tracking-tight">PT Len Railway Systems</span>
                        <span id="txt-portal-badge" class="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#003B73] border border-blue-100">{{ $isEn ? 'Client Portal' : 'Portal Klien' }}</span>
                    </div>
                    <div id="txt-portal-subtitle" class="text-[11px] font-semibold text-slate-400 hidden sm:block">
                        {{ $isEn ? 'Satisfaction Survey, Feedback & Issue Reporting' : 'Survei Kepuasan, Masukan & Pelaporan Kendala' }}
                    </div>
                </div>
            </a>

            {{-- Tautan Kembali, Keluhan & Switcher Bahasa ID | EN --}}
            <div class="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 flex-wrap">
                <a href="{{ $gatewayUrl }}"
                   id="btn-back-gateway"
                   class="text-xs px-3 py-1.5 justify-center rounded-xl font-bold transition-all bg-slate-100 hover:bg-slate-200/80 text-slate-700 border border-slate-200 shadow-2xs flex items-center gap-1.5">
                    <span id="txt-btn-back-gateway">{{ $isEn ? '← Back' : '← Kembali' }}</span>
                </a>

                {{-- Switcher Bahasa ID | EN (Toggle Bendera) --}}
                <x-clients::language-switcher />
            </div>
        </div>
    </header>

    {{-- =========================================================================
         3. AREA KONTEN UTAMA: max-w-6xl mx-auto
         Jarak atas lega dengan padding responsif bebas geser horizontal
         ========================================================================= --}}
    <main class="flex-1 min-w-0 bg-transparent pt-5 pb-10 md:pt-8 md:pb-14 px-4 sm:px-6 lg:px-8">

        <div class="max-w-6xl mx-auto space-y-6 sm:space-y-8">

            {{-- Pemberitahuan Blokir Tautan QR Kedaluwarsa / Dicabut (Bilingual ID/EN) --}}
            <section id="qr-access-blocked-panel"
                     role="alert"
                     class="hidden bg-white rounded-3xl border border-rose-200 shadow-[0_10px_35px_-10px_rgba(190,18,60,0.16)] p-6 sm:p-10 max-w-2xl mx-auto text-center space-y-5">
                <div class="w-16 h-16 mx-auto rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shadow-xs">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z"/>
                    </svg>
                </div>
                <div class="space-y-2">
                    <span id="qr-blocked-badge" class="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
                        Akses Tautan Dibatasi
                    </span>
                    <h2 id="qr-blocked-title" class="text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                        Tautan Survei Tidak Berlaku
                    </h2>
                    <p id="qr-blocked-desc" class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-xl mx-auto">
                        Tautan atau QR Code survei ini telah kedaluwarsa atau dicabut oleh administrator PT Len Railway Systems.
                    </p>
                    <p id="qr-blocked-meta" class="text-[11px] font-mono font-bold text-slate-500 hidden"></p>
                    <p id="qr-blocked-standard-note" class="text-xs text-slate-500 leading-relaxed">
                        Pembatasan akses ini mendukung pengendalian dokumen dan integritas proses sesuai ISO 9001 dan SMAP ISO 37001.
                    </p>
                </div>
                <div class="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <a href="{{ $complaintUrl }}"
                       id="qr-blocked-complaint-btn"
                       class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-extrabold text-xs sm:text-sm shadow-sm transition-all">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
                        </svg>
                        <span id="qr-blocked-complaint-txt">Sampaikan via Pusat Keluhan (/keluhan)</span>
                    </a>
                    <a href="/verify"
                       id="qr-blocked-verify-btn"
                       class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-xs sm:text-sm transition-all">
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m0 0l-6-6m6 6l-6 6"/>
                        </svg>
                        <span id="qr-blocked-verify-txt">Kembali ke Verifikasi</span>
                    </a>
                </div>
            </section>

            {{-- Header Perusahaan dengan Hiasan Ilustrasi Pusat Kendali OCC PT Len Railway Systems --}}
            @include('clients.portal.partials.header')

            {{-- Kontainer Panel Konten Interaktif --}}
            <div class="panels-container">
                {{-- Panel 1: Formulir Survei FRM-QOP-06-02 (2-Step Progressive Disclosure) --}}
                @include('clients.portal.panels.survey')
            </div>

        </div>

    </main>

    {{-- Global Footer PT Len Railway Systems --}}
    <x-footer />

</div>

@endsection

@push('scripts')
    {{-- Script Rate Limiting, Pelacakan QR & Utama Prototipe Klien --}}
    <script src="{{ asset('js/rate-limiter.js') }}"></script>
    <script src="{{ asset('js/qr-tracker.js') }}"></script>
    <script src="{{ asset('js/confirmation-handler.js') }}"></script>
    <script src="{{ asset('js/portal.js') }}"></script>

    {{-- Handler Navigasi Admin dari Halaman Klien --}}
    <script>
        function switchAdminSection(sectionKey) {
            window.location.href = "{{ route('admin.dashboard') }}" + (sectionKey === 'kanban' ? '#kanban' : '#overview');
        }
    </script>
@endpush
