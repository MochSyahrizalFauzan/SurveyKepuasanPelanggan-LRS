{{-- =========================================================================
     KAWAN LRS — Modal Tambah / Edit Role
     ========================================================================= --}}
<div id="kawan-rbac-role-modal"
     class="fixed inset-0 z-[75] hidden items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
     role="dialog"
     aria-modal="true"
     aria-labelledby="rbac-role-modal-title">

    <div class="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div class="h-1.5 bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F]"></div>

        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 id="rbac-role-modal-title" class="text-base font-extrabold text-slate-800">Tambah Role Baru</h3>
            <button type="button"
                    onclick="window.KawanRbac && window.KawanRbac.closeRoleModal()"
                    class="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer">
                <x-ri-close-line class="w-5 h-5" />
            </button>
        </div>

        <form onsubmit="window.KawanRbac && window.KawanRbac.submitRoleModal(event)" class="p-6 space-y-3.5">
            <input type="hidden" id="rbac-role-id" value="" />

            <div>
                <label for="rbac-role-name" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Nama Role</label>
                <input id="rbac-role-name" type="text" required placeholder="Contoh: Koordinator Lapangan" class="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm" />
            </div>

            <div>
                <label for="rbac-role-description" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Deskripsi Singkat</label>
                <textarea id="rbac-role-description" rows="3" placeholder="Jelaskan lingkup akses role ini..." class="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm"></textarea>
            </div>

            <div class="pt-2 flex justify-end gap-2">
                <button type="button" onclick="window.KawanRbac && window.KawanRbac.closeRoleModal()" class="px-4 h-10 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer">Batal</button>
                <button type="submit" class="px-5 h-10 rounded-xl text-xs font-extrabold text-white bg-[#003B73] hover:bg-[#002B54] cursor-pointer">Simpan Role</button>
            </div>
        </form>
    </div>
</div>
