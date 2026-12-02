{{-- =========================================================================
     SECTION 5: KELOLA PROYEK & PERSONEL PENDAMPING LRS
     ========================================================================= --}}
<div id="section-projects-personnel" class="admin-section space-y-6 hidden">

    {{-- 1. HEADER DENGAN SUB-TAB SWITCHER --}}
    <div class="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
            <div class="flex items-center gap-2">
                <h1 class="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
                    Proyek & Personel Pendamping
                </h1>
            </div>
            <p class="text-xs md:text-sm text-slate-500 mt-1">
                Kelola master data proyek aktif LRS serta direktori personel pendamping lapangan yang bertugas.
            </p>
        </div>

        {{-- Sub-Tab Switcher --}}
        <div class="inline-flex p-1 rounded-2xl bg-slate-100 border border-slate-200 self-start md:self-auto" role="tablist">
            <button type="button"
                    id="subtab-btn-projects"
                    onclick="switchProyekPersonelSubtab('projects')"
                    class="px-4 py-2 rounded-xl text-xs font-bold transition-all bg-[#003B73] text-white shadow-sm flex items-center gap-1.5 cursor-pointer">
                <span>Daftar Proyek (<span id="count-subtab-projects">0</span>)</span>
            </button>
            <button type="button"
                    id="subtab-btn-personnel"
                    onclick="switchProyekPersonelSubtab('personnel')"
                    class="px-4 py-2 rounded-xl text-xs font-bold transition-all text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 flex items-center gap-1.5 cursor-pointer">
                <span>Personel Pendamping (<span id="count-subtab-personnel">0</span>)</span>
            </button>
        </div>
    </div>

    {{-- 2. KONTEN SUB-TAB 1: DAFTAR PROYEK (lrs_projects_data) --}}
    <div id="subtab-content-projects" class="space-y-4">
        <div class="@container bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs">
            <div class="grid grid-cols-1 @2xl:grid-cols-12 gap-3 items-center">
                <div class="@2xl:col-span-8 min-w-0">
                    <h3 class="text-base font-extrabold text-slate-800 tracking-tight">
                        Master Proyek Pekerjaan
                    </h3>
                    <p class="text-xs text-slate-400">
                        Proyek yang terdaftar di sini otomatis muncul di filter Ringkasan dan Generator QR Code.
                    </p>
                </div>
                <button type="button"
                        id="btn-add-project"
                        onclick="openProjectModal('add')"
                        data-permission="projects.manage"
                        data-permission-mode="hide"
                        class="w-full @2xl:col-span-4 @2xl:w-auto @2xl:justify-self-end whitespace-nowrap inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-bold text-sm shadow-sm shadow-[#003B73]/20 hover:shadow-md transition-all cursor-pointer">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Tambah Proyek Baru</span>
                </button>
            </div>
        </div>

        {{-- Tabel Master Proyek --}}
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden">
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr class="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                            <th class="py-3 px-4">Kode Kontrak</th>
                            <th class="py-3 px-4">Nama Proyek</th>
                            <th class="py-3 px-4">Instansi Klien</th>
                            <th class="py-3 px-4 text-center">Target Responden</th>
                            <th class="py-3 px-4 text-center">Partisipasi Masuk</th>
                            <th class="py-3 px-4 text-center">Realisasi Survei &amp; QR Aktif</th>
                            <th class="py-3 px-4 text-center">Status</th>
                            <th class="py-3 px-4 text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="table-projects-body" class="divide-y divide-slate-100 text-slate-700">
                        {{-- Diisi secara dinamis oleh JS --}}
                    </tbody>
                </table>
            </div>

            <div id="table-projects-empty" class="hidden py-10 text-center text-slate-400 text-xs">
                Belum ada proyek yang ditambahkan. Silakan klik "+ Tambah Proyek Baru".
            </div>

            {{-- Footer Pagination Master Proyek --}}
            <div id="projects-pagination-bar" class="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div class="flex flex-wrap items-center gap-3">
                    <span id="projects-pagination-info" class="font-semibold text-slate-600 tabular-nums">
                        Menampilkan 0–0 dari 0 proyek
                    </span>
                    <div class="flex items-center gap-1.5">
                        <label for="projects-per-page" class="text-slate-500 font-medium">Tampilkan:</label>
                        <select id="projects-per-page"
                                onchange="onProjectsPerPageChange()"
                                class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            <option value="5" selected>5</option>
                            <option value="10">10</option>
                            <option value="25">25</option>
                        </select>
                    </div>
                </div>
                <nav id="projects-pagination-controls" aria-label="Navigasi halaman tabel proyek" class="flex items-center gap-1.5 flex-wrap"></nav>
            </div>
        </div>
    </div>

    {{-- 3. KONTEN SUB-TAB 2: PERSONEL PENDAMPING (lrs_personnel_data) --}}
    <div id="subtab-content-personnel" class="space-y-4 hidden">
        <div class="@container bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-2xs">
            <div class="grid grid-cols-1 @2xl:grid-cols-12 gap-3 items-center">
                <div class="@2xl:col-span-8 min-w-0">
                    <h3 class="text-base font-extrabold text-slate-800 tracking-tight">
                        Direktori Personel Pendamping LRS
                    </h3>
                    <p class="text-xs text-slate-400">
                        Personel yang bertugas mendampingi klien dan menerima notifikasi hasil survei via simulasi WhatsApp.
                    </p>
                </div>
                <button type="button"
                        id="btn-add-personnel"
                        onclick="openPersonnelModal('add')"
                        data-permission="projects.manage"
                        data-permission-mode="hide"
                        class="w-full @2xl:col-span-4 @2xl:w-auto @2xl:justify-self-end whitespace-nowrap inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-bold text-sm shadow-sm shadow-[#003B73]/20 hover:shadow-md transition-all cursor-pointer">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Tambah Personel Baru</span>
                </button>
            </div>
        </div>

        {{-- Tabel Personel --}}
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_12px_rgba(15,23,42,0.04)] overflow-hidden">
            <div class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                    <thead>
                        <tr class="bg-slate-50/90 border-b border-slate-200/80 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                            <th class="py-3 px-4">Nama Lengkap</th>
                            <th class="py-3 px-4">Divisi / Unit Kerja</th>
                            <th class="py-3 px-4">No. WhatsApp</th>
                            <th class="py-3 px-4">Email LRS</th>
                            <th class="py-3 px-4 text-center">Survei Terkait</th>
                            <th class="py-3 px-4 text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="table-personnel-body" class="divide-y divide-slate-100 text-slate-700">
                        {{-- Diisi secara dinamis oleh JS --}}
                    </tbody>
                </table>
            </div>

            <div id="table-personnel-empty" class="hidden py-10 text-center text-slate-400 text-xs">
                Belum ada personel yang ditambahkan. Silakan klik "+ Tambah Personel Baru".
            </div>

            {{-- Footer Pagination Personel Pendamping --}}
            <div id="personnel-pagination-bar" class="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div class="flex flex-wrap items-center gap-3">
                    <span id="personnel-pagination-info" class="font-semibold text-slate-600 tabular-nums">
                        Menampilkan 0–0 dari 0 personel
                    </span>
                    <div class="flex items-center gap-1.5">
                        <label for="personnel-per-page" class="text-slate-500 font-medium">Tampilkan:</label>
                        <select id="personnel-per-page"
                                onchange="onPersonnelPerPageChange()"
                                class="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                            <option value="5" selected>5</option>
                            <option value="10">10</option>
                            <option value="25">25</option>
                        </select>
                    </div>
                </div>
                <nav id="personnel-pagination-controls" aria-label="Navigasi halaman tabel personel" class="flex items-center gap-1.5 flex-wrap"></nav>
            </div>
        </div>
    </div>

</div>
