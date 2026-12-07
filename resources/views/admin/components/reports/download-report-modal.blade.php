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
                    <x-ri-file-chart-line class="w-5 h-5" />
                </div>
                <div class="min-w-0">
                    <h2 id="download-report-modal-title" class="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                        Unduh Laporan Resume &amp; Data Mentah
                    </h2>
                    <p class="text-xs text-slate-500 mt-0.5">
                        Ekspor dokumen resume resmi atau data mentah terpisah (hanya Survei atau Keluhan) ke Excel (.xlsx) &amp; PDF (.pdf).
                    </p>
                </div>
            </div>

            <button type="button"
                    id="btn-close-download-report-modal"
                    onclick="LrsReportGenerator.closeModal()"
                    aria-label="Tutup Modal Unduh Laporan"
                    class="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer shrink-0">
                <x-ri-close-line class="w-4 h-4" />
            </button>
        </div>

        {{-- Body Modal --}}
        <div class="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">

            {{-- 1. Pemilih Jenis Laporan / Ekspor Data (4 Kartu Interaktif) --}}
            <div class="space-y-2">
                <span class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    1. Pilih Jenis Laporan / Data Ekspor
                </span>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button type="button"
                            id="report-type-card-annual"
                            aria-pressed="true"
                            onclick="LrsReportGenerator.setReportType('annual')"
                            class="text-left p-3.5 rounded-2xl border-2 border-[#003B73] bg-blue-50/60 ring-2 ring-blue-100 transition-all flex items-start gap-3 cursor-pointer">
                        <div class="w-9 h-9 rounded-xl bg-[#003B73] text-white flex items-center justify-center shrink-0">
                            <x-ri-calendar-2-line class="w-4 h-4" />
                        </div>
                        <div class="min-w-0">
                            <span class="block text-xs sm:text-sm font-extrabold text-slate-900">
                                Resume Keseluruhan / Tahunan
                            </span>
                            <span class="block text-[11px] text-slate-500 mt-0.5 leading-snug">
                                Rekapitulasi responden &amp; CSI gabungan, kuota proyek, feedback, dan keluhan belum selesai.
                            </span>
                        </div>
                    </button>

                    <button type="button"
                            id="report-type-card-project"
                            aria-pressed="false"
                            onclick="LrsReportGenerator.setReportType('project')"
                            class="text-left p-3.5 rounded-2xl border-2 border-slate-200 bg-white hover:border-slate-300 transition-all flex items-start gap-3 cursor-pointer">
                        <div class="w-9 h-9 rounded-xl bg-sky-100 text-[#003B73] flex items-center justify-center shrink-0">
                            <x-ri-building-2-line class="w-4 h-4" />
                        </div>
                        <div class="min-w-0">
                            <span class="block text-xs sm:text-sm font-extrabold text-slate-900">
                                Resume Per Proyek
                            </span>
                            <span class="block text-[11px] text-slate-500 mt-0.5 leading-snug">
                                Monitoring CSI &amp; Keluhan per proyek, kuota kategori + K3L, CAPA, &amp; lampiran A1–C5.
                            </span>
                        </div>
                    </button>

                    <button type="button"
                            id="report-type-card-raw-survey"
                            aria-pressed="false"
                            onclick="LrsReportGenerator.setReportType('raw_survey')"
                            class="text-left p-3.5 rounded-2xl border-2 border-slate-200 bg-white hover:border-slate-300 transition-all flex items-start gap-3 cursor-pointer">
                        <div class="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                            <x-ri-survey-line class="w-4 h-4" />
                        </div>
                        <div class="min-w-0">
                            <span class="block text-xs sm:text-sm font-extrabold text-slate-900">
                                Data Mentah Survei
                            </span>
                            <span class="block text-[11px] text-slate-500 mt-0.5 leading-snug">
                                Hanya data survei (responden, skor indikator A1–C5, alasan skor &lt; 4) per proyek atau tahunan.
                            </span>
                        </div>
                    </button>

                    <button type="button"
                            id="report-type-card-raw-complaint"
                            aria-pressed="false"
                            onclick="LrsReportGenerator.setReportType('raw_complaint')"
                            class="text-left p-3.5 rounded-2xl border-2 border-slate-200 bg-white hover:border-slate-300 transition-all flex items-start gap-3 cursor-pointer">
                        <div class="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                            <x-ri-customer-service-2-line class="w-4 h-4" />
                        </div>
                        <div class="min-w-0">
                            <span class="block text-xs sm:text-sm font-extrabold text-slate-900">
                                Data Mentah Keluhan
                            </span>
                            <span class="block text-[11px] text-slate-500 mt-0.5 leading-snug">
                                Hanya data keluhan klien (tiket, SLA, RCA &amp; CAPA) mengikuti filter aktif pengguna.
                            </span>
                        </div>
                    </button>
                </div>
            </div>

            {{-- 2. Parameter Filter Rentang Periode & Cakupan Data --}}
            <div class="@container space-y-3 bg-slate-50/80 rounded-2xl border border-slate-200/80 p-4">
                <span class="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    2. Parameter Filter Tanggal, Bulan &amp; Tahun serta Cakupan Data
                </span>

                {{-- Parameter Mode Tahunan / Keseluruhan --}}
                <div id="report-params-annual" class="grid grid-cols-1 @sm:grid-cols-3 gap-3 items-end">
                    <div class="w-full min-w-0">
                        <label for="report-annual-year" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Tahun Laporan
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-annual-year"
                                    onchange="LrsReportGenerator.onParamChange('annual', 'year')"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            </select>
                            <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>

                    <div class="w-full min-w-0">
                        <label for="report-annual-month" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Dari Bulan
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-annual-month"
                                    onchange="LrsReportGenerator.onParamChange('annual', 'from')"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100">
                            </select>
                            <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>

                    <div class="w-full min-w-0">
                        <label for="report-annual-month-to" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Hingga Bulan
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-annual-month-to"
                                    onchange="LrsReportGenerator.onParamChange('annual', 'to')"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100">
                            </select>
                            <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>
                </div>

                {{-- Parameter Mode Per Proyek --}}
                <div id="report-params-project" class="hidden grid grid-cols-1 @sm:grid-cols-3 gap-3 items-end">
                    <div class="w-full min-w-0 @sm:col-span-3">
                        <label for="report-project-select" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Pilih Proyek
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-project-select"
                                    onchange="LrsReportGenerator.onParamChange('project', 'project')"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            </select>
                            <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>

                    <div class="w-full min-w-0">
                        <label for="report-project-year" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Tahun
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-project-year"
                                    onchange="LrsReportGenerator.onParamChange('project', 'year')"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            </select>
                            <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>

                    <div class="w-full min-w-0">
                        <label for="report-project-month" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Dari Bulan
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-project-month"
                                    onchange="LrsReportGenerator.onParamChange('project', 'from')"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100">
                            </select>
                            <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>

                    <div class="w-full min-w-0">
                        <label for="report-project-month-to" class="block text-xs font-bold text-slate-700 mb-1.5">
                            Hingga Bulan
                        </label>
                        <div class="relative w-full min-w-0">
                            <select id="report-project-month-to"
                                    onchange="LrsReportGenerator.onParamChange('project', 'to')"
                                    class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100">
                            </select>
                            <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>
                </div>

                {{-- Parameter Mode Data Mentah Survei (Hanya Survei: Tahunan / Per Proyek + Tanggal/Bulan/Tahun) --}}
                <div id="report-params-raw-survey" class="hidden space-y-3">
                    <div class="grid grid-cols-1 @sm:grid-cols-2 gap-3 items-end">
                        <div class="w-full min-w-0">
                            <label for="report-raw-survey-scope" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Cakupan Survei (Tahunan / Per Proyek)
                            </label>
                            <div class="relative w-full min-w-0">
                                <select id="report-raw-survey-scope"
                                        onchange="LrsReportGenerator.onParamChange('raw_survey', 'scope')"
                                        class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                                </select>
                                <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>

                        <div class="w-full min-w-0">
                            <label for="report-raw-survey-category" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Kategori Survei
                            </label>
                            <div class="relative w-full min-w-0">
                                <select id="report-raw-survey-category"
                                        onchange="LrsReportGenerator.onParamChange('raw_survey', 'category')"
                                        class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                                    <option value="all">Semua Kategori (A, B, C)</option>
                                    <option value="A">Kategori A · Layanan &amp; Dukungan</option>
                                    <option value="B">Kategori B · Pelaksanaan Proyek</option>
                                    <option value="C">Kategori C · Masa Pemeliharaan</option>
                                </select>
                                <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 @sm:grid-cols-3 gap-3 items-end">
                        <div class="w-full min-w-0">
                            <label for="report-raw-survey-year" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Tahun
                            </label>
                            <div class="relative w-full min-w-0">
                                <select id="report-raw-survey-year"
                                        onchange="LrsReportGenerator.onParamChange('raw_survey', 'year')"
                                        class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                                </select>
                                <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>

                        <div class="w-full min-w-0">
                            <label for="report-raw-survey-month" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Dari Bulan
                            </label>
                            <div class="relative w-full min-w-0">
                                <select id="report-raw-survey-month"
                                        onchange="LrsReportGenerator.onParamChange('raw_survey', 'from')"
                                        class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100">
                                </select>
                                <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>

                        <div class="w-full min-w-0">
                            <label for="report-raw-survey-month-to" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Hingga Bulan
                            </label>
                            <div class="relative w-full min-w-0">
                                <select id="report-raw-survey-month-to"
                                        onchange="LrsReportGenerator.onParamChange('raw_survey', 'to')"
                                        class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100">
                                </select>
                                <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 @sm:grid-cols-2 gap-3 items-end pt-2 border-t border-slate-200/70">
                        <div class="w-full min-w-0">
                            <label for="report-raw-survey-date-from" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Dari Tanggal (Opsional)
                            </label>
                            <input type="date"
                                   id="report-raw-survey-date-from"
                                   onchange="LrsReportGenerator.onParamChange('raw_survey', 'dateFrom')"
                                   class="w-full min-w-0 bg-white border border-slate-200/90 rounded-xl px-3.5 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100">
                        </div>

                        <div class="w-full min-w-0">
                            <div class="flex items-center justify-between gap-2 mb-1.5">
                                <label for="report-raw-survey-date-to" class="block text-xs font-bold text-slate-700">
                                    Sampai Tanggal (Opsional)
                                </label>
                                <button type="button"
                                        onclick="LrsReportGenerator.resetDateFilter('raw_survey')"
                                        class="text-[11px] font-bold text-[#003B73] hover:underline cursor-pointer">
                                    Reset Tanggal
                                </button>
                            </div>
                            <input type="date"
                                   id="report-raw-survey-date-to"
                                   onchange="LrsReportGenerator.onParamChange('raw_survey', 'dateTo')"
                                   class="w-full min-w-0 bg-white border border-slate-200/90 rounded-xl px-3.5 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100">
                        </div>
                    </div>
                </div>

                {{-- Parameter Mode Data Mentah Keluhan (Hanya Keluhan: Mengikuti Filter Pengguna + Tanggal/Bulan/Tahun) --}}
                <div id="report-params-raw-complaint" class="hidden space-y-3">
                    <div class="grid grid-cols-1 @sm:grid-cols-3 gap-3 items-end">
                        <div class="w-full min-w-0">
                            <label for="report-raw-complaint-status" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Status Keluhan
                            </label>
                            <div class="relative w-full min-w-0">
                                <select id="report-raw-complaint-status"
                                        onchange="LrsReportGenerator.onParamChange('raw_complaint', 'status')"
                                        class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                                    <option value="all">Semua Status</option>
                                    <option value="Open">Baru Masuk (Open)</option>
                                    <option value="In Progress">Diproses (In Progress)</option>
                                    <option value="Resolved">Selesai (Resolved)</option>
                                </select>
                                <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>

                        <div class="w-full min-w-0">
                            <label for="report-raw-complaint-category" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Kategori Keluhan
                            </label>
                            <div class="relative w-full min-w-0">
                                <select id="report-raw-complaint-category"
                                        onchange="LrsReportGenerator.onParamChange('raw_complaint', 'category')"
                                        class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                                    <option value="all">Semua Kategori</option>
                                    <option value="Teknis">Teknis &amp; Operasional</option>
                                    <option value="Layanan">Layanan &amp; Koordinasi</option>
                                    <option value="K3L">K3L &amp; Keselamatan</option>
                                    <option value="Produk">Kualitas Produk</option>
                                </select>
                                <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>

                        <div class="w-full min-w-0">
                            <label for="report-raw-complaint-search" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Kata Kunci (Filter Aktif)
                            </label>
                            <input type="text"
                                   id="report-raw-complaint-search"
                                   oninput="LrsReportGenerator.onParamChange('raw_complaint', 'search')"
                                   placeholder="ID tiket, proyek, pelapor..."
                                   class="w-full min-w-0 bg-white border border-slate-200/90 rounded-xl px-3.5 h-10 text-sm font-semibold text-slate-700 placeholder-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100">
                        </div>
                    </div>

                    <div class="grid grid-cols-1 @sm:grid-cols-3 gap-3 items-end">
                        <div class="w-full min-w-0">
                            <label for="report-raw-complaint-year" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Tahun
                            </label>
                            <div class="relative w-full min-w-0">
                                <select id="report-raw-complaint-year"
                                        onchange="LrsReportGenerator.onParamChange('raw_complaint', 'year')"
                                        class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                                </select>
                                <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>

                        <div class="w-full min-w-0">
                            <label for="report-raw-complaint-month" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Dari Bulan
                            </label>
                            <div class="relative w-full min-w-0">
                                <select id="report-raw-complaint-month"
                                        onchange="LrsReportGenerator.onParamChange('raw_complaint', 'from')"
                                        class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100">
                                </select>
                                <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>

                        <div class="w-full min-w-0">
                            <label for="report-raw-complaint-month-to" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Hingga Bulan
                            </label>
                            <div class="relative w-full min-w-0">
                                <select id="report-raw-complaint-month-to"
                                        onchange="LrsReportGenerator.onParamChange('raw_complaint', 'to')"
                                        class="w-full min-w-0 truncate appearance-none bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-slate-100">
                                </select>
                                <x-ri-arrow-down-s-line class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 @sm:grid-cols-2 gap-3 items-end pt-2 border-t border-slate-200/70">
                        <div class="w-full min-w-0">
                            <label for="report-raw-complaint-date-from" class="block text-xs font-bold text-slate-700 mb-1.5">
                                Dari Tanggal (Opsional)
                            </label>
                            <input type="date"
                                   id="report-raw-complaint-date-from"
                                   onchange="LrsReportGenerator.onParamChange('raw_complaint', 'dateFrom')"
                                   class="w-full min-w-0 bg-white border border-slate-200/90 rounded-xl px-3.5 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100">
                        </div>

                        <div class="w-full min-w-0">
                            <div class="flex items-center justify-between gap-2 mb-1.5">
                                <label for="report-raw-complaint-date-to" class="block text-xs font-bold text-slate-700">
                                    Sampai Tanggal (Opsional)
                                </label>
                                <button type="button"
                                        onclick="LrsReportGenerator.resetDateFilter('raw_complaint')"
                                        class="text-[11px] font-bold text-[#003B73] hover:underline cursor-pointer">
                                    Reset Tanggal
                                </button>
                            </div>
                            <input type="date"
                                   id="report-raw-complaint-date-to"
                                   onchange="LrsReportGenerator.onParamChange('raw_complaint', 'dateTo')"
                                   class="w-full min-w-0 bg-white border border-slate-200/90 rounded-xl px-3.5 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100">
                        </div>
                    </div>
                </div>
            </div>

            {{-- 3. Panel Pratinjau Ringkas (Live Summary Preview) --}}
            <div class="space-y-2.5 rounded-2xl border border-slate-200/90 p-4 bg-white shadow-2xs">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                    <span id="report-preview-heading" class="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                        3. Pratinjau Ringkas Data Akumulasi
                    </span>
                    <span id="report-preview-status-badge" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-500 border border-slate-200">
                        Memuat...
                    </span>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div class="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3">
                        <span id="report-preview-label-1" class="block text-[10px] font-bold uppercase text-slate-400">CSI Akumulasi</span>
                        <span id="report-preview-csi" class="text-lg font-black text-[#003B73] tabular-nums mt-0.5 block">NIHIL</span>
                    </div>
                    <div class="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3">
                        <span id="report-preview-label-2" class="block text-[10px] font-bold uppercase text-slate-400">Responden</span>
                        <span id="report-preview-respondents" class="text-lg font-black text-slate-800 tabular-nums mt-0.5 block">0</span>
                    </div>
                    <div class="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3">
                        <span id="report-preview-label-3" class="block text-[10px] font-bold uppercase text-slate-400">Skor &lt; 4</span>
                        <span id="report-preview-low-score" class="text-lg font-black text-rose-600 tabular-nums mt-0.5 block">0</span>
                    </div>
                    <div class="rounded-xl bg-slate-50/90 border border-slate-200/80 p-3">
                        <span id="report-preview-label-4" class="block text-[10px] font-bold uppercase text-slate-400">Tiket Keluhan</span>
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
                <x-ri-file-excel-2-line class="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Unduh Excel (.xlsx)</span>
            </button>
            <button type="button"
                    id="btn-download-report-pdf"
                    onclick="LrsReportGenerator.triggerExport('pdf')"
                    class="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-sm font-bold bg-[#003B73] hover:bg-[#002B54] text-white shadow-sm shadow-[#003B73]/20 hover:shadow-md transition-all cursor-pointer">
                <x-ri-file-pdf-2-line class="w-4 h-4 shrink-0" />
                <span>Unduh PDF (.pdf)</span>
            </button>
        </div>

    </div>
</div>
