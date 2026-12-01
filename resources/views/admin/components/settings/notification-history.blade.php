{{-- =========================================================================
     TAB 3 PENGATURAN: RIWAYAT PENGIRIMAN NOTIFIKASI (SIMULASI 3 PIHAK)
     ========================================================================= --}}
<div class="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden p-5 md:p-6 space-y-4">
    <div class="@container grid grid-cols-1 @3xl:grid-cols-12 items-center gap-3 border-b border-slate-100 pb-3.5">
        <div class="@3xl:col-span-8 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
                <svg class="w-4 h-4 text-[#003B73] shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                </svg>
                <h3 class="text-sm font-extrabold text-slate-800">
                    Riwayat Pengiriman Notifikasi
                </h3>
                <div class="inline-flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-600 text-white">
                        <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                        <span>Baru</span>
                    </span>
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#003B73] border border-blue-200">
                        <span class="w-1.5 h-1.5 rounded-full bg-[#003B73]"></span>
                        <span>Belum Dibaca</span>
                    </span>
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                        <svg class="w-2.5 h-2.5 shrink-0 text-slate-400" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
                        </svg>
                        <span>Dibaca</span>
                    </span>
                </div>
            </div>
            <p class="text-xs text-slate-400 mt-0.5">
                Log konfirmasi pesan otomatis ke Pelanggan, Personel Pendamping Lapangan, dan Administrator Layanan.
            </p>
        </div>
        <button type="button"
                onclick="renderNotificationLogs()"
                class="w-full @3xl:col-span-4 @3xl:w-auto @3xl:justify-self-end whitespace-nowrap inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-sm font-bold text-[#003B73] bg-slate-50 hover:bg-blue-50/70 border border-slate-200/90 transition-colors cursor-pointer">
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
            </svg>
            <span>Muat Ulang Log</span>
        </button>
    </div>

    <div class="rounded-xl border border-slate-200/80 overflow-hidden">
        <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
                <thead>
                    <tr class="bg-slate-50 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider border-b border-slate-200/80">
                        <th class="py-2.5 px-3">Waktu</th>
                        <th class="py-2.5 px-3">Penerima</th>
                        <th class="py-2.5 px-3">Saluran</th>
                        <th class="py-2.5 px-3">Ref. Target</th>
                        <th class="py-2.5 px-3">Ringkasan Pesan</th>
                        <th class="py-2.5 px-3 text-center">Status</th>
                        <th class="py-2.5 px-3 text-center">Aksi</th>
                    </tr>
                </thead>
                <tbody id="table-notif-logs-body" class="divide-y divide-slate-100 text-slate-700">
                    {{-- Diisi secara dinamis --}}
                </tbody>
            </table>
        </div>

        <div id="table-notif-logs-empty" class="hidden py-8 text-center text-slate-400 text-xs">
            Belum ada riwayat pengiriman notifikasi tercatat.
        </div>

        {{-- Footer Pagination Log Notifikasi --}}
        <div id="notif-logs-pagination-bar" class="px-4 py-3 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div class="flex flex-wrap items-center gap-3">
                <span id="notif-logs-pagination-info" class="font-semibold text-slate-600 tabular-nums">
                    Menampilkan 0–0 dari 0 log
                </span>
                <div class="flex items-center gap-1.5">
                    <label for="notif-logs-per-page" class="text-slate-500 font-medium">Tampilkan:</label>
                    <select id="notif-logs-per-page"
                            onchange="onNotifLogsPerPageChange()"
                            class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                        <option value="5" selected>5</option>
                        <option value="10">10</option>
                        <option value="25">25</option>
                    </select>
                </div>
            </div>
            <nav id="notif-logs-pagination-controls" aria-label="Navigasi halaman tabel log notifikasi" class="flex items-center gap-1.5 flex-wrap"></nav>
        </div>
    </div>
</div>
