{{-- =========================================================================
     SECTION 1: RINGKASAN KEPUASAN & LAYANAN
     ========================================================================= --}}
<div id="section-overview" class="admin-section space-y-6">

    {{-- 1. HEADER KONTROL INLINE (DINAMIS & RESPONSIF DI SEMUA UKURAN LAYAR / FOCUS MODE) --}}
    <div class="@container bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-4">
        {{-- Baris 1: Judul & Tombol Ekspor Summary (Excel / PDF) + Modal Laporan Resmi --}}
        <div class="flex flex-col @3xl:flex-row @3xl:items-center @3xl:justify-between gap-3">
            <div class="min-w-0">
                <h1 class="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
                    Ringkasan Kepuasan & Layanan
                </h1>
                <p class="text-xs md:text-sm text-slate-500 mt-0.5">
                    Pantauan kepuasan klien dan progres penanganan keluhan
                </p>
            </div>

            <div class="flex flex-wrap items-center gap-2.5 shrink-0">
                {{-- Tombol Import Excel Terpisah (Survei & Keluhan) --}}
                <button type="button"
                        id="btn-open-excel-import"
                        onclick="window.LrsExcelImport && window.LrsExcelImport.openModal('survey')"
                        data-permission="import.survey,import.complaint"
                        data-permission-mode="disable"
                        class="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2 h-10 px-4 bg-white hover:bg-slate-50 text-[#003B73] border border-slate-200 hover:border-[#003B73]/40 rounded-xl text-sm font-bold transition-all shadow-2xs active:scale-95 focus:outline-none cursor-pointer">
                    <x-ri-upload-2-line class="w-4 h-4 shrink-0" />
                    <span>Import Excel</span>
                </button>
                {{-- Tombol Unduh Laporan Resmi (Modal Rentang Bulan & Tahun) --}}
                <button type="button"
                        id="btn-open-report-overview"
                        onclick="LrsReportGenerator.openModal({ source: 'overview' })"
                        data-permission="reports.export"
                        data-permission-mode="disable"
                        class="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2 h-10 px-4 bg-[#003B73] hover:bg-[#002B54] text-white rounded-xl text-sm font-bold transition-all shadow-sm shadow-[#003B73]/20 hover:shadow-md hover:shadow-[#003B73]/30 active:scale-95 focus:outline-none cursor-pointer">
                    <x-ri-file-chart-line class="w-4 h-4 shrink-0" />
                    <span>Unduh Laporan</span>
                </button>
            </div>
        </div>

        {{-- Baris 2: Kontrol Filter Proyek & Rentang Periode (Tahun, Dari Bulan, Hingga Bulan) --}}
        <div class="grid grid-cols-1 @md:grid-cols-2 @4xl:grid-cols-12 gap-3 items-end pt-3 border-t border-slate-100">
            {{-- Filter Proyek --}}
            <div class="min-w-0 @md:col-span-2 @4xl:col-span-5">
                <label for="filter-overview-project" class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Proyek
                </label>
                <div class="relative w-full min-w-0">
                    <select id="filter-overview-project"
                            onchange="onFilterChange()"
                            class="w-full min-w-0 truncate appearance-none bg-slate-50/90 hover:bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer">
                        <option value="all">Semua Proyek</option>
                        <option value="GENERAL">Survei Umum (Non-Kontrak)</option>
                        <option value="LRT Jakarta Fase 1B">LRT Jakarta Fase 1B</option>
                        <option value="Kereta Cepat Jakarta-Bandung">Kereta Cepat Jakarta-Bandung (Whoosh)</option>
                        <option value="Gardu Traksi Manggarai">Gardu Traksi Manggarai</option>
                        <option value="MRT Jakarta CP106">MRT Jakarta CP106</option>
                        <option value="Elektrifikasi Solo-Yogyakarta">Elektrifikasi Solo-Yogyakarta</option>
                    </select>
                    <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
            </div>

            {{-- Filter Tahun --}}
            <div class="min-w-0 @md:col-span-2 @4xl:col-span-2">
                <label for="filter-overview-year" class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Tahun
                </label>
                <div class="relative w-full min-w-0">
                    <select id="filter-overview-year"
                            onchange="onOverviewPeriodChange('year')"
                            class="w-full min-w-0 truncate appearance-none bg-slate-50/90 hover:bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer">
                        <option value="all">Semua Tahun</option>
                        <option value="2026" selected>2026</option>
                        <option value="2025">2025</option>
                    </select>
                    <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
            </div>

            {{-- Filter Dari Bulan --}}
            <div class="min-w-0 @md:col-span-1 @4xl:col-span-2">
                <label for="filter-overview-month-from" class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Dari Bulan
                </label>
                <div class="relative w-full min-w-0">
                    <select id="filter-overview-month-from"
                            onchange="onOverviewPeriodChange('from')"
                            class="w-full min-w-0 truncate appearance-none bg-slate-50/90 hover:bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100">
                        <option value="1" selected>Januari</option>
                        <option value="2">Februari</option>
                        <option value="3">Maret</option>
                        <option value="4">April</option>
                        <option value="5">Mei</option>
                        <option value="6">Juni</option>
                        <option value="7">Juli</option>
                        <option value="8">Agustus</option>
                        <option value="9">September</option>
                        <option value="10">Oktober</option>
                        <option value="11">November</option>
                        <option value="12">Desember</option>
                    </select>
                    <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
            </div>

            {{-- Filter Hingga Bulan --}}
            <div class="min-w-0 @md:col-span-1 @4xl:col-span-3">
                <label for="filter-overview-month-to" class="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Hingga Bulan
                </label>
                <div class="relative w-full min-w-0">
                    <select id="filter-overview-month-to"
                            onchange="onOverviewPeriodChange('to')"
                            class="w-full min-w-0 truncate appearance-none bg-slate-50/90 hover:bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs hover:shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100">
                        <option value="1">Januari</option>
                        <option value="2">Februari</option>
                        <option value="3">Maret</option>
                        <option value="4">April</option>
                        <option value="5">Mei</option>
                        <option value="6">Juni</option>
                        <option value="7">Juli</option>
                        <option value="8">Agustus</option>
                        <option value="9">September</option>
                        <option value="10">Oktober</option>
                        <option value="11">November</option>
                        <option value="12" selected>Desember</option>
                    </select>
                    <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
            </div>
        </div>
    </div>

    {{-- 2. KARTU UTAMA: INDEKS KEPUASAN PELANGGAN (FULL-WIDTH CARD) --}}
    <div class="bg-white rounded-2xl border border-slate-200/90 p-6 md:p-8 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.05),0_2px_6px_-1px_rgba(15,23,42,0.03)]">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

            {{-- Kolom Kiri: Gauge Chart (Doughnut Setengah Lingkaran) --}}
            <div class="lg:col-span-5 flex flex-col items-center justify-center relative">
                <div class="w-full max-w-[280px] sm:max-w-[320px] aspect-[2/1] relative flex items-center justify-center">
                    <canvas id="csiGaugeChart" class="w-full h-full"></canvas>
                    {{-- Angka Tengah Gauge --}}
                    <div class="absolute bottom-1 text-center select-none pointer-events-none">
                        <span id="gauge-center-val" class="text-3xl md:text-4xl font-black text-[#003B73] tracking-tight">85.7%</span>
                        <span class="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Skor Kepuasan</span>
                    </div>
                </div>
                {{-- Skala Penanda di Bawah Gauge --}}
                <div class="flex justify-between w-full max-w-[280px] sm:max-w-[320px] text-[10px] font-bold text-slate-400 px-2 mt-1">
                    <span class="text-rose-500">0%</span>
                    <span class="text-amber-500">50%</span>
                    <span class="text-blue-500">75%</span>
                    <span class="text-emerald-500">80%</span>
                    <span class="text-emerald-600">100%</span>
                </div>
            </div>

            {{-- Kolom Kanan: Skor, Badge Otomatis, & 4 Kotak Ringkasan --}}
            <div class="lg:col-span-7 space-y-4">
                <div class="flex flex-wrap items-center gap-3">
                    <span class="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Indeks Kepuasan Pelanggan
                    </span>
                    <span id="csi-status-badge" class="px-3 py-1 rounded-full text-xs font-extrabold border bg-emerald-50 text-emerald-700 border-emerald-200 shadow-2xs">
                        Memenuhi Target
                    </span>
                </div>

                <div class="flex flex-wrap items-baseline gap-2.5">
                    <span id="csi-score-number" class="text-4xl md:text-5xl font-black text-[#003B73] tracking-tight">
                        81.2%
                    </span>
                    <span class="text-xs text-slate-400 font-semibold" id="csi-target-text">
                        / Target Perusahaan: <span class="whitespace-nowrap">(≥ 80.0%)</span>
                    </span>
                </div>

                <p id="csi-interpretation-text" class="text-xs md:text-sm text-slate-600 leading-relaxed">
                    Kinerja layanan sudah mencapai target perusahaan <span class="whitespace-nowrap">(≥ 80.0%)</span>.
                </p>

                {{-- 4 Kotak Ringkasan Sejajar (Fokus Utama: Tingkat Kepuasan di Posisi 1) --}}
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
                    {{-- 1: Tingkat Kepuasan (Metrik Utama Paling Menonjol) --}}
                    <div class="bg-gradient-to-br from-blue-50/90 via-white to-emerald-50/60 rounded-xl p-3.5 border-2 border-[#003B73]/30 ring-1 ring-[#003B73]/10 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 text-center">
                        <span class="block text-[11px] font-extrabold text-[#003B73] uppercase tracking-wide">Tingkat Kepuasan</span>
                        <span id="avg-kepuasan-val" class="text-lg md:text-xl font-black text-[#003B73]">82.4%</span>
                        <span class="block text-[10px] text-slate-600 font-semibold">Rata-rata Kepuasan</span>
                    </div>

                    {{-- 2: Tingkat Kepentingan --}}
                    <div class="bg-slate-50/90 hover:bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-xs hover:border-slate-300 transition-all hover:-translate-y-0.5 text-center">
                        <span class="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">Tingkat Kepentingan</span>
                        <span id="avg-kepentingan-val" class="text-base md:text-lg font-black text-slate-700">78.0%</span>
                        <span class="block text-[10px] text-slate-400 font-medium">Rata-rata Kepentingan</span>
                    </div>

                    {{-- 3: Selisih Kepentingan & Kepuasan --}}
                    <div class="bg-slate-50/90 hover:bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-xs hover:border-slate-300 transition-all hover:-translate-y-0.5 text-center">
                        <span class="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">Selisih Kepentingan &amp; Kepuasan</span>
                        <span id="gap-index-val" class="text-base md:text-lg font-black text-emerald-600">+4.4%</span>
                        <span id="gap-label-text" class="block text-[10px] text-emerald-600 font-bold">Melampaui Kepentingan</span>
                    </div>

                    {{-- 4: Partisipasi Responden --}}
                    <div id="card-partisipasi-responden" class="bg-slate-50/90 hover:bg-white rounded-xl p-3.5 border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-xs hover:border-slate-300 transition-all hover:-translate-y-0.5 text-center flex flex-col justify-between">
                        <span class="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">Partisipasi Responden</span>
                        <span id="participation-ratio-val" class="text-base md:text-lg font-black text-slate-800">58%</span>
                        <span id="participation-subtext" class="block text-[10px] text-slate-400 font-medium">7 dari 12 PIC • 3/5 Proyek Aktif</span>
                    </div>
                </div>
            </div>

        </div>
    </div>

    {{-- 3. 3 KARTU KATEGORI SESUAI PRD (GRID 3 KOLOM) --}}
    <div class="grid grid-cols-1 md:grid-cols-3 gap-5">

        {{-- Kategori A: Layanan & Dukungan --}}
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04),0_1px_2px_rgba(15,23,42,0.02)] hover:shadow-[0_8px_24px_-4px_rgba(15,23,42,0.09)] hover:-translate-y-0.5 hover:border-slate-300 transition-all flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-3">
                    <span id="dim-badge-A" class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border text-emerald-700 bg-emerald-50 border-emerald-200 shadow-2xs">
                        Sangat Memuaskan
                    </span>
                </div>
                <h3 class="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Layanan & Dukungan
                </h3>
                <div class="flex items-baseline justify-between gap-2 mt-1 mb-2 flex-wrap">
                    <div class="flex items-baseline gap-1.5">
                        <span id="dim-score-A" class="text-2xl md:text-3xl font-black text-[#003B73]">88.2%</span>
                        <span class="text-[10px] font-bold uppercase text-slate-400">Kepuasan</span>
                    </div>
                    <span id="dim-imp-A" class="text-[11px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/70">
                        Kepentingan: 93.0%
                    </span>
                </div>
                {{-- Mini Progress --}}
                <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-3 border border-slate-200/40">
                    <div id="dim-bar-A" class="h-full bg-blue-600 rounded-full transition-all duration-500" style="width: 88.2%;"></div>
                </div>
            </div>
            {{-- Statistik Rasio Proyek & PIC --}}
            <div class="pt-2.5 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
                <span id="dim-ratio-A" class="text-slate-500 font-semibold">3/5 Proyek • 6/12 PIC</span>
            </div>
        </div>

        {{-- Kategori B: Pelaksanaan Proyek --}}
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04),0_1px_2px_rgba(15,23,42,0.02)] hover:shadow-[0_8px_24px_-4px_rgba(15,23,42,0.09)] hover:-translate-y-0.5 hover:border-slate-300 transition-all flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-3">
                    <span id="dim-badge-B" class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border text-blue-700 bg-blue-50 border-blue-200 shadow-2xs">
                        Memuaskan
                    </span>
                </div>
                <h3 class="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Pelaksanaan Proyek
                </h3>
                <div class="flex items-baseline justify-between gap-2 mt-1 mb-2 flex-wrap">
                    <div class="flex items-baseline gap-1.5">
                        <span id="dim-score-B" class="text-2xl md:text-3xl font-black text-[#003B73]">84.6%</span>
                        <span class="text-[10px] font-bold uppercase text-slate-400">Kepuasan</span>
                    </div>
                    <span id="dim-imp-B" class="text-[11px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/70">
                        Kepentingan: 92.0%
                    </span>
                </div>
                <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-3 border border-slate-200/40">
                    <div id="dim-bar-B" class="h-full bg-amber-500 rounded-full transition-all duration-500" style="width: 84.6%;"></div>
                </div>
            </div>
            <div class="pt-2.5 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
                <span id="dim-ratio-B" class="text-slate-500 font-semibold">3/5 Proyek • 6/12 PIC</span>
            </div>
        </div>

        {{-- Kategori C: Masa Pemeliharaan --}}
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.04),0_1px_2px_rgba(15,23,42,0.02)] hover:shadow-[0_8px_24px_-4px_rgba(15,23,42,0.09)] hover:-translate-y-0.5 hover:border-slate-300 transition-all flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-3">
                    <span id="dim-badge-C" class="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md border text-blue-700 bg-blue-50 border-blue-200 shadow-2xs">
                        Memuaskan
                    </span>
                </div>
                <h3 class="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Masa Pemeliharaan
                </h3>
                <div class="flex items-baseline justify-between gap-2 mt-1 mb-2 flex-wrap">
                    <div class="flex items-baseline gap-1.5">
                        <span id="dim-score-C" class="text-2xl md:text-3xl font-black text-[#003B73]">83.5%</span>
                        <span class="text-[10px] font-bold uppercase text-slate-400">Kepuasan</span>
                    </div>
                    <span id="dim-imp-C" class="text-[11px] font-semibold text-slate-500 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200/70">
                        Kepentingan: 89.0%
                    </span>
                </div>
                <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-3 border border-slate-200/40">
                    <div id="dim-bar-C" class="h-full bg-purple-600 rounded-full transition-all duration-500" style="width: 83.5%;"></div>
                </div>
            </div>
            <div class="pt-2.5 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
                <span id="dim-ratio-C" class="text-slate-500 font-semibold">3/5 Proyek • 6/12 PIC</span>
            </div>
        </div>

    </div>

    {{-- AREA PRIORITAS PERBAIKAN (3 INDIKATOR DENGAN KEPUASAN TERENDAH) --}}
    <div class="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05),0_1px_3px_rgba(15,23,42,0.03)]">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
                <div class="flex items-center gap-2">
                    <h2 class="text-base font-extrabold text-slate-800 tracking-tight">
                        Area Prioritas Perbaikan
                    </h2>
                </div>
                <p class="text-xs text-slate-500 mt-0.5">
                    3 indikator layanan dengan skor kepuasan terendah yang memerlukan perhatian segera oleh tim manajemen.
                </p>
            </div>
            <span class="text-[11px] font-semibold text-slate-400">Diperbarui otomatis dari survei masuk</span>
        </div>
        <div id="priority-indicators-container" class="grid grid-cols-1 md:grid-cols-3 gap-4">
            {{-- Rendered dynamically by JavaScript --}}
        </div>
    </div>

    {{-- 4. ANALITIK: KEPENTINGAN DAN KEPUASAN & PEMANTAUAN (GRID 12 KOLOM) --}}
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {{-- Kiri (lg:col-span-7): Grafik Kepentingan dan Kepuasan --}}
        <div class="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05),0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between">
            <div>
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                    <div>
                        <h2 class="text-base font-extrabold text-slate-800 tracking-tight">
                            Kepentingan dan Kepuasan
                        </h2>
                        <p class="text-xs text-slate-500">
                            Menonjolkan tingkat kepuasan klien (batang biru utama) dibandingkan tingkat kepentingan yang diharapkan (garis amber pembanding).
                        </p>
                    </div>
                    {{-- Legend (Kepuasan paling utama & kontras) --}}
                    <div class="flex items-center gap-3 text-xs font-semibold shrink-0">
                        <span class="inline-flex items-center gap-1.5 text-[#003B73] font-extrabold">
                            <span class="w-3 h-3 rounded-sm bg-[#003B73]"></span> Kepuasan
                        </span>
                        <span class="inline-flex items-center gap-1.5 text-amber-600">
                            <span class="w-3 h-3 rounded-full bg-amber-500"></span> Kepentingan
                        </span>
                    </div>
                </div>

                {{-- Container Grafik Chart.js --}}
                <div class="relative w-full h-[240px] md:h-[280px]">
                    <canvas id="ipaComboChart"></canvas>
                </div>
            </div>

            {{-- Kotak Kesimpulan Utama (Dihitung Otomatis oleh JavaScript) --}}
            <div class="mt-4 bg-amber-50/80 border border-amber-200/80 border-l-4 border-l-amber-500 p-3.5 rounded-r-xl shadow-2xs">
                <div class="flex items-start gap-2.5">
                    <div>
                        <span class="text-xs font-bold text-slate-700 block mb-0.5">Kesimpulan Utama</span>
                        <p id="chart-main-conclusion" class="text-xs text-slate-600 leading-relaxed">
                            Memuat analisis perbandingan kepentingan dan kepuasan klien...
                        </p>
                    </div>
                </div>
            </div>
        </div>

        {{-- Kanan (lg:col-span-5): Pemantauan & Tindak Lanjut --}}
        <div class="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05),0_1px_3px_rgba(15,23,42,0.03)] flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-4">
                    <div>
                        <h2 class="text-base font-extrabold text-slate-800 tracking-tight">
                            Pemantauan & Tindak Lanjut
                        </h2>
                        <p class="text-xs text-slate-400">
                            Kecepatan penanganan keluhan dan daftar masalah prioritas
                        </p>
                    </div>
                </div>

                {{-- Bagian Ketepatan Waktu Penanganan --}}
                <div class="bg-slate-50/90 rounded-xl p-4 border border-slate-200/80 shadow-2xs mb-4">
                    <div class="flex items-center justify-between mb-1.5">
                        <span class="text-xs font-bold text-slate-700 uppercase tracking-wide">
                            Ketepatan Waktu Penanganan
                        </span>
                        <span id="sla-adherence-pct" class="text-sm font-extrabold text-emerald-600">
                            50% Tepat Waktu
                        </span>
                    </div>
                    <div class="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-2">
                        <div id="sla-adherence-bar" class="h-full bg-emerald-500 rounded-full transition-all duration-500" style="width: 50%;"></div>
                    </div>
                    <div class="flex justify-between text-[11px] text-slate-500">
                        <span id="sla-detail-text">3 dari 6 keluhan selesai sesuai target</span>
                        <span class="text-slate-400">Target: ≥ 90%</span>
                    </div>
                </div>

                {{-- Bagian Daftar Masalah Prioritas --}}
                <div class="space-y-2.5">
                    <div class="flex items-center justify-between">
                        <div>
                            <span class="text-xs font-bold text-slate-700 uppercase tracking-wide">
                                Perlu Segera Ditindaklanjuti
                            </span>
                            <span class="block text-[10px] text-slate-400">
                                Keluhan mendesak atau penilaian tidak puas yang butuh solusi segera
                            </span>
                        </div>
                        <span id="open-capa-count" class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-red-100 text-red-700 border border-red-200 shrink-0 shadow-2xs">
                            0 Masalah
                        </span>
                    </div>

                    {{-- Daftar Dinamis Masalah --}}
                    <div id="capa-alerts-container" class="space-y-2 max-h-[170px] overflow-y-auto pr-1">
                        {{-- Diisi secara dinamis oleh JS --}}
                    </div>
                </div>
            </div>

            {{-- Footer Status Layanan Dinamis (Bukan Hardcoded) --}}
            <div class="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                <span>Evaluasi Sistem & Mutu LRS</span>
                <span id="status-layanan-badge" class="font-bold text-emerald-600">
                    ● Status Layanan: Baik
                </span>
            </div>
        </div>

    </div>

</div>
