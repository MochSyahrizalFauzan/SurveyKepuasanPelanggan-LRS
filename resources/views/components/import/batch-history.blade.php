{{-- =========================================================================
     KAWAN LRS — Riwayat Batch Import Independen & Tombol Rollback 1-Klik
     ========================================================================= --}}
<div class="space-y-2.5 pt-4 border-t border-slate-200">
    <div class="flex items-center justify-between gap-2">
        <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <x-ri-history-line class="w-4 h-4 text-[#003B73]" />
            <span>Riwayat Batch &amp; Rollback Independen</span>
        </h3>
        <span class="text-[11px] text-slate-400">
            Rollback hanya menghapus batch pada tab aktif
        </span>
    </div>

    <div id="kawan-import-batch-list" class="space-y-2 max-h-48 overflow-y-auto pr-1"></div>
</div>
