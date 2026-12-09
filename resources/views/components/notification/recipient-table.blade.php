{{-- =========================================================================
     KAWAN LRS — Tabel Daftar Penerima Email (Filter + Pagination Seragam)
     ========================================================================= --}}
<div class="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
    <div class="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
            <h2 class="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                <x-ri-team-line class="w-4 h-4 text-[#003B73]" />
                <span>Daftar Penerima Notifikasi</span>
                <span id="notif-recipients-count" class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-50 text-[#003B73] border border-blue-200 tabular-nums">0</span>
            </h2>
            <p class="text-[11px] text-slate-500 mt-0.5">
                Matikan saklar utama untuk menonaktifkan email sementara tanpa menghapus data.
            </p>
        </div>
        <button type="button"
                onclick="window.LrsEmailNotifications && window.LrsEmailNotifications.load()"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 cursor-pointer">
            <x-ri-refresh-line class="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
        </button>
    </div>

    {{-- Bar Filter & Pencarian Penerima --}}
    <div class="px-5 py-3 bg-slate-50/60 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
        <div class="lg:col-span-5 relative">
            <x-ri-search-line class="w-4 h-4 text-slate-400 pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
            <input id="notif-recipients-search"
                   type="text"
                   oninput="window.LrsEmailNotifications && window.LrsEmailNotifications.onRecipientsFilterChange()"
                   placeholder="Cari nama, email, atau catatan..."
                   class="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100" />
        </div>
        <div class="lg:col-span-3">
            <select id="notif-recipients-filter-status"
                    onchange="window.LrsEmailNotifications && window.LrsEmailNotifications.onRecipientsFilterChange()"
                    class="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
            </select>
        </div>
        <div class="lg:col-span-4">
            <select id="notif-recipients-filter-event"
                    onchange="window.LrsEmailNotifications && window.LrsEmailNotifications.onRecipientsFilterChange()"
                    class="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                <option value="all">Semua Event Langganan</option>
                <option value="notify_survey">Survei Baru</option>
                <option value="notify_low_score">Alert Skor &lt; 4</option>
                <option value="notify_complaint">Keluhan Baru</option>
            </select>
        </div>
    </div>

    <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
            <thead>
                <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th class="px-4 py-3">Penerima</th>
                    <th class="px-4 py-3 text-center">Aktif</th>
                    <th class="px-4 py-3">Event Notifikasi</th>
                    <th class="px-4 py-3 text-right">Aksi</th>
                </tr>
            </thead>
            <tbody id="notif-recipients-tbody" class="divide-y divide-slate-100 text-xs">
                <tr>
                    <td colspan="4" class="px-4 py-8 text-center text-slate-400">
                        Memuat daftar penerima notifikasi...
                    </td>
                </tr>
            </tbody>
        </table>
    </div>

    {{-- Footer Pagination Seragam --}}
    <div id="notif-recipients-pagination-bar" class="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-3">
            <span id="notif-recipients-pagination-info" class="font-semibold text-slate-600 tabular-nums">
                Menampilkan 0–0 dari 0 penerima
            </span>
            <div class="flex items-center gap-1.5">
                <label for="notif-recipients-per-page" class="text-slate-500 font-medium">Tampilkan:</label>
                <select id="notif-recipients-per-page"
                        onchange="window.LrsEmailNotifications && window.LrsEmailNotifications.onRecipientsPerPageChange()"
                        class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                    <option value="5">5</option>
                    <option value="10" selected>10</option>
                    <option value="25">25</option>
                </select>
            </div>
        </div>
        <nav id="notif-recipients-pagination-controls" aria-label="Navigasi halaman penerima email" class="flex items-center gap-1.5 flex-wrap"></nav>
    </div>
</div>
