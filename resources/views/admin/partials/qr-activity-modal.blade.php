{{-- =========================================================================
     MODAL DETAIL LOG AKTIVITAS & KONVERSI QR CODE
     ========================================================================= --}}
<div id="qrActivityModal"
     class="fixed inset-0 z-50 hidden items-end sm:items-center justify-center bg-slate-900/60 backdrop-blur-sm sm:p-4 overflow-y-auto"
     role="dialog"
     aria-modal="true"
     aria-labelledby="qr-modal-title">

    <div class="bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200/90 shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden">

        {{-- Garis Aksen Tri-Warna Khas Len --}}
        <div class="h-1 w-full bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F] shrink-0"></div>

        {{-- Header Modal --}}
        <div class="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-slate-50/80 shrink-0">
            <div class="min-w-0 space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                    <span id="qr-modal-id-badge" class="px-2.5 py-0.5 rounded-full text-[11px] font-black font-mono bg-[#003B73] text-white">
                        QR-2026-001
                    </span>
                    <span id="qr-modal-category-badge" class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-50 text-[#003B73] border border-blue-200/80">
                        Semua Lingkup
                    </span>
                    <span id="qr-modal-status-badge" class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border bg-slate-100 text-slate-600 border-slate-200">
                        Belum Dibuka
                    </span>
                    <span id="qr-modal-lifecycle-badge" class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border bg-emerald-50 text-emerald-700 border-emerald-200">
                        Aktif
                    </span>
                </div>
                <h2 id="qr-modal-title" class="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight truncate">
                    Log Aktivitas &amp; Konversi QR
                </h2>
                <p id="qr-modal-project-subtitle" class="text-xs text-slate-500 truncate">
                    PT Len Railway Systems
                </p>
                <a id="qr-modal-short-url" href="#" target="_blank" rel="noopener noreferrer" class="block break-words font-mono text-[10px] text-blue-700 hover:underline"></a>
                <p id="qr-modal-lifecycle-detail" class="text-[11px] font-semibold text-slate-500 truncate hidden"></p>
            </div>

            <button type="button"
                    id="btn-close-qr-activity-modal"
                    onclick="closeQrActivityModal()"
                    title="Tutup Modal Log"
                    aria-label="Tutup Modal Log Aktivitas QR"
                    class="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer shrink-0">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>

        {{-- Ringkasan Statistik Konversi QR & Funnel --}}
        <div class="px-5 py-4 border-b border-slate-100 bg-slate-50/40 space-y-3 shrink-0">
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div class="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-2xs">
                    <span class="block text-[10px] font-bold uppercase text-slate-400">Dibuka / Dipindai</span>
                    <span id="qr-modal-open-count" class="text-base sm:text-lg font-black text-sky-700 tabular-nums">0x</span>
                    <span id="qr-modal-last-opened-at" class="block text-[10px] text-slate-400 truncate mt-0.5">Belum dibuka</span>
                </div>
                <div class="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-2xs">
                    <span class="block text-[10px] font-bold uppercase text-slate-400">Selesai Dikirim</span>
                    <span id="qr-modal-submit-count" class="text-base sm:text-lg font-black text-emerald-600 tabular-nums">0x</span>
                    <span id="qr-modal-last-submitted-at" class="block text-[10px] text-slate-400 truncate mt-0.5">Belum terisi</span>
                </div>
                <div class="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-2xs">
                    <span class="block text-[10px] font-bold uppercase text-slate-400">Tingkat Konversi</span>
                    <span id="qr-modal-conversion-rate" class="text-base sm:text-lg font-black text-[#003B73] tabular-nums">0.0%</span>
                    <span id="qr-modal-drop-summary" class="block text-[10px] text-slate-400 truncate mt-0.5">Rasio selesai vs buka</span>
                </div>
                <div class="bg-white rounded-xl p-2.5 border border-slate-200/80 shadow-2xs">
                    <span class="block text-[10px] font-bold uppercase text-slate-400">Perangkat Terakhir</span>
                    <span id="qr-modal-last-device" class="text-sm font-extrabold text-slate-800 block mt-1 truncate">—</span>
                    <span id="qr-modal-contract-code" class="block text-[10px] font-mono text-slate-400 truncate mt-0.5">—</span>
                </div>
            </div>

            {{-- Bar Konversi & Tautan Cepat --}}
            <div class="bg-white rounded-xl p-3 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1">
                        <span>Progres Konversi Kunjungan → Survei Selesai</span>
                        <span id="qr-modal-funnel-label" class="text-[#003B73] font-extrabold tabular-nums">0 / 0</span>
                    </div>
                    <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
                        <div id="qr-modal-funnel-bar" class="h-full bg-emerald-500 rounded-full transition-all duration-300" style="width: 0%;"></div>
                    </div>
                </div>
                <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button type="button"
                            id="qr-modal-extend-btn"
                            onclick="openActiveModalQrLifecycle('extend')"
                            data-permission="qr.create"
                            data-permission-mode="disable"
                            class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition-colors cursor-pointer">
                        Perpanjang
                    </button>
                    <button type="button"
                            id="qr-modal-revoke-btn"
                            onclick="openActiveModalQrLifecycle('revoke')"
                            data-permission="qr.revoke"
                            data-permission-mode="disable"
                            class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer">
                        Cabut Tautan
                    </button>
                    <button type="button"
                            id="qr-modal-copy-btn"
                            onclick="copyActiveModalQrUrl()"
                            class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer">
                        Salin Tautan
                    </button>
                    <a id="qr-modal-open-link"
                       href="#"
                       target="_blank"
                       rel="noopener noreferrer"
                       class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-blue-50 hover:bg-blue-100 text-[#003B73] border border-blue-200/80 transition-colors">
                        Uji Tautan
                    </a>
                </div>
            </div>
        </div>

        {{-- Body Daftar Kronologis Sesi Kunjungan --}}
        <div class="@container p-5 overflow-y-auto flex-1 space-y-3.5">
            <div class="grid grid-cols-1 @xl:grid-cols-12 items-center gap-2.5">
                <div class="@xl:col-span-6 min-w-0">
                    <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                        Riwayat Sesi Kunjungan (1 Kartu = 1 Kunjungan)
                    </h3>
                    <p id="qr-modal-log-summary-text" class="text-[11px] text-slate-400 mt-0.5">
                        Setiap kartu menampilkan waktu tautan dibuka hingga selesai dikirim dalam satu sesi yang sama.
                    </p>
                </div>

                {{-- Filter Status Sesi di Modal --}}
                <div class="@xl:col-span-6 @xl:justify-self-end grid grid-cols-3 @xl:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80 w-full @xl:w-auto" role="group" aria-label="Filter status sesi QR">
                    <button type="button"
                            id="qr-log-filter-all"
                            onclick="setQrModalLogFilter('all')"
                            class="h-8 px-2.5 rounded-lg text-xs font-extrabold bg-[#003B73] text-white shadow-2xs transition-all whitespace-nowrap inline-flex items-center justify-center cursor-pointer">
                        Semua
                    </button>
                    <button type="button"
                            id="qr-log-filter-submitted"
                            onclick="setQrModalLogFilter('submitted')"
                            class="h-8 px-2.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 transition-all whitespace-nowrap inline-flex items-center justify-center cursor-pointer">
                        Selesai Dikirim
                    </button>
                    <button type="button"
                            id="qr-log-filter-opened"
                            onclick="setQrModalLogFilter('opened')"
                            class="h-8 px-2.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 transition-all whitespace-nowrap inline-flex items-center justify-center cursor-pointer">
                        Belum Submit
                    </button>
                </div>
            </div>

            <div id="qr-modal-activity-list" class="space-y-2.5">
                {{-- Diisi aman (escaped) oleh admin-portal.js --}}
            </div>
        </div>

        {{-- Footer Modal --}}
        <div class="px-5 py-3.5 border-t border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
            <span id="qr-modal-footer-info" class="text-[11px] font-semibold text-slate-500">
                0 aktivitas tercatat
            </span>
            <div class="flex items-center justify-between sm:justify-end gap-2">
                <div id="qr-modal-log-pagination" class="flex items-center gap-1"></div>
                <button type="button"
                        onclick="closeQrActivityModal()"
                        class="px-4 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer">
                    Tutup
                </button>
            </div>
        </div>

    </div>
</div>
