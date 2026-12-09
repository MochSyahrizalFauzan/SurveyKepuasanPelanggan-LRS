{{-- =========================================================================
     KAWAN LRS — Modal Override Hak Akses Khusus Per Akun (3-State)
     Ikuti Role | Izinkan (Override) | Tolak (Override)
     ========================================================================= --}}
<div id="kawan-rbac-override-modal"
     class="fixed inset-0 z-[75] hidden items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
     role="dialog"
     aria-modal="true"
     aria-labelledby="rbac-override-title">

    <div class="w-full max-w-2xl max-h-[88vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        <div class="h-1.5 bg-gradient-to-r from-[#003B73] via-amber-500 to-[#D32F2F] shrink-0"></div>

        <div class="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-3 shrink-0">
            <div>
                <h3 id="rbac-override-title" class="text-base font-extrabold text-slate-800">
                    Override Hak Akses Per Akun
                </h3>
                <p id="rbac-override-subtitle" class="text-xs text-slate-500 mt-0.5"></p>
            </div>
            <button type="button"
                    onclick="window.KawanRbac && window.KawanRbac.closeOverrideModal()"
                    class="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer">
                <x-ri-close-line class="w-5 h-5" />
            </button>
        </div>

        <div id="rbac-override-list" class="flex-1 overflow-y-auto p-6 space-y-3"></div>

        <div class="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex justify-end gap-2 shrink-0">
            <button type="button" onclick="window.KawanRbac && window.KawanRbac.closeOverrideModal()" class="px-4 h-10 rounded-xl text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer">Batal</button>
            <button type="button" onclick="window.KawanRbac && window.KawanRbac.saveOverrides()" class="px-5 h-10 rounded-xl text-xs font-extrabold text-white bg-[#003B73] hover:bg-[#002B54] cursor-pointer">Simpan Override</button>
        </div>
    </div>
</div>
