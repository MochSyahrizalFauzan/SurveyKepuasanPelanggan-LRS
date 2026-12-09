{{-- =========================================================================
     KAWAN LRS — Tabel Riwayat 20 Pengiriman Email Terakhir
     ========================================================================= --}}
<div class="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
    <div class="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div>
            <h2 class="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                <x-ri-history-line class="w-4 h-4 text-[#003B73]" />
                <span>Riwayat Pengiriman Email (20 Terbaru)</span>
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
</div>
