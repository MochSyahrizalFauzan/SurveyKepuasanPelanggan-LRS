{{-- =========================================================================
     KAWAN LRS — Modal Utama Import Excel Terpisah (Tab Survei | Tab Keluhan)
     ========================================================================= --}}
<div id="kawan-excel-import-modal"
     class="fixed inset-0 z-[65] hidden items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
     role="dialog"
     aria-modal="true"
     aria-labelledby="kawan-import-modal-title">

    <div class="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        {{-- Garis Aksen Korporat LRS --}}
        <div class="h-1.5 bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F] shrink-0"></div>

        {{-- Header Modal --}}
        <div class="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4 shrink-0">
            <div>
                <h2 id="kawan-import-modal-title" class="text-lg font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                    <x-ri-file-excel-2-line class="w-5 h-5 text-[#003B73]" />
                    <span>Import Data Excel — KAWAN LRS</span>
                </h2>
                <p class="text-xs text-slate-500 mt-0.5">
                    Pilih tab Survei atau Keluhan untuk mengimpor data dan melakukan rollback secara independen.
                </p>
            </div>
            <button type="button"
                    onclick="window.LrsExcelImport && window.LrsExcelImport.closeModal()"
                    aria-label="Tutup modal import"
                    class="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
                <x-ri-close-line class="w-5 h-5" />
            </button>
        </div>

        {{-- Switcher 2 Tab Terpisah --}}
        <div class="px-6 pt-4 shrink-0">
            <div class="flex p-1 rounded-2xl bg-slate-100 border border-slate-200 gap-1" role="tablist">
                <button type="button"
                        id="kawan-import-tab-survey"
                        role="tab"
                        aria-selected="true"
                        data-permission="import.survey"
                        data-permission-mode="disable"
                        onclick="window.LrsExcelImport && window.LrsExcelImport.switchTab('survey')"
                        class="flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all bg-[#003B73] text-white shadow-xs cursor-pointer">
                    Import Survei
                </button>
                <button type="button"
                        id="kawan-import-tab-complaint"
                        role="tab"
                        aria-selected="false"
                        data-permission="import.complaint"
                        data-permission-mode="disable"
                        onclick="window.LrsExcelImport && window.LrsExcelImport.switchTab('complaint')"
                        class="flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 cursor-pointer">
                    Import Keluhan
                </button>
            </div>
        </div>

        {{-- Body Scrollable --}}
        <div class="flex-1 overflow-y-auto px-6 py-4 space-y-5">
            <x-import.dropzone />
            <x-import.preview />
            <x-import.batch-history />
        </div>

        {{-- Footer Aksi --}}
        <div class="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5 shrink-0">
            <button type="button"
                    onclick="window.LrsExcelImport && window.LrsExcelImport.closeModal()"
                    class="w-full sm:w-auto px-4 h-10 rounded-xl text-xs font-bold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer">
                Tutup
            </button>
            <button type="button"
                    id="kawan-import-commit-btn"
                    disabled
                    onclick="window.LrsExcelImport && window.LrsExcelImport.commit()"
                    class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 h-10 rounded-xl text-xs sm:text-sm font-extrabold text-white bg-[#003B73] hover:bg-[#002B54] disabled:opacity-45 disabled:cursor-not-allowed transition-all shadow-sm cursor-pointer">
                <x-ri-check-double-line class="w-4 h-4 shrink-0" />
                <span id="kawan-import-commit-label">Impor Data Survei</span>
            </button>
        </div>
    </div>
</div>
