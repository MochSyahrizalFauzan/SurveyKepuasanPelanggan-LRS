{{-- =========================================================================
     TAB 1 PENGATURAN: KONFIGURASI SISTEM & MANAJEMEN DATA SIMULASI
     ========================================================================= --}}
<div class="space-y-6">
    {{-- Grid 2 Kolom Pengaturan Parameter & Notifikasi --}}
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        {{-- KARTU 1: Target Skor Kepuasan Perusahaan --}}
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-4">
            <div class="border-b border-slate-100 pb-3">
                <div class="flex items-center gap-2">
                    <svg class="w-4 h-4 text-[#003B73] shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <h3 class="text-sm font-extrabold text-slate-800">
                        Target Kepuasan Pelanggan Perusahaan
                    </h3>
                </div>
                <p class="text-xs text-slate-400 mt-0.5">
                    Skor minimal pencapaian indeks kepuasan (CSI) PT Len Railway Systems.
                </p>
            </div>

            <form onsubmit="saveAdminTargetSetting(event)" class="space-y-4 text-xs">
                <div>
                    <label for="setting-target-score" class="block font-bold text-slate-700 mb-1.5 uppercase tracking-wide text-[11px]">
                        Target Mutu (%) <span class="text-rose-500">*</span>
                    </label>
                    <div class="flex flex-wrap items-center gap-2">
                        <div class="relative w-44">
                            <input type="number"
                                   id="setting-target-score"
                                   required
                                   min="50.0"
                                   max="100.0"
                                   step="0.1"
                                   value="80.0"
                                   class="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-black text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all">
                            <span class="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">%</span>
                        </div>
                        <button type="submit"
                                class="px-4 py-2 rounded-xl text-xs font-bold bg-[#003B73] hover:bg-[#002B54] text-white shadow-sm transition-all cursor-pointer">
                            Simpan Target
                        </button>
                    </div>
                    <span class="block text-[11px] text-slate-400 mt-1.5">
                        Standar acuan perusahaan: 80.0%. Skor di bawah angka ini akan otomatis ditandai status &ldquo;Di Bawah Target&rdquo;.
                    </span>
                </div>
            </form>
        </div>

        {{-- KARTU 2: Kontrol Notifikasi & Audio (Web Audio API Chime) --}}
        <div class="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-4">
            <div class="border-b border-slate-100 pb-3">
                <div class="flex items-center gap-2">
                    <x-ri-volume-up-line class="w-4 h-4 text-[#003B73] shrink-0" />
                    <h3 class="text-sm font-extrabold text-slate-800">
                        Kontrol Notifikasi & Audio
                    </h3>
                </div>
                <p class="text-xs text-slate-400 mt-0.5">
                    Pengaturan nada lonceng (Web Audio API) dan simulasi notifikasi otomatis saat data klien masuk.
                </p>
            </div>

            <div class="space-y-3.5 text-xs">
                {{-- Toggle 1: Efek Suara Notifikasi & Tombol Uji Suara --}}
                <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                    <div class="flex items-center justify-between gap-3">
                        <div class="pr-2">
                            <span class="font-extrabold text-slate-800 block text-xs">Aktifkan Efek Suara Notifikasi</span>
                            <span class="text-[11px] text-slate-500 block mt-0.5 leading-relaxed">
                                Bunyikan nada lembut saat survei atau keluhan baru masuk dari Portal Klien.
                            </span>
                        </div>
                        <label class="relative inline-flex items-center cursor-pointer shrink-0">
                            <input type="checkbox" id="setting-toggle-sound" onchange="saveNotificationToggles()" class="sr-only peer" checked>
                            <div class="w-10 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#003B73]"></div>
                        </label>
                    </div>

                    {{-- Tombol Uji Suara Sekunder --}}
                    <div class="pt-2.5 border-t border-slate-200/60 flex items-center justify-between gap-2">
                        <span class="text-[11px] text-slate-400">
                            Synthesizer Web Audio API murni (tanpa file eksternal)
                        </span>
                        <button type="button"
                                id="btn-test-sound"
                                onclick="testNotificationChime()"
                                title="Uji Suara Nada Lembut"
                                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 hover:text-[#003B73] hover:border-blue-200 text-slate-700 text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95">
                            <x-ri-volume-up-line class="w-3.5 h-3.5 text-[#003B73]" />
                            <span>Uji Suara</span>
                        </button>
                    </div>
                </div>

                {{-- Toggle 2: Simulasi Notifikasi WhatsApp ke Personel --}}
                <div class="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 gap-3">
                    <div class="pr-2">
                        <span class="font-extrabold text-slate-800 block text-xs">Simulasi WhatsApp Personel</span>
                        <span class="text-[11px] text-slate-500 block mt-0.5 leading-relaxed">
                            Kirim log simulasi notifikasi otomatis ke nomor WhatsApp Personel Pendamping yang bertugas.
                        </span>
                    </div>
                    <label class="relative inline-flex items-center cursor-pointer shrink-0">
                        <input type="checkbox" id="setting-toggle-whatsapp" onchange="saveNotificationToggles()" class="sr-only peer" checked>
                        <div class="w-10 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#003B73]"></div>
                    </label>
                </div>
            </div>
        </div>

    </div>

    {{-- KARTU 3: Manajemen Data Simulasi (Demo) --}}
    <div class="bg-white rounded-2xl border border-amber-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-4">
        <div class="border-b border-amber-100 pb-3">
            <div class="flex items-center gap-2.5">
                <span class="w-7 h-7 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"/>
                    </svg>
                </span>
                <div>
                    <h3 class="text-sm font-extrabold text-slate-800">
                        Manajemen Data Simulasi (Demo)
                    </h3>
                    <p class="text-xs text-slate-500 mt-0.5">
                        Atur ulang data simulasi realistis sektor perkeretaapian atau kosongkan seluruh data untuk menguji Empty State.
                    </p>
                </div>
            </div>
        </div>

        <div class="rounded-xl bg-amber-50/75 border border-amber-200/80 p-3.5 flex items-start gap-2.5 text-amber-900">
            <svg class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <p class="text-xs font-medium leading-relaxed">
                Data simulasi mencakup 5 proyek kontrak LRS, 5 personel pendamping, 10 responden survei (Kategori A, B, C &amp; Umum, lengkap dengan alasan skor &lt; 4 dan contoh audit trail), 4 tiket keluhan, serta 4 tautan QR aktif beserta log kunjungan.
            </p>
        </div>

        <div class="flex flex-col sm:flex-row gap-3">
            <button type="button"
                    id="btn-reload-demo-data"
                    onclick="confirmReloadDemoData()"
                    class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-[#003B73] hover:bg-[#002B54] text-white shadow-sm shadow-[#003B73]/20 transition-all active:scale-95 cursor-pointer">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                <span>Muat Ulang Data Demo</span>
            </button>

            <button type="button"
                    id="btn-clear-all-data"
                    onclick="confirmClearAllData()"
                    class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 hover:border-rose-400 shadow-2xs transition-all active:scale-95 cursor-pointer">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
                <span>Kosongkan Semua Data</span>
            </button>
        </div>
    </div>
</div>
