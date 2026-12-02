@extends('layouts.app')

@section('title', 'Reset Kata Sandi Admin · PT Len Railway Systems')

@section('content')
<div class="min-h-screen bg-transparent flex flex-col justify-between antialiased text-slate-800 w-full">

    <header class="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
        <div class="h-1 w-full bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F]"></div>
        <div class="max-w-5xl mx-auto px-4 py-3 sm:px-6 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
                <div class="h-10 px-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center shrink-0">
                    <img src="{{ asset('images/logo.png') }}" alt="Logo PT Len Railway Systems" class="h-7 w-auto object-contain">
                </div>
                <div class="min-w-0">
                    <span class="text-sm sm:text-base font-black text-[#003B73] tracking-tight block truncate">PT Len Railway Systems</span>
                    <span class="text-[11px] font-medium text-slate-400 block">Pemulihan Akses &amp; Reset Kata Sandi</span>
                </div>
            </div>

            <a href="{{ route('admin.login') }}"
               class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-[#003B73] hover:bg-slate-100 border border-slate-200 transition-colors shrink-0">
                <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
                </svg>
                <span>Kembali ke Login</span>
            </a>
        </div>
    </header>

    <main class="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        <div class="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

            {{-- Form Pemulihan 2 Tahap --}}
            <section class="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-[0_10px_35px_-10px_rgba(0,59,115,0.14)] p-6 sm:p-7 space-y-5">
                <div class="space-y-1.5 border-b border-slate-100 pb-4">
                    <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#003B73] border border-blue-200/80">
                        Verifikasi OTP 2-Tahap
                    </span>
                    <h1 class="text-xl font-black text-slate-900 tracking-tight">
                        Lupa Kata Sandi Administrator
                    </h1>
                    <p class="text-xs text-slate-500 leading-relaxed">
                        Masukkan email admin terdaftar untuk menerima kode OTP 6-digit (berlaku 5 menit), lalu tentukan kata sandi baru yang kuat.
                    </p>
                </div>

                {{-- Alert Status --}}
                <div id="forgot-alert-box" role="alert" class="hidden rounded-xl border px-3.5 py-3 text-xs flex items-start gap-2">
                    <svg class="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <p id="forgot-alert-msg" class="font-semibold leading-relaxed"></p>
                </div>

                {{-- TAHAP 1: Request OTP --}}
                <form id="form-forgot-step-1" onsubmit="handleRequestOtp(event)" class="space-y-4 text-xs">
                    <div>
                        <label for="forgot-email" class="block font-bold text-slate-700 uppercase tracking-wide text-[11px] mb-1.5">
                            Email Administrator Terdaftar
                        </label>
                        <input type="email"
                               id="forgot-email"
                               required
                               placeholder="Contoh: qa.admin@lrs.co.id"
                               class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/80 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none transition-all">
                    </div>

                    <button type="submit"
                            id="btn-request-otp"
                            class="w-full py-3 px-5 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-extrabold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer">
                        <span>Kirim Kode OTP Verifikasi</span>
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                        </svg>
                    </button>
                </form>

                {{-- TAHAP 2: Verifikasi OTP & Sandi Baru --}}
                <form id="form-forgot-step-2" onsubmit="handleConfirmReset(event)" class="hidden space-y-4 text-xs pt-2 border-t border-slate-100">
                    <div class="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-200/80">
                        <div>
                            <span class="block text-[10px] font-bold uppercase text-slate-400">Akun Tujuan</span>
                            <span id="forgot-target-email-label" class="font-mono font-bold text-slate-800">-</span>
                        </div>
                        <button type="button"
                                onclick="handleResendOtp()"
                                class="text-[11px] font-bold text-[#003B73] hover:underline cursor-pointer">
                            Kirim Ulang OTP
                        </button>
                    </div>

                    <div>
                        <label for="forgot-otp" class="block font-bold text-slate-700 uppercase tracking-wide text-[11px] mb-1.5">
                            Kode OTP (6 Digit)
                        </label>
                        <input type="text"
                               id="forgot-otp"
                               required
                               maxlength="6"
                               inputmode="numeric"
                               placeholder="Masukkan 6 digit kode OTP"
                               class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/80 text-sm font-mono font-black tracking-[0.25em] text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none">
                    </div>

                    <div>
                        <label for="forgot-new-password" class="block font-bold text-slate-700 uppercase tracking-wide text-[11px] mb-1.5">
                            Kata Sandi Baru
                        </label>
                        <input type="password"
                               id="forgot-new-password"
                               required
                               oninput="updatePasswordStrengthChecklist()"
                               placeholder="Minimal 8 karakter (Huruf besar, kecil & angka)"
                               class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/80 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none">
                        <ul class="grid grid-cols-2 gap-1.5 mt-2 text-[11px]">
                            <li id="rule-len" class="text-slate-400 font-semibold">• Minimal 8 karakter</li>
                            <li id="rule-upper" class="text-slate-400 font-semibold">• Huruf besar (A–Z)</li>
                            <li id="rule-lower" class="text-slate-400 font-semibold">• Huruf kecil (a–z)</li>
                            <li id="rule-digit" class="text-slate-400 font-semibold">• Angka (0–9)</li>
                        </ul>
                    </div>

                    <div>
                        <label for="forgot-confirm-password" class="block font-bold text-slate-700 uppercase tracking-wide text-[11px] mb-1.5">
                            Konfirmasi Kata Sandi Baru
                        </label>
                        <input type="password"
                               id="forgot-confirm-password"
                               required
                               placeholder="Ulangi kata sandi baru"
                               class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/80 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none">
                    </div>

                    <button type="submit"
                            id="btn-confirm-reset"
                            class="w-full py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer">
                        <span>Simpan Kata Sandi Baru</span>
                    </button>
                </form>

                <div id="forgot-success-actions" class="hidden pt-2">
                    <a href="{{ route('admin.login') }}"
                       class="w-full py-3 px-5 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-extrabold text-sm shadow-sm transition-all flex items-center justify-center gap-2">
                        <span>Lanjut Masuk ke Portal Admin</span>
                    </a>
                </div>
            </section>

            {{-- Kolom Kanan: Simulasi Inbox Email Prototipe --}}
            <aside class="lg:col-span-5 bg-white/95 rounded-3xl border border-slate-200/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)] p-6 space-y-4">
                <div class="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div class="flex items-center gap-2">
                        <span class="w-8 h-8 rounded-xl bg-blue-50 text-[#003B73] border border-blue-100 flex items-center justify-center shrink-0">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                            </svg>
                        </span>
                        <div>
                            <h2 class="text-sm font-extrabold text-slate-800">Simulasi Inbox Email Prototipe</h2>
                            <p class="text-[11px] text-slate-400">Menampilkan pesan OTP tanpa server SMTP</p>
                        </div>
                    </div>
                </div>

                <div id="otp-inbox-empty" class="rounded-2xl bg-slate-50 border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
                    Belum ada email OTP masuk. Masukkan email administrator dan klik "Kirim Kode OTP Verifikasi".
                </div>

                <div id="otp-inbox-simulator" class="hidden rounded-2xl border border-blue-200 bg-blue-50/40 p-4 space-y-3 text-xs">
                    <div class="flex items-start justify-between gap-2 border-b border-blue-200/60 pb-2.5">
                        <div class="min-w-0">
                            <div class="font-extrabold text-[#003B73]">Keamanan Portal PT LRS</div>
                            <div class="text-[11px] text-slate-500 truncate">Kepada: <span id="inbox-recipient" class="font-mono font-bold text-slate-700"></span></div>
                        </div>
                        <span id="inbox-ttl-badge" class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                            05:00
                        </span>
                    </div>

                    <p class="text-slate-600 leading-relaxed">
                        Berikut adalah kode OTP verifikasi untuk mengatur ulang kata sandi Portal Admin PT Len Railway Systems Anda:
                    </p>

                    <div class="bg-white rounded-xl border border-blue-200 p-3 flex items-center justify-between gap-2">
                        <span id="inbox-otp-code" class="text-2xl font-mono font-black tracking-[0.25em] text-[#003B73]">000000</span>
                        <button type="button"
                                onclick="fillOtpFromInbox()"
                                class="px-3 py-1.5 rounded-lg text-[11px] font-extrabold bg-[#003B73] hover:bg-[#002B54] text-white cursor-pointer shrink-0">
                            Tempel OTP
                        </button>
                    </div>

                    <div class="text-[10px] text-slate-500 flex items-center justify-between">
                        <span>Diterbitkan: <span id="inbox-sent-wib">-</span></span>
                        <span>Berlaku 5 menit</span>
                    </div>
                </div>
            </aside>

        </div>
    </main>

    <x-footer />
</div>

@push('scripts')
    <script src="{{ asset('js/rate-limiter.js') }}"></script>
    <script src="{{ asset('js/admin/audit-log.js') }}"></script>
    <script src="{{ asset('js/auth-rbac.js') }}"></script>
    <script>
        let otpTargetEmail = '';
        let otpTicker = null;

        function showForgotAlert(type, message) {
            const box = document.getElementById('forgot-alert-box');
            const msgEl = document.getElementById('forgot-alert-msg');
            if (!box || !msgEl) return;

            box.classList.remove('hidden', 'border-rose-200', 'bg-rose-50', 'text-rose-800', 'border-emerald-200', 'bg-emerald-50', 'text-emerald-800');
            if (type === 'success') {
                box.classList.add('border-emerald-200', 'bg-emerald-50', 'text-emerald-800');
            } else {
                box.classList.add('border-rose-200', 'bg-rose-50', 'text-rose-800');
            }
            msgEl.textContent = message;
        }

        function handleRequestOtp(event) {
            event.preventDefault();
            if (!window.LrsAuth) return;

            const email = document.getElementById('forgot-email')?.value.trim() || '';
            const res = window.LrsAuth.requestPasswordOtp(email);
            if (!res.ok) {
                showForgotAlert('error', res.message);
                return;
            }

            otpTargetEmail = res.email;
            document.getElementById('forgot-target-email-label').textContent = res.email;
            document.getElementById('form-forgot-step-1').classList.add('hidden');
            document.getElementById('form-forgot-step-2').classList.remove('hidden');

            document.getElementById('otp-inbox-empty').classList.add('hidden');
            document.getElementById('otp-inbox-simulator').classList.remove('hidden');
            document.getElementById('inbox-recipient').textContent = res.email;
            document.getElementById('inbox-otp-code').textContent = res.otp;
            document.getElementById('inbox-sent-wib').textContent = res.createdAtWib.replace('T', ' ').slice(0, 19) + ' WIB';

            showForgotAlert('success', `Kode OTP berhasil dikirim ke Simulasi Inbox Email untuk ${res.email}.`);

            if (otpTicker) clearInterval(otpTicker);
            const badge = document.getElementById('inbox-ttl-badge');
            const tick = () => {
                const remSec = Math.max(0, Math.ceil((res.expiresAtMs - Date.now()) / 1000));
                const mm = String(Math.floor(remSec / 60)).padStart(2, '0');
                const ss = String(remSec % 60).padStart(2, '0');
                if (badge) {
                    badge.textContent = remSec > 0 ? `${mm}:${ss}` : 'Kedaluwarsa';
                }
                if (remSec <= 0) {
                    clearInterval(otpTicker);
                    otpTicker = null;
                }
            };
            tick();
            otpTicker = setInterval(tick, 1000);
        }

        function handleResendOtp() {
            if (!otpTargetEmail) return;
            document.getElementById('forgot-email').value = otpTargetEmail;
            handleRequestOtp({ preventDefault: () => {} });
        }

        function fillOtpFromInbox() {
            const code = document.getElementById('inbox-otp-code')?.textContent || '';
            const input = document.getElementById('forgot-otp');
            if (input && code) input.value = code.trim();
        }

        function updatePasswordStrengthChecklist() {
            if (!window.LrsAuth) return;
            const pwd = document.getElementById('forgot-new-password')?.value || '';
            const { rules } = window.LrsAuth.validatePasswordStrength(pwd);
            const map = [
                ['rule-len', rules.minLength],
                ['rule-upper', rules.hasUpper],
                ['rule-lower', rules.hasLower],
                ['rule-digit', rules.hasDigit]
            ];
            map.forEach(([id, ok]) => {
                const el = document.getElementById(id);
                if (!el) return;
                el.className = ok ? 'text-emerald-700 font-bold' : 'text-slate-400 font-semibold';
            });
        }

        function handleConfirmReset(event) {
            event.preventDefault();
            if (!window.LrsAuth) return;

            const otp = document.getElementById('forgot-otp')?.value || '';
            const newPwd = document.getElementById('forgot-new-password')?.value || '';
            const confirmPwd = document.getElementById('forgot-confirm-password')?.value || '';

            if (newPwd !== confirmPwd) {
                showForgotAlert('error', 'Konfirmasi kata sandi tidak sama dengan kata sandi baru.');
                return;
            }

            const res = window.LrsAuth.confirmPasswordReset(otpTargetEmail, otp, newPwd);
            if (!res.ok) {
                showForgotAlert('error', res.message);
                return;
            }

            document.getElementById('form-forgot-step-2').classList.add('hidden');
            document.getElementById('forgot-success-actions').classList.remove('hidden');
            showForgotAlert('success', `Kata sandi untuk ${res.email} berhasil diperbarui. Silakan masuk menggunakan kata sandi baru.`);
        }
    </script>
@endpush
@endsection
