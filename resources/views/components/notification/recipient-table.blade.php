{{-- =========================================================================
     KAWAN LRS — Tabel Daftar Penerima Email (Toggle Instan, Event Pill, Test, Hapus)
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
</div>
