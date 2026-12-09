{{-- =========================================================================
     KAWAN LRS — Tabel Riwayat Pengiriman Email (Filter + Pagination Seragam)
     ========================================================================= --}}
<div class="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
    <div class="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
            <h2 class="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                <x-ri-history-line class="w-4 h-4 text-[#003B73]" />
                <span>Riwayat Pengiriman Email</span>
                <span id="notif-logs-count" class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-700 border border-slate-200 tabular-nums">0</span>
            </h2>
            <p class="text-[11px] text-slate-500 mt-0.5">
                Tersimpan otomatis di server (<code class="text-[10px]">storage/app/kawan/notification_logs.json</code>, rotasi maks. 100 entri).
            </p>
        </div>

        <div class="flex items-center gap-2">
            <button type="button"
                    onclick="window.LrsEmailNotifications && window.LrsEmailNotifications.load()"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 cursor-pointer">
                <x-ri-refresh-line class="w-3.5 h-3.5" />
                <span>Refresh</span>
            </button>
            <button type="button"
                    id="notif-clear-logs-btn"
                    onclick="window.LrsEmailNotifications && window.LrsEmailNotifications.clearLogs()"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer">
                <x-ri-delete-bin-line class="w-3.5 h-3.5" />
                <span>Bersihkan Log</span>
            </button>
        </div>
    </div>

    {{-- Bar Filter & Pencarian Riwayat Log --}}
    <div class="px-5 py-3 bg-slate-50/60 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
        <div class="lg:col-span-5 relative">
            <x-ri-search-line class="w-4 h-4 text-slate-400 pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
            <input id="notif-logs-search"
                   type="text"
                   oninput="window.LrsEmailNotifications && window.LrsEmailNotifications.onLogsFilterChange()"
                   placeholder="Cari email penerima, subjek, atau pesan..."
                   class="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100" />
        </div>
        <div class="lg:col-span-4">
            <select id="notif-logs-filter-event"
                    onchange="window.LrsEmailNotifications && window.LrsEmailNotifications.onLogsFilterChange()"
                    class="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                <option value="all">Semua Event</option>
                <option value="survey_submitted">Survei Baru</option>
                <option value="survey_low_score">Alert Skor &lt; 4</option>
                <option value="complaint_submitted">Keluhan Baru</option>
                <option value="test_email">Uji Coba</option>
            </select>
        </div>
        <div class="lg:col-span-3">
            <select id="notif-logs-filter-status"
                    onchange="window.LrsEmailNotifications && window.LrsEmailNotifications.onLogsFilterChange()"
                    class="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                <option value="all">Semua Status</option>
                <option value="sent">Terkirim</option>
                <option value="logged">Log Lokal</option>
                <option value="failed">Gagal</option>
            </select>
        </div>
    </div>

    <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
            <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th class="px-4 py-3">Waktu (WIB)</th>
                    <th class="px-4 py-3">Event</th>
                    <th class="px-4 py-3">Penerima</th>
                    <th class="px-4 py-3">Status</th>
                    <th class="px-4 py-3">Ringkasan / Pesan</th>
                </tr>
            </thead>
            <tbody id="notif-logs-tbody" class="divide-y divide-slate-100 text-xs">
                <tr>
                    <td colspan="5" class="px-4 py-8 text-center text-slate-400">
                        Belum ada riwayat pengiriman email.
                    </td>
                </tr>
            </tbody>
        </table>
    </div>

    {{-- Footer Pagination Seragam --}}
    <div id="notif-logs-pagination-bar" class="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-3">
            <span id="notif-logs-pagination-info" class="font-semibold text-slate-600 tabular-nums">
                Menampilkan 0–0 dari 0 log
            </span>
            <div class="flex items-center gap-1.5">
                <label for="notif-logs-per-page" class="text-slate-500 font-medium">Tampilkan:</label>
                <select id="notif-logs-per-page"
                        onchange="window.LrsEmailNotifications && window.LrsEmailNotifications.onLogsPerPageChange()"
                        class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                    <option value="5">5</option>
                    <option value="10" selected>10</option>
                    <option value="25">25</option>
                </select>
            </div>
        </div>
        <nav id="notif-logs-pagination-controls" aria-label="Navigasi halaman riwayat email" class="flex items-center gap-1.5 flex-wrap"></nav>
    </div>
</div>
