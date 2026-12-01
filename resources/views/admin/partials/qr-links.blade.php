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

        {{-- Segmented Tab Switcher (2 Tab: Generator vs Riwayat & Pelacakan) --}}
        <div role="tablist"
             aria-label="Navigasi Sub-Menu QR dan Tautan"
             class="inline-flex items-center p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80 shadow-2xs self-start md:self-auto shrink-0">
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
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span>Riwayat Tautan &amp; QR Aktif</span>
                <span id="qr-tab-count-badge" class="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-slate-200/80 text-slate-700 tabular-nums">
                    0
                </span>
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
                               value="{{ url('/form?mode=general&qr_id=QR-GENERAL') }}"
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
                   href="{{ url('/form?mode=general&qr_id=QR-GENERAL') }}"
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
                <span class="text-[11px] font-semibold text-slate-400">
                    💡 Tips: Klik "Unduh Kartu QR (PNG)" untuk mencetak kartu fisik survei umum tanpa nomor kontrak.
                </span>
            </div>
        </div>

    </div>
    </section>

    {{-- PEMBATAS VISUAL ANTARA SURVEI UMUM DAN SURVEI KHUSUS PROYEK --}}
    <div class="relative flex items-center py-1" role="separator" aria-label="Batas antara Survei Umum dan Survei Khusus Proyek">
        <div class="flex-grow border-t-2 border-dashed border-slate-300/90"></div>
        <!-- <span class="mx-4 shrink-0 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 shadow-2xs text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
            <span class="w-2 h-2 rounded-full bg-sky-500"></span>
            <span>Survei Umum</span>
            <span class="text-slate-300">/</span>
            <span class="w-2 h-2 rounded-full bg-[#003B73]"></span>
            <span class="text-[#003B73]">Survei Khusus Proyek</span>
        </span> -->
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
                {{-- 1. Pilih Proyek --}}
                <div>
                    <label for="qr-input-project" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                        Proyek Pekerjaan LRS <span class="text-rose-500">*</span>
                    </label>
                    <div class="relative">
                        <select id="qr-input-project"
                                onchange="onQrParameterChange()"
                                class="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 pr-8 font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer">
                            {{-- Diisi secara dinamis dari lrs_projects_data --}}
                        </select>
                        <div class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">▼</div>
                    </div>
                </div>

                {{-- 2. Pilih Personel Pendamping --}}
                <div>
                    <label for="qr-input-personnel" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                        Personel Pendamping Lapangan <span class="text-rose-500">*</span>
                    </label>
                    <div class="relative">
                        <select id="qr-input-personnel"
                                onchange="onQrParameterChange()"
                                class="w-full appearance-none bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 pr-8 font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer">
                            {{-- Diisi secara dinamis dari lrs_personnel_data --}}
                        </select>
                        <div class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">▼</div>
                    </div>
                </div>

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
                            <span class="font-bold text-slate-700 text-xs">Kategori A · Layanan & Dukungan</span>
                        </label>
                        <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white cursor-pointer transition-all">
                            <input type="radio" name="qr_category" value="B" onchange="onQrParameterChange()" class="text-[#003B73] focus:ring-0">
                            <span class="font-bold text-slate-700 text-xs">Kategori B · Pelaksanaan Proyek</span>
                        </label>
                        <label class="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white cursor-pointer transition-all">
                            <input type="radio" name="qr_category" value="C" onchange="onQrParameterChange()" class="text-[#003B73] focus:ring-0">
                            <span class="font-bold text-slate-700 text-xs">Kategori C · Masa Pemeliharaan</span>
                        </label>
                    </div>
                </div>

                {{-- 4. Tampilan URL Hasil Generate --}}
                <div>
                    <label for="qr-output-url" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                        Tautan Survei yang Dihasilkan
                    </label>
                    <div class="flex items-center gap-2">
                        <input type="text"
                               id="qr-output-url"
                               readonly
                               class="flex-1 bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700 select-all cursor-text focus:outline-none">
                        <button type="button"
                                onclick="copyQrSurveyUrl()"
                                title="Salin Tautan ke Clipboard"
                                class="px-3.5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer">
                            <span>Salin</span>
                        </button>
                    </div>
                </div>

                {{-- Tombol Aksi Tautan --}}
                <div class="pt-2 flex flex-wrap items-center gap-2.5">
                    <button type="button"
                            onclick="saveQrToHistory()"
                            class="px-4 py-2.5 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-bold text-xs shadow-sm shadow-[#003B73]/20 hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                        <span>Simpan ke Riwayat</span>
                    </button>
                    <button type="button"
                            onclick="downloadQrCardPng()"
                            class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm shadow-emerald-600/20 hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                        <span>Unduh Kartu QR (PNG)</span>
                    </button>
                    <button type="button"
                            onclick="openQrSurveyPreview()"
                            class="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors flex items-center gap-1.5 cursor-pointer">
                        <span>Buka Pratinjau</span>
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
                        Kereta Cepat Jakarta-Bandung
                    </span>
                    <span id="card-preview-contract" class="block text-[10px] font-mono text-slate-400 mt-0.5">
                        CTR-LRS-2025-001
                    </span>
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
                </div>

                {{-- Instruksi Singkat Klien --}}
                <p class="text-[10px] text-slate-400 leading-tight pt-2 border-t border-slate-100">
                    Arahkan kamera smartphone ke QR Code ini untuk membuka formulir evaluasi kepuasan secara instan.
                </p>
            </div>

            <div class="mt-3 text-center">
                <span class="text-[11px] font-semibold text-slate-400">
                    💡 Tips: Klik "Unduh Kartu QR (PNG)" untuk mencetak kartu fisik atau dilampirkan pada laporan.
                </span>
            </div>
        </div>

    </div>
    </section>

    </div>{{-- Akhir #panel-qr-generator --}}

    {{-- =====================================================================
         TAB 2 PANEL: RIWAYAT TAUTAN & QR AKTIF (STATISTIK + TABEL + PAGINATION)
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
                    Riwayat Tautan &amp; QR Aktif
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
                        <option value="submitted">Sudah Diisi</option>
                        <option value="opened">Sudah Dibuka (Belum Submit)</option>
                        <option value="unopened">Belum Dibuka</option>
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
        <div class="hidden md:block overflow-x-auto rounded-xl border border-slate-200/80 shadow-2xs">
            <table id="table-qr-history" class="w-full text-left border-collapse text-xs">
                <thead>
                    <tr class="bg-slate-50/95 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider border-b border-slate-200/80">
                        <th class="py-3.5 px-4">Kode QR &amp; Proyek</th>
                        <th class="py-3.5 px-4">Status Pelacakan</th>
                        <th class="py-3.5 px-4">Aktivitas &amp; Konversi</th>
                        <th class="py-3.5 px-4">Terakhir Dibuka &amp; Perangkat</th>
                        <th class="py-3.5 px-4 text-center">Aksi</th>
                    </tr>
                </thead>
                <tbody id="table-qr-history-body" class="divide-y divide-slate-100 text-slate-700 bg-white">
                    {{-- Diisi secara dinamis --}}
                </tbody>
            </table>
        </div>

        {{-- Tampilan Kartu Responsif Mobile (< md) --}}
        <div id="mobile-qr-history-list" class="md:hidden space-y-3">
            {{-- Diisi secara dinamis untuk layar smartphone --}}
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

</div>
