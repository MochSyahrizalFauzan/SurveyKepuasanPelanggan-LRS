{{-- =========================================================================
     SECTION 4: GENERATOR QR CODE & TAUTAN SURVEI
     ========================================================================= --}}
<div id="section-qr" class="admin-section space-y-6 hidden">

    {{-- 1. HEADER KONTROL & SEGMENTED TAB SWITCHER --}}
    <div class="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <div class="flex items-center gap-2">
                <h1 class="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
                    Generator QR Code &amp; Tautan Survei
                </h1>
            </div>
            <p class="text-xs md:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
                Bagikan Tautan Survei Umum atau buat kode QR dan tautan formulir survei khusus per proyek dan personel pendamping. Klien dapat langsung mengisi kuesioner tanpa perlu login.
            </p>
        </div>

        {{-- Segmented Tab Switcher: Generator, Riwayat, dan Monitoring QR --}}
        <div role="tablist"
             aria-label="Navigasi Sub-Menu QR dan Tautan"
             class="inline-flex max-w-full flex-wrap items-center gap-1 p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80 shadow-2xs self-start md:self-auto shrink-0">
            <button type="button"
                    role="tab"
                    id="tab-btn-qr-generator"
                    aria-selected="true"
                    aria-controls="panel-qr-generator"
                    onclick="switchQrSubTab('generator')"
                    class="px-4 py-2 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 bg-[#003B73] text-white shadow-xs cursor-pointer">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
                <span>Buat QR &amp; Tautan</span>
            </button>
            <button type="button"
                    role="tab"
                    id="tab-btn-qr-history"
                    aria-selected="false"
                    aria-controls="panel-qr-history"
                    onclick="switchQrSubTab('history')"
                    class="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-white/80 cursor-pointer">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6m4 6V9" />
                </svg>
                <span>Monitoring QR</span>
                <span id="qr-tab-count-badge" class="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-slate-200/80 text-slate-700 tabular-nums">
                    0
                </span>
            </button>
            <button type="button"
                    role="tab"
                    id="tab-btn-qr-monitoring"
                    aria-selected="false"
                    aria-controls="panel-qr-monitoring"
                    onclick="switchQrSubTab('monitoring')"
                    class="px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-white/80 cursor-pointer">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span>Riwayat QR</span>
            </button>
        </div>
    </div>

    {{-- =====================================================================
         TAB 1 PANEL: BUAT QR & TAUTAN (UMUM + GENERATOR PROYEK)
         ===================================================================== --}}
    <div id="panel-qr-generator"
         role="tabpanel"
         aria-labelledby="tab-btn-qr-generator"
         class="space-y-6 transition-opacity duration-200">

    {{-- 1B. BAGIAN 1: SURVEI UMUM (NON-KONTRAK) --}}
    <section id="section-qr-general-group"
             aria-labelledby="heading-qr-general-group"
             class="rounded-2xl bg-gradient-to-br from-sky-50/60 via-white to-teal-50/40 border border-sky-200/80 p-4 md:p-5 space-y-4 shadow-2xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-sky-200/60">
            <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider  bg-[#003B73] text-white">
                    <h2 id="heading-qr-general-group" class="text-sm font-extrabold tracking-tight">
                        Survei Umum &bull; AKSES CEPAT 
                    </h2>
                </span>
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

        {{-- KOLOM KIRI (7 Kolom): Informasi & Tautan Survei Umum --}}
        <div id="general-survey-link-card"
             class="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] flex flex-col justify-between h-full space-y-5">
            <div class="space-y-5">
                {{-- Header Kartu --}}
                <div class="border-b border-slate-100 pb-3.5 space-y-1.5">
                    <p class="text-xs text-slate-500 leading-relaxed">
                        Tautan siap pakai untuk klien atau proyek yang belum memiliki nomor kontrak resmi—tanpa perlu mengatur parameter proyek atau personel.
                    </p>
                </div>

                {{-- Ringkasan Mode & Pelacakan --}}
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div class="bg-slate-50/90 rounded-xl p-3.5 border border-slate-200/80 space-y-1">
                        <span class="block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                            MODE PENGISIAN
                        </span>
                        <div class="font-extrabold text-slate-800">
                            Pengisian Mandiri (Tanpa Login)
                        </div>
                        <p class="text-[11px] text-slate-500 leading-relaxed">
                            Klien menuliskan nama proyek/instansi &amp; bebas memilih kategori survei.
                        </p>
                    </div>
                    <div class="bg-sky-50/70 rounded-xl p-3.5 border border-sky-200/80 space-y-1">
                        <span class="block text-[10px] font-extrabold uppercase tracking-wider text-sky-700">
                            PELACAKAN SESI AKTIF
                        </span>
                        <div>
                            <span class="inline-block px-2 py-0.5 rounded bg-[#003B73] text-white font-mono text-[10px] font-black">
                                QR-GENERAL
                            </span>
                        </div>
                        <p class="text-[11px] text-slate-500 leading-relaxed">
                            Setiap pindai &amp; kirim otomatis tercatat di tabel Riwayat &amp; Log Kunjungan.
                        </p>
                    </div>
                </div>

                {{-- Blok Tautan Tetap --}}
                <div class="text-xs">
                    <label for="general-survey-url" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                        TAUTAN SURVEI UMUM (URL TETAP)
                    </label>
                    <div class="flex items-center gap-2">
                        <input type="text"
                               id="general-survey-url"
                               readonly
                               value="{{ route('client.qr.short', ['code' => 'qr-general']) }}"
                               aria-label="URL Tautan Survei Umum"
                               class="flex-1 min-w-0 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700 select-all cursor-text focus:outline-none">
                        <button type="button"
                                onclick="copyGeneralSurveyUrl()"
                                title="Salin Tautan Umum ke Clipboard"
                                class="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer">
                            <span>Salin</span>
                        </button>
                    </div>
                </div>
            </div>

            {{-- Baris 3 Tombol Aksi Utama --}}
            <div class="pt-1 flex flex-wrap items-center gap-3">
                <button type="button"
                        id="btn-copy-general-url"
                        onclick="copyGeneralSurveyUrl()"
                        class="px-4 py-2.5 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-bold text-xs shadow-sm shadow-[#003B73]/20 hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                    <span id="txt-copy-general-url">Salin Tautan Umum</span>
                </button>
                <button type="button"
                        id="btn-download-general-qr-png"
                        onclick="downloadGeneralQrCardPng()"
                        class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm shadow-emerald-600/20 hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                    <span>Unduh Kartu QR (PNG)</span>
                </button>
                <a id="btn-open-general-url"
                   href="{{ route('client.qr.short', ['code' => 'qr-general']) }}"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5">
                    <span>Buka Pratinjau</span>
                </a>
            </div>
        </div>

        {{-- KOLOM KANAN (5 Kolom): Pratinjau Kartu QR Umum Siap Cetak --}}
        <div class="lg:col-span-5 flex flex-col items-center justify-center">
            <div id="general-qr-print-card"
                 class="w-full max-w-[360px] bg-white rounded-3xl border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.08)] p-6 text-center space-y-4 relative overflow-hidden transition-transform duration-300">
                {{-- Garis Aksen Atas: Biru Tua -> Biru Cerah -> Teal --}}
                <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#1a336e] via-[#0284c7] to-[#0d9488]"></div>

                {{-- Header Kartu --}}
                <div class="pt-2 flex flex-col items-center">
                    <img id="general-qr-logo-img"
                         src="{{ asset('images/logo.png') }}"
                         alt="Logo PT Len Railway Systems"
                         class="h-8 w-auto object-contain mb-1.5">
                    <span class="text-xs font-black text-[#1a336e] tracking-tight uppercase">
                        PT Len Railway Systems
                    </span>
                    <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                        Survei Kepuasan Pelanggan
                    </span>
                </div>

                {{-- Kotak Identitas Biru Lembut --}}
                <div class="bg-sky-50/70 rounded-2xl p-3 border border-sky-200/80">
                    <span class="block text-xs font-extrabold text-slate-800 line-clamp-2">
                        Survei Kepuasan Umum
                    </span>
                </div>

                {{-- Wadah QR Code Berbingkai Putus-Putus --}}
                <div class="flex items-center justify-center p-3 bg-white rounded-2xl border border-dashed border-sky-300 shadow-inner mx-auto w-fit">
                    <div id="general-qr-canvas" class="flex items-center justify-center">
                        {{-- QR Code Umum di-render oleh QRCode.js --}}
                    </div>
                </div>

                {{-- Footer Kartu --}}
                <div class="space-y-1">
                    <p class="text-[10px] font-mono text-slate-600 break-words" id="general-card-preview-url"></p>
                    <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-50 text-teal-700 border border-teal-200/80">
                        Semua Kategori
                    </span>
                    <div class="text-[11px] font-bold text-slate-600">
                        Pengisian Mandiri
                    </div>
                </div>

                <p class="text-[10px] text-slate-400 leading-tight pt-2 border-t border-slate-100">
                    Arahkan kamera smartphone ke QR Code ini untuk membuka formulir evaluasi kepuasan secara instan.
                </p>
            </div>

            <div class="mt-3 text-center">
                <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                    <svg class="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 18h6m-5 3h4m-5-6a6 6 0 1112 0c0 2-1 3-2.5 4H9.5C8 18 7 17 7 15a6 6 0 016-6"/>
                    </svg>
                    Tips: Klik "Unduh Kartu QR (PNG)" untuk mencetak kartu fisik survei umum tanpa nomor kontrak.
                </span>
            </div>
        </div>

    </div>
    </section>

    {{-- PEMBATAS VISUAL ANTARA SURVEI UMUM DAN SURVEI KHUSUS PROYEK --}}
    <div class="relative flex items-center py-1" role="separator" aria-label="Batas antara Survei Umum dan Survei Khusus Proyek">
        <div class="flex-grow border-t-2 border-dashed border-slate-300/90"></div>
        <div class="flex-grow border-t-2 border-dashed border-slate-300/90"></div>
    </div>

    {{-- 2. BAGIAN 2: SURVEI KHUSUS PROYEK (BERDASARKAN KONTRAK & PERSONEL) --}}
    <section id="section-qr-project-group"
             aria-labelledby="heading-qr-project-group"
             class="rounded-2xl bg-slate-100/70 border border-slate-200/90 p-4 md:p-5 space-y-4 shadow-2xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider  bg-[#003B73] text-white">
                <h2 id="heading-qr-general-group" class="text-sm font-extrabold tracking-tight">
                    Survei Proyek &bull; tautan spesifik
                </h2>
            </span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {{-- KOLOM KIRI (7 Kolom): Formulir Parameter Tautan --}}
        <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-5">
            <div class="border-b border-slate-100 pb-3">
                <h3 class="text-sm font-extrabold text-slate-800">
                    Parameter Kuesioner
                </h3>
                <p class="text-xs text-slate-400 mt-0.5">
                    Tentukan proyek tujuan dan personel pendamping yang bertugas.
                </p>
            </div>

            <div class="space-y-4 text-xs">
                {{-- 1. Identitas Proyek --}}
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div class="sm:col-span-2">
                    <label for="qr-input-project" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                        Nama Proyek <span class="text-rose-500">*</span>
                    </label>
                    <input type="text"
                           id="qr-input-project"
                           list="qr-project-suggestions"
                           oninput="onQrParameterChange()"
                           placeholder="Ketik nama proyek"
                           autocomplete="off"
                           class="w-full min-w-0 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all">
                    <datalist id="qr-project-suggestions">
                        {{-- Saran proyek diisi dari lrs_projects_data --}}
                    </datalist>
                    </div>

                    <div>
                        <label for="qr-input-contract" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                            Nomor Kontrak / SPK <span class="text-rose-500">*</span>
                        </label>
                        <input type="text"
                               id="qr-input-contract"
                               oninput="onQrParameterChange()"
                               placeholder="Contoh: LRS/SPK/2026-001"
                               autocomplete="off"
                               class="w-full min-w-0 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all">
                    </div>

                    <div>
                        <label for="qr-input-client" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                            Nama Klien / Instansi <span class="font-medium normal-case text-slate-400">(Opsional)</span>
                        </label>
                        <input type="text"
                               id="qr-input-client"
                               oninput="onQrParameterChange()"
                               placeholder="Nama instansi klien"
                               autocomplete="organization"
                               class="w-full min-w-0 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all">
                    </div>

                    <div class="sm:col-span-2">
                        <label for="qr-input-personnel" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                            PIC Pendamping <span class="font-medium normal-case text-slate-400">(Opsional)</span>
                        </label>
                        <input type="text"
                               id="qr-input-personnel"
                               list="qr-personnel-suggestions"
                               oninput="onQrParameterChange()"
                               placeholder="Ketik nama PIC pendamping"
                               autocomplete="off"
                               class="w-full min-w-0 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all">
                        <datalist id="qr-personnel-suggestions">
                            {{-- Saran personel diisi dari lrs_personnel_data --}}
                        </datalist>
                    </div>
                </div>

                <label class="inline-flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 cursor-pointer">
                    <input type="checkbox"
                           id="qr-save-project-master"
                           data-permission="projects.manage"
                           data-permission-mode="disable"
                           class="mt-0.5 rounded border-slate-300 text-[#003B73] focus:ring-blue-100">
                    <span class="min-w-0">
                        <span class="block font-bold text-slate-700">Simpan juga ke Master Proyek</span>
                        <span class="block text-[11px] text-slate-400 mt-0.5">Opsional; tanpa centang, QR hanya disimpan ke riwayat tautan.</span>
                    </span>
                </label>

                {{-- 3. Pilih Kategori Survei --}}
                <div>
                    <label class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                        Lingkup / Kategori Kuesioner
                    </label>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white cursor-pointer transition-all">
                            <input type="radio" name="qr_category" value="all" checked onchange="onQrParameterChange()" class="text-[#003B73] focus:ring-0">
                            <span class="font-bold text-slate-700 text-xs">Semua Kategori (Klien Bebas Pilih)</span>
                        </label>
                        <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white cursor-pointer transition-all">
                            <input type="radio" name="qr_category" value="A" onchange="onQrParameterChange()" class="text-[#003B73] focus:ring-0">
                            <span class="font-bold text-slate-700 text-xs">Kategori Layanan & Dukungan</span>
                        </label>
                        <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white cursor-pointer transition-all">
                            <input type="radio" name="qr_category" value="B" onchange="onQrParameterChange()" class="text-[#003B73] focus:ring-0">
                            <span class="font-bold text-slate-700 text-xs">Kategori Pelaksanaan Proyek</span>
                        </label>
                        <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white cursor-pointer transition-all">
                            <input type="radio" name="qr_category" value="C" onchange="onQrParameterChange()" class="text-[#003B73] focus:ring-0">
                            <span class="font-bold text-slate-700 text-xs">Kategori Masa Pemeliharaan</span>
                        </label>
                    </div>
                </div>

                {{-- 3B. Masa Berlaku Tautan & QR Code --}}
                <div>
                    <label for="qr-input-expiry-preset" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                        Masa Berlaku Tautan &amp; QR
                    </label>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div class="relative min-w-0">
                            <select id="qr-input-expiry-preset"
                                    onchange="onQrExpiryPresetChange()"
                                    class="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 pr-8 font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer">
                                <option value="15m">15 Menit</option>
                                <option value="1h">1 Jam</option>
                                <option value="24h">24 Jam (1 Hari)</option>
                                <option value="7d" selected>7 Hari</option>
                                <option value="30d">30 Hari</option>
                                <option value="custom">Tanggal &amp; Jam Kustom</option>
                                <option value="never">Permanen (Tanpa Batas)</option>
                            </select>
                            <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                        <div id="qr-custom-expiry-wrapper" class="hidden min-w-0">
                            <label for="qr-input-expiry-custom" class="sr-only">Tanggal dan Jam Kedaluwarsa Kustom</label>
                            <input type="datetime-local"
                                   id="qr-input-expiry-custom"
                                   onchange="onQrParameterChange()"
                                   class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100">
                        </div>
                    </div>
                    <p class="text-[11px] text-slate-400 mt-1">
                        Tautan otomatis ditolak pada portal klien setelah melewati batas waktu atau dicabut oleh administrator.
                    </p>
                </div>

                {{-- Aktivasi kartu harus berhasil sebelum tautan dapat dibagikan. --}}
                <div class="rounded-xl border border-blue-200 bg-blue-50/70 p-3 space-y-2">
                    <p class="text-[10px] font-extrabold uppercase tracking-wide text-blue-800">
                        Langkah 1 · Aktifkan Kartu
                    </p>
                    <button type="button"
                            id="btn-activate-qr-card"
                            onclick="saveQrToHistory()"
                            data-permission="qr.create"
                            data-permission-mode="disable"
                            class="px-4 py-2.5 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-bold text-xs shadow-sm shadow-[#003B73]/20 hover:shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#003B73]">
                        <span id="txt-activate-qr-card">Aktifkan Kartu</span>
                    </button>
                    <p id="qr-card-activation-status" role="status" aria-live="polite" class="text-[11px] text-blue-900">
                        Tekan Aktifkan Kartu untuk menyimpan dan mengaktifkan tautan pada Portal Klien.
                    </p>
                </div>

                {{-- Langkah 2: tautan dan aksi dibuka setelah sinkronisasi berhasil. --}}
                <div class="space-y-2">
                    <label for="qr-output-url" class="block font-bold text-slate-700 uppercase tracking-wide text-[11px]">
                        Langkah 2 · Tautan Aktif
                    </label>
                    <div class="flex items-center gap-2">
                        <input type="text"
                               id="qr-output-url"
                               readonly
                               disabled
                               aria-describedby="qr-card-activation-status"
                               placeholder="Aktifkan kartu untuk membuka tautan"
                               class="flex-1 min-w-0 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700 select-all cursor-text focus:outline-none disabled:cursor-not-allowed disabled:opacity-60">
                        <button type="button"
                                id="btn-copy-qr-url"
                                onclick="copyQrSurveyUrl()"
                                title="Salin Tautan ke Clipboard"
                                disabled
                                aria-describedby="qr-card-activation-status"
                                class="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50">
                            <span>Salin Tautan</span>
                        </button>
                    </div>
                </div>

                <div class="flex flex-wrap items-center gap-2.5">
                    <button type="button"
                            id="btn-download-qr-card"
                            onclick="downloadQrCardPng()"
                            disabled
                            aria-describedby="qr-card-activation-status"
                            class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm shadow-emerald-600/20 hover:shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-emerald-600">
                        <span>3. Unduh Kartu QR (PNG)</span>
                    </button>
                    <button type="button"
                            id="btn-preview-qr-card"
                            onclick="openQrSurveyPreview()"
                            disabled
                            aria-describedby="qr-card-activation-status"
                            class="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50">
                        <span>4. Buka Pratinjau</span>
                    </button>
                </div>
            </div>
        </div>

        {{-- KOLOM KANAN (5 Kolom): Pratinjau Kartu QR Siap Cetak --}}
        <div class="lg:col-span-5 flex flex-col items-center">
            {{-- Kartu Cetak Fisik --}}
            <div id="qr-print-card"
                 class="w-full max-w-[360px] bg-white rounded-3xl border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.08)] p-6 text-center space-y-4 relative overflow-hidden transition-transform duration-300">
                {{-- Aksen Triwarna Khas Len --}}
                <div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F]"></div>

                {{-- Header Kartu --}}
                <div class="pt-2 flex flex-col items-center">
                    <img src="{{ asset('images/logo.png') }}"
                         alt="Logo PT Len Railway Systems"
                         class="h-8 w-auto object-contain mb-1.5">
                    <span class="text-xs font-black text-[#003B73] tracking-tight uppercase">
                        PT Len Railway Systems
                    </span>
                    <span class="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                        Survei Kepuasan Pelanggan
                    </span>
                </div>

                {{-- Detail Proyek --}}
                <div class="bg-slate-50/90 rounded-2xl p-3 border border-slate-200/70">
                    <span id="card-preview-project" class="block text-xs font-extrabold text-slate-800 line-clamp-2">
                        Nama Proyek
                    </span>
                    <span id="card-preview-contract" class="block text-[10px] font-mono text-slate-400 mt-0.5">
                        Nomor Kontrak / SPK
                    </span>
                    <span class="mt-1 block text-[10px] font-mono text-slate-400">
                        ID QR: <span id="card-preview-qr-id" class="font-bold text-slate-600">QR-2026-001</span>
                    </span>
                    <span id="card-preview-client" class="block text-[10px] text-slate-500 mt-1 break-words"></span>
                </div>

                {{-- Wadah QR Code Canvas --}}
                <div class="flex items-center justify-center p-3 bg-white rounded-2xl border border-slate-200 shadow-inner mx-auto w-fit">
                    <div id="qrcode-canvas-container" class="flex items-center justify-center">
                        {{-- QR Code di-render oleh QRCode.js --}}
                    </div>
                </div>

                {{-- Kategori & Personel Pendamping --}}
                <div class="space-y-1">
                    <span id="card-preview-category" class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-[#003B73] border border-blue-100">
                        Semua Kategori Layanan
                    </span>
                    <div class="text-[11px] text-slate-500">
                        Pendamping: <strong id="card-preview-personnel" class="text-slate-700">Ir. Dwi Suryanto</strong>
                    </div>
                    <div class="pt-0.5">
                        <span id="card-preview-expiry" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200/80">
                            Berlaku: 7 Hari
                        </span>
                    </div>
                </div>

                <div class="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left">
                    <span class="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500">URL Tautan Lengkap</span>
                    <p id="card-preview-url" class="mt-1 break-words text-[10px] leading-relaxed font-mono text-slate-700"></p>
                </div>

                {{-- Instruksi Singkat Klien --}}
                <p class="text-[10px] text-slate-400 leading-tight pt-2 border-t border-slate-100">
                    Arahkan kamera smartphone ke QR Code ini untuk membuka formulir evaluasi kepuasan secara instan.
                </p>
            </div>

        </div>

    </div>
    </section>

    </div>{{-- Akhir #panel-qr-generator --}}

    {{-- =====================================================================
         TAB 2 PANEL: Monitoring & QR AKTIF (STATISTIK + TABEL + PAGINATION)
         ===================================================================== --}}
    <div id="panel-qr-history"
         role="tabpanel"
         aria-labelledby="tab-btn-qr-history"
         class="hidden opacity-0 transition-opacity duration-200">

    {{-- 3. RINGKASAN STATISTIK PELACAKAN & TABEL RIWAYAT TAUTAN & QR AKTIF --}}
    <div class="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden space-y-5 p-5 md:p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
            <div>
                <h3 class="text-sm md:text-base font-extrabold text-slate-800 tracking-tight">
                    Status Kartu QR Berjalan & Realisasi Pengisian per Proyek
                </h3>
                <p class="text-xs text-slate-500 mt-0.5">
                    Pantau status pemindaian tautan QR, aktivitas buka, tingkat konversi selesai kirim, dan perangkat klien secara real-time.
                </p>
            </div>
            <div class="flex items-center gap-2 self-start sm:self-auto">
                <span id="qr-history-count-badge" class="text-xs font-extrabold px-3 py-1 rounded-full bg-blue-50 text-[#003B73] border border-blue-200/80">
                    0 Tautan
                </span>
            </div>
        </div>

        {{-- Mini KPI Bar Statistik Pelacakan QR --}}
        <div id="qr-tracking-kpi-bar" class="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div class="bg-slate-50/90 rounded-xl p-3.5 border border-slate-200/80 shadow-2xs flex items-start justify-between gap-2">
                <div>
                    <span class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Tautan Aktif</span>
                    <span id="qr-kpi-total-links" class="text-lg md:text-xl font-black text-[#003B73] mt-0.5 block tabular-nums">0</span>
                    <span class="block text-[10px] text-slate-400">Termasuk tautan umum</span>
                </div>
                <div class="w-8 h-8 rounded-lg bg-blue-100/70 text-[#003B73] flex items-center justify-center shrink-0">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                </div>
            </div>
            <div class="bg-slate-50/90 rounded-xl p-3.5 border border-slate-200/80 shadow-2xs flex items-start justify-between gap-2">
                <div>
                    <span class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Dibuka / Dipindai</span>
                    <span id="qr-kpi-total-opened" class="text-lg md:text-xl font-black text-sky-700 mt-0.5 block tabular-nums">0x</span>
                    <span class="block text-[10px] text-slate-400">Akumulasi kunjungan</span>
                </div>
                <div class="w-8 h-8 rounded-lg bg-sky-100/80 text-sky-700 flex items-center justify-center shrink-0">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                </div>
            </div>
            <div class="bg-slate-50/90 rounded-xl p-3.5 border border-slate-200/80 shadow-2xs flex items-start justify-between gap-2">
                <div>
                    <span class="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total Selesai Diisi</span>
                    <span id="qr-kpi-total-submitted" class="text-lg md:text-xl font-black text-emerald-600 mt-0.5 block tabular-nums">0x</span>
                    <span class="block text-[10px] text-slate-400">Survei terkirim</span>
                </div>
                <div class="w-8 h-8 rounded-lg bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
            </div>
            <div class="bg-gradient-to-br from-blue-50/90 via-white to-emerald-50/60 rounded-xl p-3.5 border border-[#003B73]/25 shadow-2xs flex items-start justify-between gap-2">
                <div>
                    <span class="block text-[10px] font-extrabold text-[#003B73] uppercase tracking-wider">Tingkat Konversi (%)</span>
                    <span id="qr-kpi-conversion-rate" class="text-lg md:text-xl font-black text-[#003B73] mt-0.5 block tabular-nums">0.0%</span>
                    <span class="block text-[10px] text-slate-500">Rasio selesai vs dibuka</span>
                </div>
                <div class="w-8 h-8 rounded-lg bg-[#003B73]/10 text-[#003B73] flex items-center justify-center shrink-0">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                </div>
            </div>
        </div>

        {{-- Toolbar Pencarian, Filter Status & Urutan Riwayat QR --}}
        <div id="qr-history-toolbar" class="@container bg-slate-50/70 rounded-xl border border-slate-200/80 p-3.5">
            <div class="grid grid-cols-1 @xl:grid-cols-2 @5xl:grid-cols-12 gap-3 items-center">
                {{-- Pencarian --}}
                <div class="relative w-full min-w-0 @xl:col-span-1 @5xl:col-span-4">
                    <label for="filter-qr-search" class="sr-only">Cari kode QR, proyek, kontrak, atau personel</label>
                    <input type="text"
                           id="filter-qr-search"
                           oninput="onQrHistoryFilterChange()"
                           placeholder="Cari kode QR, proyek, personel..."
                           class="w-full min-w-0 bg-white border border-slate-200/90 rounded-xl pl-10 pr-3 h-10 text-sm font-semibold text-slate-700 placeholder-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#003B73] transition-all">
                    <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                    </svg>
                </div>

                {{-- Filter Status Pelacakan --}}
                <div class="relative w-full min-w-0 @xl:col-span-1 @5xl:col-span-3">
                    <label for="filter-qr-status" class="sr-only">Filter Status Pelacakan QR</label>
                    <select id="filter-qr-status"
                            onchange="onQrHistoryFilterChange()"
                            class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                        <option value="all">Semua Status</option>
                        <option value="active_link">Masa Berlaku: Aktif</option>
                        <option value="expired_link">Masa Berlaku: Kedaluwarsa</option>
                        <option value="revoked_link">Masa Berlaku: Dicabut</option>
                        <option value="submitted">Pelacakan: Sudah Diisi</option>
                        <option value="opened">Pelacakan: Sudah Dibuka</option>
                        <option value="unopened">Pelacakan: Belum Dibuka</option>
                    </select>
                    <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>

                {{-- Filter Perangkat Terakhir --}}
                <div class="relative w-full min-w-0 @xl:col-span-1 @5xl:col-span-2">
                    <label for="filter-qr-device" class="sr-only">Filter Perangkat Terakhir</label>
                    <select id="filter-qr-device"
                            onchange="onQrHistoryFilterChange()"
                            class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                        <option value="all">Semua Perangkat</option>
                        <option value="Smartphone">Smartphone</option>
                        <option value="Tablet">Tablet</option>
                        <option value="Desktop">Desktop</option>
                    </select>
                    <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>

                {{-- Urutan --}}
                <div class="relative w-full min-w-0 @xl:col-span-1 @5xl:col-span-3">
                    <label for="filter-qr-sort" class="sr-only">Urutkan Riwayat QR</label>
                    <select id="filter-qr-sort"
                            onchange="onQrHistoryFilterChange()"
                            class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                        <option value="recent_activity">Urutkan: Aktivitas Terbaru</option>
                        <option value="conversion_desc">Urutkan: Konversi Tertinggi</option>
                        <option value="opened_desc">Urutkan: Terbanyak Dibuka</option>
                        <option value="newest_created">Urutkan: Terbaru Dibuat</option>
                    </select>
                    <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>

            {{-- Reset Filter (ditampilkan saat ada filter aktif) --}}
            <div class="flex justify-end">
                <button type="button"
                        id="btn-reset-qr-filter"
                        onclick="resetQrHistoryFilters()"
                        class="hidden [&:not(.hidden)]:inline-flex mt-3 w-full @xl:w-auto whitespace-nowrap items-center justify-center gap-1.5 h-10 px-4 rounded-xl text-sm font-bold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    <span>Reset Filter</span>
                </button>
            </div>
        </div>

        {{-- Tabel Desktop / Tablet --}}
        <div class="@container min-w-0">
        <div class="hidden @5xl:block overflow-x-auto rounded-xl border border-slate-200/80 shadow-2xs">
            <table id="table-qr-history" class="w-full min-w-[960px] table-fixed text-left border-collapse text-xs">
                <colgroup>
                    <col class="w-[24%]">
                    <col class="w-[14%]">
                    <col class="w-[13%]">
                    <col class="w-[17%]">
                    <col class="w-[15%]">
                    <col class="w-[17%]">
                </colgroup>
                <thead>
                    <tr class="bg-slate-50/95 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider border-b border-slate-200/80">
                        <th class="py-3.5 px-4">Kode QR &amp; Proyek</th>
                        <th class="py-3.5 px-4">Masa Berlaku</th>
                        <th class="py-3.5 px-4">Status Pelacakan</th>
                        <th class="py-3.5 px-4">Aktivitas &amp; Konversi</th>
                        <th class="py-3.5 px-4">Terakhir Dibuka &amp; Perangkat</th>
                        <th class="py-3.5 px-2 text-center">Aksi</th>
                    </tr>
                </thead>
                <tbody id="table-qr-history-body" class="divide-y divide-slate-100 text-slate-700 bg-white">
                    {{-- Diisi secara dinamis --}}
                </tbody>
            </table>
        </div>

        {{-- Tampilan Kartu Responsif Mobile (< md) --}}
        <div id="mobile-qr-history-list" class="grid min-w-0 grid-cols-1 gap-3 @5xl:hidden">
            {{-- Diisi secara dinamis untuk layar smartphone --}}
        </div>
        </div>

        {{-- Empty State --}}
        <div id="table-qr-empty" class="hidden py-10 px-4 text-center text-slate-400 rounded-xl border border-dashed border-slate-200 bg-slate-50/40">
            <div class="w-11 h-11 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-2.5">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </div>
            <p id="table-qr-empty-title" class="text-sm font-bold text-slate-600">Belum ada riwayat QR Code tersimpan.</p>
            <p id="table-qr-empty-desc" class="text-xs text-slate-400 mt-1">Silakan atur parameter di atas dan klik "Simpan ke Riwayat", atau sesuaikan filter pencarian Anda.</p>
        </div>

        {{-- Footer Pagination Riwayat QR --}}
        <div id="qr-history-pagination-bar" class="px-4 py-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div class="flex flex-wrap items-center gap-3">
                <span id="qr-history-pagination-info" class="font-semibold text-slate-600">
                    Menampilkan 0–0 dari 0 tautan
                </span>
                <div class="flex items-center gap-1.5">
                    <label for="qr-history-per-page" class="text-slate-500 font-medium">Tampilkan:</label>
                    <select id="qr-history-per-page"
                            onchange="onQrHistoryPerPageChange()"
                            class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                        <option value="5" selected>5</option>
                        <option value="10">10</option>
                        <option value="25">25</option>
                    </select>
                </div>
            </div>
            <div id="qr-history-pagination-controls" class="flex items-center gap-1.5 flex-wrap"></div>
        </div>
    </div>

    </div>{{-- Akhir #panel-qr-history --}}

    <div id="panel-qr-monitoring"
         role="tabpanel"
         aria-labelledby="tab-btn-qr-monitoring"
         class="hidden opacity-0 transition-opacity duration-200">
        <section class="@container min-w-0 rounded-2xl border border-sky-200/80 bg-gradient-to-br from-sky-50/60 via-white to-blue-50/40 p-4 sm:p-5 space-y-4"
                 aria-labelledby="qr-running-monitoring-title">
            <div class="grid grid-cols-1 @2xl:grid-cols-12 items-start @2xl:items-center gap-3">
                <div class="min-w-0 @2xl:col-span-8">
                    <h3 id="qr-running-monitoring-title" class="text-sm md:text-base font-extrabold text-slate-800">
                        Status Kartu QR Berjalan &amp; Realisasi Pengisian per Proyek
                    </h3>
                    <p class="mt-1 text-xs leading-relaxed text-slate-500">
                        Pantau kartu QR proyek, kunjungan, pengisian, dan kuota minimum tiga responden dari data browser.
                    </p>
                </div>
                <div class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 @2xl:col-span-4 @2xl:justify-self-end">
                    <label class="sr-only" for="qr-running-filter">Filter status kartu QR berjalan</label>
                    <select id="qr-running-filter"
                            onchange="onQrRunningFilterChange()"
                            class="min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100">
                        <option value="active">Aktif</option>
                        <option value="all">Semua</option>
                        <option value="expired">Kedaluwarsa</option>
                    </select>
                    <span id="qr-running-count" class="whitespace-nowrap rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-extrabold text-[#003B73]">0 Kartu</span>
                </div>
            </div>

            <div class="hidden md:block overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table class="w-full min-w-[980px] text-left text-xs">
                    <thead>
                        <tr class="border-b border-slate-200 bg-slate-50 text-[10px] font-extrabold uppercase tracking-wide text-slate-600">
                            <th class="px-3 py-3">ID Kartu &amp; Short URL</th>
                            <th class="px-3 py-3">Nama Proyek (Master Proyek)</th>
                            <th class="px-3 py-3">Kategori Survei</th>
                            <th class="px-3 py-3">Realisasi Pengisian &amp; Kuota</th>
                            <th class="px-3 py-3 text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="qr-running-table-body" class="divide-y divide-slate-100 text-slate-700"></tbody>
                </table>
            </div>
            <div id="qr-running-mobile-list" class="md:hidden grid grid-cols-1 @xl:grid-cols-2 gap-3"></div>
            <div id="qr-running-empty" class="hidden rounded-xl border border-dashed border-slate-200 bg-white/80 px-4 py-8 text-center text-xs text-slate-500">
                Belum ada kartu QR proyek yang sesuai filter.
            </div>
        </section>
    </div>{{-- Akhir #panel-qr-monitoring --}}

    <div id="qr-respondents-modal"
         class="fixed inset-0 z-[70] hidden items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
         role="dialog"
         aria-modal="true"
         aria-labelledby="qr-respondents-title">
        <div class="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div class="flex items-start justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-4">
                <div class="min-w-0">
                    <h3 id="qr-respondents-title" class="text-sm font-extrabold text-slate-800">Responden Survei</h3>
                    <p id="qr-respondents-subtitle" class="mt-1 truncate text-xs text-slate-500"></p>
                </div>
                <button type="button"
                        onclick="closeQrProjectRespondents()"
                        aria-label="Tutup daftar responden"
                        class="rounded-lg p-2 text-slate-500 hover:bg-slate-200">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <div id="qr-respondents-list" class="min-h-0 overflow-y-auto p-4"></div>
        </div>
    </div>

    {{-- MODAL PENGATURAN MASA BERLAKU / PENCABUTAN TAUTAN QR --}}
    <div id="qrLifecycleModal"
         class="fixed inset-0 z-[60] hidden items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
         role="dialog"
         aria-modal="true"
         aria-labelledby="qr-lifecycle-modal-title">
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
            <div class="h-1 w-full bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F]"></div>
            <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/80">
                <div class="min-w-0">
                    <span id="qr-lifecycle-modal-id" class="inline-block px-2 py-0.5 rounded bg-[#003B73] text-white font-mono text-[10px] font-black mb-1">QR-2026-001</span>
                    <h3 id="qr-lifecycle-modal-title" class="text-sm font-extrabold text-slate-800 truncate">Perpanjang Masa Berlaku Tautan</h3>
                </div>
                <button type="button"
                        onclick="closeQrLifecycleModal()"
                        aria-label="Tutup Modal Masa Berlaku QR"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <form id="form-qr-lifecycle" onsubmit="submitQrLifecycleForm(event)" class="p-5 space-y-4 text-xs">
                <input type="hidden" id="qr-lifecycle-target-id" value="">
                <input type="hidden" id="qr-lifecycle-mode" value="extend">

                <div id="qr-lifecycle-extend-fields" class="space-y-3">
                    <div>
                        <label for="qr-lifecycle-preset" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                            Durasi Perpanjangan Baru
                        </label>
                        <select id="qr-lifecycle-preset"
                                onchange="onQrLifecyclePresetChange()"
                                class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            <option value="15m">15 Menit dari Sekarang</option>
                            <option value="1h">1 Jam dari Sekarang</option>
                            <option value="24h">24 Jam (1 Hari) dari Sekarang</option>
                            <option value="7d" selected>7 Hari dari Sekarang</option>
                            <option value="30d">30 Hari dari Sekarang</option>
                            <option value="custom">Tanggal &amp; Jam Kustom</option>
                            <option value="never">Permanen (Tanpa Batas Waktu)</option>
                        </select>
                    </div>
                    <div id="qr-lifecycle-custom-wrap" class="hidden">
                        <label for="qr-lifecycle-custom-dt" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                            Tanggal &amp; Jam Kedaluwarsa Baru
                        </label>
                        <input type="datetime-local"
                               id="qr-lifecycle-custom-dt"
                               class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100">
                    </div>
                </div>

                <div id="qr-lifecycle-revoke-fields" class="hidden space-y-3">
                    <div class="rounded-xl bg-rose-50 border border-rose-200 p-3 text-rose-800 text-[11px] leading-relaxed font-medium">
                        Mencabut tautan akan segera memblokir akses formulir survei bagi seluruh klien yang memindai QR Code ini.
                    </div>
                    <div>
                        <label for="qr-lifecycle-revoke-reason" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                            Alasan Pencabutan Tautan <span class="text-rose-500">*</span>
                        </label>
                        <textarea id="qr-lifecycle-revoke-reason"
                                  rows="3"
                                  placeholder="Contoh: Kontrak proyek telah berakhir / tautan diganti versi terbaru..."
                                  class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-100"></textarea>
                    </div>
                </div>

                <div class="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                    <button type="button"
                            onclick="closeQrLifecycleModal()"
                            class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer">
                        Batal
                    </button>
                    <button type="submit"
                            id="btn-qr-lifecycle-submit"
                            class="px-4 py-2 rounded-xl text-xs font-extrabold bg-[#003B73] hover:bg-[#002B54] text-white shadow-sm transition-all cursor-pointer">
                        Simpan Perubahan
                    </button>
                </div>
            </form>
        </div>
    </div>

</div>
