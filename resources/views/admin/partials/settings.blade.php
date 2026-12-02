{{-- =========================================================================
     SECTION 6: PENGATURAN & PREFERENSI SISTEM (MODULAR 3-TAB NAVIGATION)
     ========================================================================= --}}
<div id="section-settings" class="admin-section space-y-6 hidden">

    {{-- 1. HEADER SECTION & SEGMENTED TAB SWITCHER --}}
    <div class="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
            <div class="flex items-center gap-2">
                <h1 class="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
                    Pengaturan & Preferensi Sistem
                </h1>
            </div>
            <p class="text-xs md:text-sm text-slate-500 mt-1 max-w-3xl leading-relaxed">
                Atur target mutu kepuasan perusahaan, pantau jejak audit terpusat (ISO 9001 &amp; SMAP), serta kelola riwayat pengiriman notifikasi antar-pihak.
            </p>
        </div>

        {{-- Segmented Tab Switcher (Seragam dengan #section-surveys) --}}
        <div role="tablist"
             aria-label="Navigasi Sub-Menu Pengaturan"
             class="inline-flex flex-wrap items-center p-1 rounded-2xl bg-slate-100/90 border border-slate-200/80 shadow-2xs self-start xl:self-auto shrink-0 gap-1">
            <button type="button"
                    role="tab"
                    id="tab-btn-settings-config"
                    data-permission="settings.manage"
                    data-permission-mode="hide"
                    aria-selected="true"
                    aria-controls="panel-settings-config"
                    onclick="switchSettingsSubTab('config')"
                    class="px-3.5 sm:px-4 py-2 rounded-xl text-xs font-extrabold transition-all duration-200 flex items-center gap-2 bg-[#003B73] text-white shadow-xs cursor-pointer">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
                <span>Konfigurasi Sistem</span>
            </button>

            <button type="button"
                    role="tab"
                    id="tab-btn-settings-audit"
                    data-permission="audit.view"
                    data-permission-mode="hide"
                    aria-selected="false"
                    aria-controls="panel-settings-audit"
                    onclick="switchSettingsSubTab('audit')"
                    class="px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-white/80 cursor-pointer">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/>
                </svg>
                <span>Log Aktivitas &amp; Audit</span>
            </button>

            <button type="button"
                    role="tab"
                    id="tab-btn-settings-notifications"
                    data-permission="settings.manage"
                    data-permission-mode="hide"
                    aria-selected="false"
                    aria-controls="panel-settings-notifications"
                    onclick="switchSettingsSubTab('notifications')"
                    class="px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-2 text-slate-600 hover:text-slate-900 hover:bg-white/80 cursor-pointer">
                <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                </svg>
                <span>Riwayat Notifikasi</span>
            </button>
        </div>
    </div>

    {{-- =====================================================================
         TAB 1 PANEL: KONFIGURASI SISTEM
         ===================================================================== --}}
    <div id="panel-settings-config"
         role="tabpanel"
         aria-labelledby="tab-btn-settings-config"
         class="transition-opacity duration-200">
        <x-admin::settings.system-config />
    </div>

    {{-- =====================================================================
         TAB 2 PANEL: LOG AKTIVITAS & AUDIT (ISO 9001 & SMAP)
         ===================================================================== --}}
    <div id="panel-settings-audit"
         role="tabpanel"
         aria-labelledby="tab-btn-settings-audit"
         class="hidden opacity-0 transition-opacity duration-200">
        <x-admin::settings.audit-log />
    </div>

    {{-- =====================================================================
         TAB 3 PANEL: RIWAYAT NOTIFIKASI
         ===================================================================== --}}
    <div id="panel-settings-notifications"
         role="tabpanel"
         aria-labelledby="tab-btn-settings-notifications"
         class="hidden opacity-0 transition-opacity duration-200">
        <x-admin::settings.notification-history />
    </div>

</div>
