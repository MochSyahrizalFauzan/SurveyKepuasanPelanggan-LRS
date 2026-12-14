{{-- =========================================================================
     KAWAN LRS — Area Drag-and-Drop Import Excel + Tombol Unduh Template
     ========================================================================= --}}
<div class="space-y-3">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p class="text-xs font-bold uppercase tracking-wider text-slate-400">
            Unggah File Excel (.xlsx / .xls / .csv)
        </p>
        <button type="button"
                id="kawan-import-template-btn"
                onclick="window.LrsExcelImport && window.LrsExcelImport.downloadTemplate()"
                class="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#003B73] bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors cursor-pointer">
            <x-ri-file-excel-2-line class="w-4 h-4 shrink-0" />
            <span id="kawan-import-template-label">Download Template Survei (.xlsx)</span>
        </button>
    </div>

    <label id="kawan-import-dropzone"
           for="kawan-import-file-input"
           ondragover="window.LrsExcelImport && window.LrsExcelImport.onDragOver(event)"
           ondragleave="window.LrsExcelImport && window.LrsExcelImport.onDragLeave()"
           ondrop="window.LrsExcelImport && window.LrsExcelImport.onDrop(event)"
           class="flex flex-col items-center justify-center text-center gap-2 p-6 rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#003B73] bg-slate-50/70 hover:bg-blue-50/30 transition-all cursor-pointer">
        <div class="w-11 h-11 rounded-2xl bg-[#003B73]/10 text-[#003B73] flex items-center justify-center">
            <x-ri-upload-cloud-2-line class="w-6 h-6" />
        </div>
        <div class="space-y-1 max-w-lg">
            <p id="kawan-import-dropzone-title" class="text-sm font-extrabold text-slate-800">
                Tarik &amp; lepas file Excel Survei di sini
            </p>
            <p id="kawan-import-dropzone-hint" class="text-xs text-slate-500 leading-relaxed">
                Mendukung Template Resmi (sheet &ldquo;Import Survei&rdquo;), File Rekap Multi-Sheet LRS (All + tab proyek), &amp; File Export Sistem (.xlsx/.xls/.csv)
            </p>
        </div>
        <span class="mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-2xs">
            <x-ri-folder-open-line class="w-3.5 h-3.5 text-[#003B73]" />
            <span>Pilih File dari Komputer</span>
        </span>
        <input id="kawan-import-file-input"
               type="file"
               accept=".xlsx,.xls,.csv"
               onchange="window.LrsExcelImport && window.LrsExcelImport.onFileInputChange(event)"
               class="sr-only" />
    </label>

    {{-- Indikator Loading Lazy SheetJS --}}
    <div id="kawan-import-loading" class="hidden items-center justify-center gap-2 py-2 text-xs font-bold text-[#003B73]">
        <span class="w-4 h-4 rounded-full border-2 border-[#003B73] border-t-transparent animate-spin inline-block"></span>
        <span>Membaca &amp; memvalidasi workbook Excel...</span>
    </div>
</div>
