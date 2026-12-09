{{-- =========================================================================
     SECTION 7: PENGATURAN NOTIFIKASI EMAIL DINAMIS (/admin#notifikasi)
     Penyimpanan File JSON Server (Tanpa Database)
     ========================================================================= --}}
@php
    $mailerDriver = (string) config('mail.default', 'log');
    $isResend = $mailerDriver === 'resend';
    $resendConfigured = trim((string) config('services.resend.key', '')) !== '';
    $isMailtarget = $mailerDriver === 'mailtarget';
    $mailtargetConfigured = trim((string) config('services.mailtarget.api_key', '')) !== '';
    $isLiveReady = ($isResend && $resendConfigured)
        || ($isMailtarget && $mailtargetConfigured)
        || in_array($mailerDriver, ['smtp', 'sendmail', 'ses', 'postmark'], true);

    $badges = (array) config('kawan_notifications.ui.mailer_badges', []);
    $mailerBadgeText = match (true) {
        $isResend && $resendConfigured => (string) ($badges['resend_active'] ?? 'Resend API Aktif'),
        $isResend && ! $resendConfigured => (string) ($badges['resend_missing_key'] ?? 'Resend API Belum Dikonfigurasi (Isi RESEND_API_KEY di .env)'),
        $isMailtarget && $mailtargetConfigured => (string) ($badges['mailtarget_active'] ?? 'Mailtarget API Aktif'),
        $isMailtarget && ! $mailtargetConfigured => (string) ($badges['mailtarget_missing_key'] ?? 'Mailtarget API Belum Dikonfigurasi (Isi MAILTARGET_API_KEY di .env)'),
        $isLiveReady => (string) ($badges['smtp_active'] ?? 'Mode SMTP Aktif'),
        default => (string) ($badges['log_mode'] ?? 'Mode Simulasi Lokal (MAIL_MAILER=log)'),
    };
@endphp

<div id="section-notifications" class="admin-section space-y-6 hidden">
    {{-- Header Section + Banner Status Mailer --}}
    <div class="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-4">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
                <h1 class="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2.5">
                    <x-ri-mail-settings-line class="w-6 h-6 text-[#003B73]" />
                    <span>{{ config('kawan_notifications.ui.tab_title', 'Notifikasi Email') }}</span>
                </h1>
                <p class="text-xs md:text-sm text-slate-500 mt-0.5">
                    {{ config('kawan_notifications.ui.tab_subtitle') }}
                </p>
            </div>

            <div id="notif-mailer-badge"
                 class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold border {{ $isLiveReady ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200' }} shrink-0">
                <span class="w-2 h-2 rounded-full {{ $isLiveReady ? 'bg-emerald-500' : 'bg-amber-500' }}"></span>
                <span id="notif-mailer-badge-text">{{ $mailerBadgeText }}</span>
            </div>
        </div>

        <div id="notif-mailer-banner"
             class="rounded-xl px-4 py-3 text-xs leading-relaxed border {{ $isLiveReady ? 'bg-emerald-50/60 border-emerald-200/80 text-emerald-900' : 'bg-amber-50/70 border-amber-200/80 text-amber-900' }}">
            @if ($isResend && $resendConfigured)
                Konfigurasi mailer server aktif menggunakan <strong>Resend API</strong> (<code class="px-1 py-0.5 rounded bg-white/80">MAIL_MAILER=resend</code>, tanpa password email). Pastikan <code class="px-1 py-0.5 rounded bg-white/80">MAIL_FROM_ADDRESS</code> sesuai domain terverifikasi di Resend (atau <code class="px-1 py-0.5 rounded bg-white/80">onboarding@resend.dev</code> saat uji coba).
            @elseif ($isResend && ! $resendConfigured)
                Driver <strong>Resend</strong> dipilih, tetapi <code class="px-1 py-0.5 rounded bg-white/80">RESEND_API_KEY</code> belum diisi di file <code class="px-1 py-0.5 rounded bg-white/80">.env</code>. Isi API Key Resend agar pengiriman email dapat berjalan.
            @elseif ($isMailtarget && $mailtargetConfigured)
                Konfigurasi mailer server aktif menggunakan <strong>Mailtarget Email API</strong>. Seluruh notifikasi survei, skor rendah, keluhan, dan uji coba akan dikirim langsung melalui HTTP API Mailtarget.
            @elseif ($isMailtarget && ! $mailtargetConfigured)
                Driver <strong>Mailtarget</strong> dipilih, tetapi <code class="px-1 py-0.5 rounded bg-white/80">MAILTARGET_API_KEY</code> belum diisi di file <code class="px-1 py-0.5 rounded bg-white/80">.env</code>. Isi API Key Mailtarget agar pengiriman email dapat berjalan.
            @elseif ($isLiveReady)
                Konfigurasi mailer server aktif menggunakan <strong>Mode SMTP Aktif</strong> ({{ strtoupper($mailerDriver) }}). Email akan dikirim langsung ke alamat penerima yang berstatus aktif.
            @else
                Server saat ini berjalan pada <strong>Mode Simulasi Lokal (<code class="px-1 py-0.5 rounded bg-white/80">MAIL_MAILER=log</code>)</strong>. Setiap notifikasi email akan dicatat ke <code class="px-1 py-0.5 rounded bg-white/80">storage/logs/laravel.log</code> dengan status <strong>logged</strong>. Ubah <code class="px-1 py-0.5 rounded bg-white/80">MAIL_MAILER=resend</code> atau <code class="px-1 py-0.5 rounded bg-white/80">smtp</code> di <code class="px-1 py-0.5 rounded bg-white/80">.env</code> untuk pengiriman nyata.
            @endif
        </div>
    </div>

    {{-- Form Tambah / Edit Penerima --}}
    <x-notification.recipient-form />

    {{-- Tabel Daftar Penerima --}}
    <x-notification.recipient-table />

    {{-- Tabel Riwayat 20 Pengiriman Terakhir --}}
    <x-notification.log-table />
</div>
