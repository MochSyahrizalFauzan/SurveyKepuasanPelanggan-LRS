{{-- =========================================================================
     MODAL GENERATOR LAPORAN RESUME RESMI (PDF A4 & EXCEL .XLSX)
     PT Len Railway Systems — Template A (Per Proyek) & Template B (Keseluruhan)
     ========================================================================= --}}
<div id="downloadReportModal"
     onclick="if (event.target === this) LrsReportGenerator.closeModal()"
     class="fixed inset-0 z-50 hidden items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm sm:p-4 overflow-y-auto"
     role="dialog"
     aria-modal="true"
     aria-labelledby="download-report-modal-title">

    <div class="bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200/90 shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden">

        {{-- Garis Aksen Tri-Warna Khas Len --}}
        <div class="h-1 w-full bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F] shrink-0"></div>

        {{-- Header Modal --}}
        <div class="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-slate-50/80 shrink-0">
            <div class="flex items-start gap-3 min-w-0">
                <div class="w-10 h-10 rounded-xl bg-[#003B73] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <div class="min-w-0">
                    <h2 id="download-report-modal-title" class="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                        Unduh Laporan Resume Resmi
                    </h2>
                    <p class="text-xs text-slate-500 mt-0.5">
                        Ekspor dokumen PDF siap cetak A4 atau workbook Excel (.xlsx) terformat sesuai standar PT Len Railway Systems.
                    </p>
                </div>
            </div>

            <button type="button"
                    id="btn-close-download-report-modal"
                    onclick="LrsReportGenerator.closeModal()"
                    aria-label="Tutup Modal Unduh Laporan"
                    class="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>

        {{-- Body Modal --}}
        <div class="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">

            {{-- 1. Pemilih Jenis Laporan (2 Kartu Interaktif) --}}
            <div class="space-y-2">
                <span class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    1. Pilih Jenis Laporan Resume
                </span>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button type="button"
                            id="report-type-card-annual"
                            aria-pressed="true"
                            onclick="LrsReportGenerator.setReportType('annual')"
                            class="text-left p-4 rounded-2xl border-2 border-[#003B73] bg-blue-50/60 ring-2 ring-blue-100 transition-all flex items-start gap-3 cursor-pointer">
                        <div class="w-9 h-9 rounded-xl bg-[#003B73] text-white flex items-center justify-center shrink-0">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div class="min-w-0">
                            <span class="block text-xs sm:text-sm font-extrabold text-slate-900">
                                Resume Keseluruhan / Tahunan
                            </span>
                            <span class="block text-[11px] text-slate-500 mt-1 leading-snug">
                                Rekapitulasi responden &amp; CSI bulanan vs akumulasi, kekurangan kuota proyek, feedback, serta keluhan belum close.
                            </span>
                        </div>
                    </button>

                    <button type="button"
                            id="report-type-card-project"
                            aria-pressed="false"
                            onclick="LrsReportGenerator.setReportType('project')"
                            class="text-left p-4 rounded-2xl border-2 border-slate-200 bg-white hover:border-slate-300 transition-all flex items-start gap-3 cursor-pointer">
                        <div class="w-9 h-9 rounded-xl bg-sky-100 text-[#003B73] flex items-center justify-center shrink-0">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <div class="min-w-0">
                            <span class="block text-xs sm:text-sm font-extrabold text-slate-900">
                                Resume Per Proyek
                            </span>
                            <span class="block text-[11px] text-slate-500 mt-1 leading-snug">
                                Customer Satisfaction &amp; Complaint Monitoring Report per proyek, kuota 4 kategori + K3L, detail CAPA, &amp; lampiran A1–C5.
                            </span>
                        </div>
                    </button>
                </div>
            </div>

            {{-- 2. Parameter Filter Dinamis (Bulanan & Akumulasi) --}}
            <div class="@container space-y-3 bg-slate-50/80 rounded-2xl border border-slate-200/80 p-4">
                <span class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    2. Parameter Periode (Bulanan &amp; Akumulasi) &amp; Cakupan Data
                </span>

                {{-- Parameter Mode Tahunan / Keseluruhan --}}
                <div id="report-params-annual" class="grid grid-cols-1 @sm:grid-cols-2 gap-3 items-end">
                    <div class="w-full min-w-0">
                        <label for="report-annual-year" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Tahun Laporan
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-annual-year"
                                    onchange="LrsReportGenerator.onParamChange()"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            </select>
                            <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>

                    <div class="w-full min-w-0">
                        <label for="report-annual-month" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Bulan Referensi
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-annual-month"
                                    onchange="LrsReportGenerator.onParamChange()"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            </select>
                            <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>
                </div>

                {{-- Parameter Mode Per Proyek --}}
                <div id="report-params-project" class="hidden grid grid-cols-1 @md:grid-cols-12 gap-3 items-end">
                    <div class="w-full min-w-0 @md:col-span-6">
                        <label for="report-project-select" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Pilih Proyek
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-project-select"
                                    onchange="LrsReportGenerator.onParamChange()"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            </select>
                            <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>

                    <div class="w-full min-w-0 @md:col-span-3">
                        <label for="report-project-year" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Tahun
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-project-year"
                                    onchange="LrsReportGenerator.onParamChange()"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            </select>
                            <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>

                    <div class="w-full min-w-0 @md:col-span-3">
                        <label for="report-project-month" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Bulan Referensi
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-project-month"
                                    onchange="LrsReportGenerator.onParamChange()"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            </select>
                            <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {{-- 3. Panel Pratinjau Ringkas (Live Summary Preview) --}}
            <div class="space-y-2.5 rounded-2xl border border-slate-200/90 p-4 bg-white shadow-2xs">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        3. Pratinjau Ringkas Data Akumulasi
                    </span>
                    <span id="report-preview-status-badge" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-500 border border-slate-200">
                        Memuat...
                    </span>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div class="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3">
                        <span class="block text-[10px] font-bold uppercase text-slate-400">CSI Akumulasi</span>
                        <span id="report-preview-csi" class="text-lg font-black text-[#003B73] tabular-nums mt-0.5 block">NIHIL</span>
                    </div>
                    <div class="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3">
                        <span class="block text-[10px] font-bold uppercase text-slate-400">Responden</span>
                        <span id="report-preview-respondents" class="text-lg font-black text-slate-800 tabular-nums mt-0.5 block">0</span>
                    </div>
                    <div class="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3">
                        <span class="block text-[10px] font-bold uppercase text-slate-400">Skor &lt; 4</span>
                        <span id="report-preview-low-score" class="text-lg font-black text-rose-600 tabular-nums mt-0.5 block">0</span>
                    </div>
                    <div class="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3">
                        <span class="block text-[10px] font-bold uppercase text-slate-400">Tiket Keluhan</span>
                        <span id="report-preview-complaints" class="text-lg font-black text-amber-600 tabular-nums mt-0.5 block">0</span>
                    </div>
                </div>

                {{-- Banner Peringatan Data Kosong --}}
                <div id="report-empty-warning" class="hidden rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-900">
                    <svg class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z" />
                    </svg>
                    <span>
                        Belum ada data survei maupun keluhan pada periode/proyek ini. Silakan pilih periode lain atau muat ulang data simulasi terlebih dahulu.
                    </span>
                </div>
            </div>
        </div>

        {{-- Footer Aksi Modal --}}
        <div class="px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 shrink-0">
            <button type="button"
                    id="btn-download-report-excel"
                    onclick="LrsReportGenerator.triggerExport('excel')"
                    class="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-sm font-bold bg-white hover:bg-emerald-50/70 text-emerald-800 border border-emerald-200 shadow-2xs transition-all cursor-pointer">
                <svg class="w-4 h-4 shrink-0 text-emerald-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Unduh Excel (.xlsx)</span>
            </button>
            <button type="button"
                    id="btn-download-report-pdf"
                    onclick="LrsReportGenerator.triggerExport('pdf')"
                    class="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-sm font-bold bg-[#003B73] hover:bg-[#002B54] text-white shadow-sm shadow-[#003B73]/20 hover:shadow-md transition-all cursor-pointer">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Cetak / Simpan PDF Resmi</span>
            </button>
        </div>

    </div>
</div>
