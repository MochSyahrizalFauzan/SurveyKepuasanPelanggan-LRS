{{-- =========================================================================
     TAB 2 PENGATURAN: LOG AKTIVITAS & AUDIT (GLOBAL AUDIT TRAIL ISO 9001 & SMAP)
     Read-Only / Immutable — Tanpa tombol edit atau hapus per baris log
     ========================================================================= --}}
<div id="audit-log-root" class="space-y-6">

    {{-- 2. 4 KARTU RINGKASAN KPI --}}
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div class="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
            <span class="block text-[11px] font-bold text-slate-400 uppercase tracking-wide">Total Aktivitas Tercatat</span>
            <span id="audit-kpi-total" class="text-xl sm:text-2xl font-black text-slate-800 tabular-nums mt-1 block">0</span>
            <span class="block text-[10px] text-slate-400 mt-0.5">Seluruh log audit tersimpan</span>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
            <span class="block text-[11px] font-bold text-blue-600 uppercase tracking-wide">Perubahan Data Survei</span>
            <span id="audit-kpi-survey" class="text-xl sm:text-2xl font-black text-[#003B73] tabular-nums mt-1 block">0</span>
            <span class="block text-[10px] text-slate-400 mt-0.5">Edit metadata responden</span>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
            <span class="block text-[11px] font-bold text-amber-600 uppercase tracking-wide">Tindak Lanjut Keluhan</span>
            <span id="audit-kpi-complaint" class="text-xl sm:text-2xl font-black text-amber-600 tabular-nums mt-1 block">0</span>
            <span class="block text-[10px] text-slate-400 mt-0.5">Status, PIC, RCA &amp; CAPA</span>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs">
            <span class="block text-[11px] font-bold text-emerald-600 uppercase tracking-wide">Konfigurasi, Master &amp; Ekspor</span>
            <span id="audit-kpi-ops" class="text-xl sm:text-2xl font-black text-emerald-700 tabular-nums mt-1 block">0</span>
            <span class="block text-[10px] text-slate-400 mt-0.5">Pengaturan, Master, QR &amp; CSV</span>
        </div>
    </div>

    {{-- 3. TOOLBAR KONTROL & FILTER DINAMIS --}}
    <div class="@container bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs">
        <div class="grid grid-cols-1 @xl:grid-cols-2 @5xl:grid-cols-12 gap-3 items-center">
            {{-- Pencarian Real-Time --}}
            <div class="relative w-full min-w-0 @xl:col-span-1 @5xl:col-span-4">
                <label for="audit-filter-search" class="sr-only">Cari ID log, referensi, aksi, pelaku, atau alasan</label>
                <input type="text"
                       id="audit-filter-search"
                       oninput="LrsAuditLog.onFilterChange()"
                       placeholder="Cari ID log, referensi, aksi, alasan, nilai..."
                       class="w-full min-w-0 bg-slate-50/90 border border-slate-200/90 rounded-xl pl-10 pr-3 h-10 text-sm font-semibold text-slate-700 placeholder-slate-400 shadow-2xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all">
                <svg class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
            </div>

            {{-- Filter Modul --}}
            <div class="relative w-full min-w-0 @xl:col-span-1 @5xl:col-span-3">
                <label for="audit-filter-module" class="sr-only">Filter Modul Audit Log</label>
                <select id="audit-filter-module"
                        onchange="LrsAuditLog.onFilterChange()"
                        class="w-full min-w-0 truncate appearance-none bg-slate-50/90 hover:bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer">
                    <option value="all">Semua Modul</option>
                    <option value="Survei">Survei</option>
                    <option value="Keluhan">Keluhan</option>
                    <option value="Proyek & Personel">Proyek &amp; Personel</option>
                    <option value="Pengaturan">Pengaturan</option>
                    <option value="QR & Tautan">QR &amp; Tautan</option>
                    <option value="Ekspor">Ekspor</option>
                    <option value="Keamanan">Keamanan</option>
                </select>
                <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
                </svg>
            </div>

            {{-- Urutan Waktu --}}
            <div class="relative w-full min-w-0 @xl:col-span-1 @5xl:col-span-2">
                <label for="audit-filter-sort" class="sr-only">Urutan Waktu Audit Log</label>
                <select id="audit-filter-sort"
                        onchange="LrsAuditLog.onFilterChange()"
                        class="w-full min-w-0 truncate appearance-none bg-slate-50/90 hover:bg-white border border-slate-200/90 rounded-xl px-3.5 pr-9 h-10 text-sm font-semibold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all cursor-pointer">
                    <option value="newest" selected>Terbaru</option>
                    <option value="oldest">Terlama</option>
                </select>
                <svg class="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"/>
                </svg>
            </div>

            {{-- Tombol Ekspor Audit Log (CSV) --}}
            <button type="button"
                    id="btn-export-audit-csv"
                    onclick="LrsAuditLog.exportCsv()"
                    class="w-full @xl:col-span-1 @5xl:col-span-3 @5xl:w-auto @5xl:justify-self-end whitespace-nowrap inline-flex items-center justify-center gap-2 h-10 px-4 bg-[#003B73] hover:bg-[#002B54] text-white rounded-xl text-sm font-bold transition-all shadow-sm shadow-[#003B73]/20 hover:shadow-md active:scale-95 focus:outline-none cursor-pointer">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                <span>Ekspor Audit Log (CSV)</span>
            </button>
        </div>
    </div>

    {{-- 4. DAFTAR LOG RESPONSIF (TABEL DESKTOP + KARTU MOBILE + PAGINATION + EMPTY STATE) --}}
    <div class="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden">

        {{-- Tampilan Desktop/Tablet (>= sm) --}}
        <div id="audit-logs-table-wrap" class="hidden sm:block overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
                <thead>
                    <tr class="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                        <th class="py-3.5 px-4 whitespace-nowrap">Waktu (WIB)</th>
                        <th class="py-3.5 px-4">Modul &amp; Aksi</th>
                        <th class="py-3.5 px-4 whitespace-nowrap">Referensi Target</th>
                        <th class="py-3.5 px-4">Ringkasan Perubahan (Diff)</th>
                        <th class="py-3.5 px-4">Pelaku &amp; Alasan</th>
                        <th class="py-3.5 px-4 text-center whitespace-nowrap">Detail</th>
                    </tr>
                </thead>
                <tbody id="table-audit-logs-body" class="divide-y divide-slate-100 text-slate-700">
                    {{-- Diisi dinamis oleh audit-log.js --}}
                </tbody>
            </table>
        </div>

        {{-- Tampilan Kartu Mobile (< sm) --}}
        <div id="mobile-audit-logs-list" class="sm:hidden divide-y divide-slate-100">
            {{-- Diisi dinamis oleh audit-log.js --}}
        </div>

        {{-- Empty State --}}
        <div id="audit-logs-empty" class="hidden py-12 px-4 text-center text-slate-400">
            <div class="w-11 h-11 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-2.5">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
            </div>
            <p class="text-sm font-bold text-slate-600">Tidak ada log aktivitas audit yang cocok.</p>
            <p class="text-xs text-slate-400 mt-1">Sesuaikan kata kunci pencarian atau filter modul Anda.</p>
        </div>

        {{-- Footer Pagination (10 / 25 / 50) --}}
        <div id="audit-logs-pagination-bar" class="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div class="flex flex-wrap items-center gap-3">
                <span id="audit-logs-pagination-info" class="font-semibold text-slate-600 tabular-nums">
                    Menampilkan 0–0 dari 0 log
                </span>
                <div class="flex items-center gap-1.5">
                    <label for="audit-logs-per-page" class="text-slate-500 font-medium">Tampilkan:</label>
                    <select id="audit-logs-per-page"
                            onchange="LrsAuditLog.onPerPageChange()"
                            class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                        <option value="10" selected>10</option>
                        <option value="25">25</option>
                        <option value="50">50</option>
                    </select>
                </div>
            </div>
            <nav id="audit-logs-pagination-controls" aria-label="Navigasi halaman tabel log audit" class="flex items-center gap-1.5 flex-wrap"></nav>
        </div>
    </div>

    {{-- 5. MODAL DETAIL AUDIT LOG --}}
    <div id="auditLogDetailModal"
         class="fixed inset-0 z-50 hidden items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-xs sm:p-4 overflow-y-auto opacity-0 transition-opacity duration-200"
         role="dialog"
         aria-modal="true"
         aria-labelledby="audit-detail-modal-title">

        <div id="audit-detail-modal-panel"
             class="relative w-full max-w-2xl bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200/90 shadow-2xl overflow-hidden transform translate-y-4 sm:translate-y-0 sm:scale-95 transition-all duration-200 max-h-[90vh] flex flex-col">

            <div class="h-1 w-full bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F] shrink-0" aria-hidden="true"></div>

            <div class="px-5 py-4 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between gap-3 shrink-0">
                <div class="flex flex-wrap items-center gap-2 min-w-0">
                    <h2 id="audit-detail-modal-title" class="text-sm sm:text-base font-extrabold text-slate-800">
                        Detail Aktivitas Audit
                    </h2>
                    <span id="audit-modal-id-badge" class="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-blue-50 text-[#003B73] border border-blue-200 select-all">
                        AUD-XXXX
                    </span>
                </div>
                <button type="button"
                        onclick="LrsAuditLog.closeDetailModal()"
                        aria-label="Tutup Modal Detail Audit Log"
                        class="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer shrink-0">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                </button>
            </div>

            <div class="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs flex-1">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div>
                        <span class="block text-[10px] font-bold uppercase text-slate-400 tracking-wider">Waktu Tercatat</span>
                        <span id="audit-modal-time" class="font-bold text-slate-800 tabular-nums mt-0.5 block">-</span>
                    </div>
                    <div>
                        <span class="block text-[10px] font-bold uppercase text-slate-400 tracking-wider">Pelaku</span>
                        <span id="audit-modal-actor" class="font-bold text-slate-800 mt-0.5 block">-</span>
                    </div>
                    <div>
                        <span class="block text-[10px] font-bold uppercase text-slate-400 tracking-wider">Modul &amp; Aksi</span>
                        <div class="flex flex-wrap items-center gap-1.5 mt-1">
                            <span id="audit-modal-module-badge" class="px-2 py-0.5 rounded-md text-[10px] font-extrabold border">-</span>
                            <span id="audit-modal-action" class="font-extrabold text-slate-800">-</span>
                        </div>
                    </div>
                    <div>
                        <span class="block text-[10px] font-bold uppercase text-slate-400 tracking-wider">Referensi Target</span>
                        <span id="audit-modal-target-ref" class="font-black text-[#003B73] mt-0.5 block select-all">-</span>
                    </div>
                </div>

                <div>
                    <h4 class="text-[11px] font-bold uppercase text-slate-600 tracking-wider mb-1.5">
                        Alasan Perubahan / Keterangan
                    </h4>
                    <div id="audit-modal-reason" class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed">
                        -
                    </div>
                </div>

                <div>
                    <h4 class="text-[11px] font-bold uppercase text-slate-600 tracking-wider mb-1.5">
                        Perbandingan Nilai (Nilai Lama &rarr; Nilai Baru)
                    </h4>
                    <div id="audit-modal-changes" class="space-y-2">
                        {{-- Diisi dinamis --}}
                    </div>
                </div>
            </div>

            <div class="px-5 py-3.5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-3 shrink-0">
                <span class="text-[11px] font-semibold text-slate-400">
                    Catatan audit permanen (Read-Only)
                </span>
                <button type="button"
                        onclick="LrsAuditLog.closeDetailModal()"
                        class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors cursor-pointer">
                    Tutup
                </button>
            </div>
        </div>
    </div>

</div>
