{{-- =========================================================================
     SECTION: MANAJEMEN AKSES & AKUN (/admin#akses-akun)
     Sub-tab: Akun User | Role & Matriks Izin | Log Aktivitas
     ========================================================================= --}}
<div id="section-access" class="admin-section space-y-6 hidden">
    {{-- Header & Sub-tab Switcher --}}
    <div class="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-4">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
                <h1 class="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2.5">
                    <x-ri-shield-keyhole-line class="w-6 h-6 text-[#003B73]" />
                    <span>Manajemen Akses &amp; Akun (RBAC)</span>
                </h1>
                <p class="text-xs md:text-sm text-slate-500 mt-0.5">
                    Kelola akun admin, matriks hak akses per role, override izin per akun, serta jejak audit (Mode Prototipe localStorage).
                </p>
            </div>

            <button type="button"
                    id="rbac-btn-reset-default"
                    onclick="window.KawanRbac && window.KawanRbac.resetDefault()"
                    class="hidden whitespace-nowrap inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer shrink-0">
                <x-ri-restart-line class="w-4 h-4" />
                <span>Reset Data RBAC ke Default</span>
            </button>
        </div>

        <div class="inline-flex flex-wrap p-1 rounded-2xl bg-slate-100 border border-slate-200 gap-1" role="tablist">
            <button type="button"
                    id="rbac-subtab-users"
                    data-permission="user.manage,role.manage"
                    onclick="window.KawanRbac && window.KawanRbac.switchSubTab('users')"
                    class="px-4 py-2 rounded-xl text-xs font-extrabold bg-[#003B73] text-white shadow-xs cursor-pointer transition-all">
                Akun User
            </button>
            <button type="button"
                    id="rbac-subtab-roles"
                    data-permission="role.manage"
                    onclick="window.KawanRbac && window.KawanRbac.switchSubTab('roles')"
                    class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 cursor-pointer transition-all">
                Role &amp; Matriks Izin
            </button>
            <button type="button"
                    id="rbac-subtab-audit"
                    data-permission="audit.view"
                    onclick="window.KawanRbac && window.KawanRbac.switchSubTab('audit')"
                    class="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 cursor-pointer transition-all">
                Log Aktivitas
            </button>
        </div>
    </div>

    {{-- Sub-tab 1: Akun User --}}
    <div id="rbac-subpanel-users">
        <x-rbac.user-table />
    </div>

    {{-- Sub-tab 2: Role & Matriks Izin --}}
    <div id="rbac-subpanel-roles" class="hidden">
        <x-rbac.role-matrix />
    </div>

    {{-- Sub-tab 3: Log Aktivitas RBAC (Filter + Pagination Seragam) --}}
    <div id="rbac-subpanel-audit" class="hidden">
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 class="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                        <span>Log Aktivitas RBAC &amp; Autentikasi</span>
                        <span id="rbac-audit-count" class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-700 border border-slate-200 tabular-nums">0</span>
                    </h2>
                    <p class="text-[11px] text-slate-500 mt-0.5">Mencatat login, logout, perubahan role, matriks izin, user, dan override dalam waktu WIB (maks. 100 entri).</p>
                </div>
            </div>

            {{-- Bar Filter & Pencarian Log Aktivitas --}}
            <div class="px-5 py-3 bg-slate-50/60 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
                <div class="lg:col-span-7 relative">
                    <x-ri-search-line class="w-4 h-4 text-slate-400 pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
                    <input id="rbac-audit-search"
                           type="text"
                           oninput="window.KawanRbac && window.KawanRbac.onAuditFilterChange()"
                           placeholder="Cari aktor, email, target, atau rincian aktivitas..."
                           class="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100" />
                </div>
                <div class="lg:col-span-5">
                    <select id="rbac-audit-filter-action"
                            onchange="window.KawanRbac && window.KawanRbac.onAuditFilterChange()"
                            class="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                        <option value="all">Semua Jenis Aktivitas</option>
                        <option value="auth">Login / Logout</option>
                        <option value="role">Role &amp; Matriks Izin</option>
                        <option value="user">User &amp; Override</option>
                        <option value="reset">Reset Sistem</option>
                    </select>
                </div>
            </div>

            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse">
                    <thead>
                        <tr class="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <th class="px-4 py-3">Waktu</th>
                            <th class="px-4 py-3">Aktor</th>
                            <th class="px-4 py-3">Aksi</th>
                            <th class="px-4 py-3">Target &amp; Rincian</th>
                        </tr>
                    </thead>
                    <tbody id="rbac-audit-tbody" class="divide-y divide-slate-100"></tbody>
                </table>
            </div>

            {{-- Footer Pagination Seragam --}}
            <div id="rbac-audit-pagination-bar" class="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div class="flex flex-wrap items-center gap-3">
                    <span id="rbac-audit-pagination-info" class="font-semibold text-slate-600 tabular-nums">
                        Menampilkan 0–0 dari 0 aktivitas
                    </span>
                    <div class="flex items-center gap-1.5">
                        <label for="rbac-audit-per-page" class="text-slate-500 font-medium">Tampilkan:</label>
                        <select id="rbac-audit-per-page"
                                onchange="window.KawanRbac && window.KawanRbac.onAuditPerPageChange()"
                                class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            <option value="5">5</option>
                            <option value="10" selected>10</option>
                            <option value="25">25</option>
                        </select>
                    </div>
                </div>
                <nav id="rbac-audit-pagination-controls" aria-label="Navigasi halaman log aktivitas RBAC" class="flex items-center gap-1.5 flex-wrap"></nav>
            </div>
        </div>
    </div>
</div>
