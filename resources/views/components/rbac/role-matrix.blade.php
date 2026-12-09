{{-- =========================================================================
     KAWAN LRS — Daftar Role & Matriks Checkbox Permission Per Modul
     ========================================================================= --}}
<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
    {{-- Kolom Kiri: Daftar Role --}}
    <div class="lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-3">
        <div class="flex items-center justify-between gap-2">
            <h2 class="text-sm font-extrabold text-slate-800">Daftar Role</h2>
            <button type="button"
                    id="rbac-btn-add-role"
                    data-permission="role.manage"
                    onclick="window.KawanRbac && window.KawanRbac.openRoleModal()"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white text-[11px] font-extrabold cursor-pointer">
                <x-ri-add-line class="w-3.5 h-3.5" />
                <span>Tambah Role</span>
            </button>
        </div>

        <div id="rbac-role-list" class="space-y-2"></div>
    </div>

    {{-- Kolom Kanan: Matriks Permission Role Terpilih --}}
    <div class="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
        <div id="rbac-selected-role-title" class="pb-3 border-b border-slate-100">
            <span class="font-extrabold text-slate-800">Pilih Role</span>
        </div>

        <div id="rbac-role-matrix-body" class="space-y-3"></div>
    </div>
</div>
