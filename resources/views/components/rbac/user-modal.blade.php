{{-- =========================================================================
     KAWAN LRS — Modal Tambah / Edit Akun User
     ========================================================================= --}}
<div id="kawan-rbac-user-modal"
     class="fixed inset-0 z-[75] hidden items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs"
     role="dialog"
     aria-modal="true"
     aria-labelledby="rbac-user-modal-title">

    <div class="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div class="h-1.5 bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F]"></div>

        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 id="rbac-user-modal-title" class="text-base font-extrabold text-slate-800">Tambah Akun User</h3>
            <button type="button"
                    onclick="window.KawanRbac && window.KawanRbac.closeUserModal()"
                    class="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer">
                <x-ri-close-line class="w-5 h-5" />
            </button>
        </div>

        <form onsubmit="window.KawanRbac && window.KawanRbac.submitUserModal(event)" class="p-6 space-y-3.5">
            <input type="hidden" id="rbac-user-id" value="" />

            <div>
                <label for="rbac-user-name" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Nama Lengkap</label>
                <input id="rbac-user-name" type="text" required class="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm" />
            </div>

            <div>
                <label for="rbac-user-email" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Email</label>
                <input id="rbac-user-email" type="email" required class="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm" />
            </div>

            <div>
                <label for="rbac-user-password" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Kata Sandi <span class="font-normal text-slate-400">(kosongkan saat edit jika tidak diubah)</span></label>
                <input id="rbac-user-password" type="password" class="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm" />
            </div>

            <div>
                <label for="rbac-user-role" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">Role Akses</label>
                <select id="rbac-user-role" required class="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm font-semibold text-slate-700"></select>
            </div>

            <label class="inline-flex items-center gap-2 pt-1 cursor-pointer">
                <input id="rbac-user-active" type="checkbox" checked class="rounded border-slate-300 text-[#003B73]" />
                <span class="text-xs font-bold text-slate-700">Akun Aktif</span>
            </label>

            <div class="pt-3 flex justify-end gap-2">
                <button type="button" onclick="window.KawanRbac && window.KawanRbac.closeUserModal()" class="px-4 h-10 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer">Batal</button>
                <button type="submit" class="px-5 h-10 rounded-xl text-xs font-extrabold text-white bg-[#003B73] hover:bg-[#002B54] cursor-pointer">Simpan Akun</button>
            </div>
        </form>
    </div>
</div>
