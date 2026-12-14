{{-- =========================================================================
     KAWAN LRS — Pratinjau Deteksi Format, Ringkasan Validasi, & Tabel Baris
     ========================================================================= --}}
<div id="kawan-import-preview-empty" class="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-center text-xs text-slate-400">
    Unggah file Excel di atas untuk melihat deteksi format sheet, hasil validasi, dan pratinjau baris sebelum disimpan.
</div>

<div id="kawan-import-preview-panel" class="hidden space-y-4">
    {{-- Deteksi Format & Opsi Sheet AP (cancel) --}}
    <div class="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2.5">
        <div id="kawan-import-detection-meta"></div>

        <label id="kawan-import-cancel-sheet-wrap" class="hidden items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer select-none">
            <input id="kawan-import-include-cancelled"
                   type="checkbox"
                   onchange="window.LrsExcelImport && window.LrsExcelImport.toggleIncludeCancelled(this.checked)"
                   class="rounded border-slate-300 text-[#003B73] focus:ring-[#003B73]" />
            <span>Sertakan sheet <code class="px-1 py-0.5 rounded bg-slate-200/70 text-[11px]">AP (cancel)</code> (default diabaikan)</span>
        </label>
    </div>

    {{-- 4 Kartu Ringkasan Validasi --}}
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div class="rounded-xl border border-slate-200 bg-white p-3">
            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Baris Sumber</div>
            <div id="kawan-import-stat-total" class="text-xl font-black text-slate-800 mt-0.5 tabular-nums">0</div>
        </div>
        <div class="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
            <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Siap Impor</div>
            <div id="kawan-import-stat-valid" class="text-xl font-black text-emerald-700 mt-0.5 tabular-nums">0</div>
            <div id="kawan-import-stat-breakdown" class="text-[10px] font-bold text-emerald-700/80 mt-0.5 leading-snug"></div>
        </div>
        <div class="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
            <div class="text-[10px] font-bold uppercase tracking-wider text-amber-700">Duplikat Dilewati</div>
            <div id="kawan-import-stat-dup" class="text-xl font-black text-amber-700 mt-0.5 tabular-nums">0</div>
        </div>
        <div class="rounded-xl border border-rose-200 bg-rose-50/60 p-3">
            <div class="text-[10px] font-bold uppercase tracking-wider text-rose-700">Error Validasi</div>
            <div id="kawan-import-stat-err" class="text-xl font-black text-rose-700 mt-0.5 tabular-nums">0</div>
        </div>
    </div>

    {{-- Blok Penyesuaian Otomatis Diterapkan (Expandable) --}}
    <div id="kawan-import-adjustments" class="hidden"></div>

    {{-- Daftar Error / Warning --}}
    <div id="kawan-import-alerts" class="space-y-2"></div>

    {{-- Tabel Pratinjau Baris --}}
    <div class="rounded-xl border border-slate-200 overflow-hidden">
        <div class="px-3.5 py-2 bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Pratinjau Data Valid (Maks. 8 Baris Pertama)
        </div>
        <div class="overflow-x-auto">
            <table class="w-full border-collapse">
                <thead id="kawan-import-preview-thead"></thead>
                <tbody id="kawan-import-preview-tbody" class="bg-white"></tbody>
            </table>
        </div>
    </div>

    {{-- Pilihan Mode Import --}}
    <div class="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
        <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Mode Penyimpanan</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label class="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-[#003B73]/40">
                <input type="radio"
                       name="kawan_import_mode"
                       value="append"
                       checked
                       onchange="window.LrsExcelImport && window.LrsExcelImport.setMode('append')"
                       class="text-[#003B73] focus:ring-[#003B73]" />
                <span id="kawan-import-mode-append-label" class="text-xs font-bold text-slate-700">
                    Tambahkan ke Data Survei Eksisting (Default)
                </span>
            </label>
            <label class="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer hover:border-amber-400">
                <input type="radio"
                       name="kawan_import_mode"
                       value="replace"
                       onchange="window.LrsExcelImport && window.LrsExcelImport.setMode('replace')"
                       class="text-amber-600 focus:ring-amber-500" />
                <span id="kawan-import-mode-replace-label" class="text-xs font-bold text-slate-700">
                    Ganti Data Survei Sementara (Simulasi Uji)
                </span>
            </label>
        </div>
    </div>
</div>
