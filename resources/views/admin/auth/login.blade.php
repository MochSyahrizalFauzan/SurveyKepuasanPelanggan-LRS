@extends('layouts.app')

@section('title', 'Masuk Portal Admin · PT Len Railway Systems')

@section('content')
<div class="min-h-screen bg-transparent flex flex-col justify-between antialiased text-slate-800 w-full">

    {{-- Top Bar Minimalis --}}
    <header class="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs">
        <div class="h-1 w-full bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F]"></div>
        <div class="max-w-6xl mx-auto px-4 py-3 sm:px-6 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
                <div class="h-10 px-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center shrink-0">
                    <img src="{{ asset('images/logo.png') }}" alt="Logo PT Len Railway Systems" class="h-7 w-auto object-contain">
                </div>
                <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                        <span class="text-sm sm:text-base font-black text-[#003B73] tracking-tight truncate">PT Len Railway Systems</span>
                        <span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#003B73] border border-blue-100">PORTAL ADMIN</span>
                    </div>
                    <p class="text-[11px] font-medium text-slate-400 hidden sm:block">
                        Autentikasi RBAC (ISO 9001 &amp; SMAP ISO 37001)
                    </p>
                </div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
                <span id="login-ip-pill" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                    <svg class="w-3.5 h-3.5 text-[#003B73] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/>
                    </svg>
                    <span>IP: <span id="login-detected-ip">{{ request()->ip() ?? '127.0.0.1' }}</span></span>
                </span>
                <a href="{{ route('form') }}"
                   class="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-[#003B73] hover:bg-slate-100 border border-slate-200 transition-colors">
                    Portal Klien
                </a>
            </div>
        </div>
    </header>

    {{-- Konten Utama --}}
    <main class="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        <div class="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

            {{-- Kolom Kiri (5 Kolom): Form Login --}}
            <section class="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 shadow-[0_10px_35px_-10px_rgba(0,59,115,0.14)] p-6 sm:p-7 space-y-5">
                <div class="space-y-1.5">
                    <div class="flex items-center justify-between gap-2">
                        <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#003B73] border border-blue-200/80">
                            Akses Terkendali
                        </span>
                        <span id="login-rl-status-badge" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Rate Limit: Aktif
                        </span>
                    </div>
                    <h1 class="text-xl font-black text-slate-900 tracking-tight">
                        Masuk ke Portal Admin
                    </h1>
                    <p class="text-xs text-slate-500 leading-relaxed">
                        Gunakan kredensial peran RBAC Anda untuk mengelola survei CSI, keluhan, QR Code, dan audit log perusahaan.
                    </p>
                </div>

                {{-- Alert Error / Rate Limit --}}
                <div id="login-alert-box"
                     role="alert"
                     class="hidden rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800 flex items-start gap-2">
                    <svg class="w-4 h-4 text-rose-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z"/>
                    </svg>
                    <p id="login-alert-msg" class="font-semibold leading-relaxed"></p>
                </div>

                <form id="admin-login-form" onsubmit="handleAdminLogin(event)" class="space-y-4 text-xs">
                    <div>
                        <label for="login-email" class="block font-bold text-slate-700 uppercase tracking-wide text-[11px] mb-1.5">
                            Email Administrator
                        </label>
                        <input type="email"
                               id="login-email"
                               name="email"
                               required
                               autocomplete="username"
                               placeholder="nama@lrs.co.id"
                               class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/80 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none transition-all">
                    </div>

                    <div>
                        <div class="flex items-center justify-between mb-1.5">
                            <label for="login-password" class="block font-bold text-slate-700 uppercase tracking-wide text-[11px]">
                                Kata Sandi
                            </label>
                            <a href="{{ route('admin.forgot-password') }}"
                               class="text-[11px] font-bold text-[#003B73] hover:underline">
                                Lupa Kata Sandi?
                            </a>
                        </div>
                        <div class="relative">
                            <input type="password"
                                   id="login-password"
                                   name="password"
                                   required
                                   autocomplete="current-password"
                                   placeholder="Masukkan kata sandi"
                                   class="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-50/80 text-sm font-semibold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none transition-all">
                            <button type="button"
                                    id="btn-toggle-login-pwd"
                                    onclick="togglePasswordField('login-password', 'icon-eye-open', 'icon-eye-closed')"
                                    aria-label="Tampilkan atau sembunyikan kata sandi"
                                    class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                                <svg id="icon-eye-open" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                                <svg id="icon-eye-closed" class="w-4 h-4 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    <label class="inline-flex items-center gap-2 cursor-pointer select-none">
                        <input type="checkbox" id="login-remember" class="rounded border-slate-300 text-[#003B73] focus:ring-blue-100">
                        <span class="text-xs font-semibold text-slate-600">Pertahankan sesi di perangkat ini (7 hari)</span>
                    </label>

                    <button type="submit"
                            id="btn-login-submit"
                            class="w-full py-3 px-5 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white font-extrabold text-sm shadow-md shadow-[#003B73]/25 transition-all flex items-center justify-center gap-2 cursor-pointer">
                        <span>Masuk Portal Admin</span>
                        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                        </svg>
                    </button>
                </form>

                <p class="text-[11px] text-slate-400 pt-2 border-t border-slate-100 leading-relaxed">
                    Seluruh aktivitas masuk, kegagalan otorisasi, dan pemblokiran IP tercatat otomatis ke Audit Trail (WIB).
                </p>
            </section>

            {{-- Kolom Kanan (7 Kolom): 4 Kartu Akun Demo Cepat (Segregation of Duties) --}}
            <section class="lg:col-span-7 bg-white/95 rounded-3xl border border-slate-200/90 shadow-[0_8px_30px_-10px_rgba(15,23,42,0.08)] p-6 sm:p-7 space-y-4">
                <div class="border-b border-slate-100 pb-3">
                    <h2 class="text-sm sm:text-base font-black text-slate-800 tracking-tight">
                        Uji Cepat Peran RBAC (Segregation of Duties)
                    </h2>
                    <p class="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        Pilih salah satu akun prototipe di bawah untuk mengisi kredensial atau masuk langsung guna menguji batasan hak akses ISO 9001 &amp; SMAP.
                    </p>
                </div>

                <div id="login-demo-cards" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {{-- Dirender dinamis oleh JS dari window.LrsAuth.getDemoAccounts() --}}
                </div>
            </section>

        </div>
    </main>

    <x-footer />
</div>

@push('scripts')
    <script src="{{ asset('js/rate-limiter.js') }}"></script>
    <script src="{{ asset('js/admin/audit-log.js') }}"></script>
    <script src="{{ asset('js/auth-rbac.js') }}"></script>
    <script>
        let loginCountdownTimer = null;

        function togglePasswordField(inputId, openId, closedId) {
            const input = document.getElementById(inputId);
            const openIcon = document.getElementById(openId);
            const closedIcon = document.getElementById(closedId);
            if (!input) return;
            const isPwd = input.type === 'password';
            input.type = isPwd ? 'text' : 'password';
            if (openIcon) openIcon.classList.toggle('hidden', isPwd);
            if (closedIcon) closedIcon.classList.toggle('hidden', !isPwd);
        }

        function escapeLoginHtml(str) {
            return String(str || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function showLoginAlert(message, blockedUntilMs) {
            const box = document.getElementById('login-alert-box');
            const msgEl = document.getElementById('login-alert-msg');
            if (!box || !msgEl) return;

            box.classList.remove('hidden');
            if (loginCountdownTimer) {
                clearInterval(loginCountdownTimer);
                loginCountdownTimer = null;
            }

            if (blockedUntilMs && blockedUntilMs > Date.now() && window.LRSRateLimiter) {
                const tick = () => {
                    const rem = Math.max(0, Math.ceil((blockedUntilMs - Date.now()) / 1000));
                    if (rem <= 0) {
                        clearInterval(loginCountdownTimer);
                        loginCountdownTimer = null;
                        box.classList.add('hidden');
                        updateLoginRateLimitPill();
                        return;
                    }
                    const ip = window.LRSRateLimiter.getClientIp();
                    msgEl.textContent = `Akses login dari IP ${ip} dibatasi sementara. Silakan tunggu ${window.LRSRateLimiter.formatRemaining(rem, 'id')}.`;
                };
                tick();
                loginCountdownTimer = setInterval(tick, 1000);
            } else {
                msgEl.textContent = message;
            }
        }

        function updateLoginRateLimitPill() {
            const rl = window.LRSRateLimiter;
            const pill = document.getElementById('login-rl-status-badge');
            const ipEl = document.getElementById('login-detected-ip');
            if (!rl) return;
            if (ipEl) ipEl.textContent = rl.getClientIp();

            const status = rl.check('admin_login');
            if (!pill) return;
            if (!status.enabled) {
                pill.textContent = 'Rate Limit: Nonaktif';
                pill.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200';
            } else if (status.blocked) {
                pill.textContent = `Terkunci (${rl.formatRemaining(status.remainingSeconds, 'id')})`;
                pill.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200';
                showLoginAlert('', status.blockedUntilMs);
            } else {
                pill.textContent = `Sisa Kuota: ${status.remainingAttempts}/${status.maxAttempts}`;
                pill.className = 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200';
            }
        }

        function redirectAfterLogin() {
            const params = new URLSearchParams(window.location.search);
            const rawRedirect = params.get('redirect') || '/admin';
            const safeTarget = (rawRedirect.startsWith('/admin') && !rawRedirect.startsWith('/admin/login'))
                ? rawRedirect
                : '/admin';
            window.location.href = safeTarget;
        }

        function handleAdminLogin(event) {
            event.preventDefault();
            if (!window.LrsAuth) return;

            const email = document.getElementById('login-email')?.value || '';
            const password = document.getElementById('login-password')?.value || '';
            const remember = Boolean(document.getElementById('login-remember')?.checked);

            const res = window.LrsAuth.login(email, password, remember);
            updateLoginRateLimitPill();

            if (!res.ok) {
                showLoginAlert(res.message, res.blocked && res.rateLimit ? res.rateLimit.blockedUntilMs : null);
                return;
            }

            redirectAfterLogin();
        }

        function useDemoAccount(email, password, autoSubmit) {
            const emailEl = document.getElementById('login-email');
            const pwdEl = document.getElementById('login-password');
            if (emailEl) emailEl.value = email;
            if (pwdEl) pwdEl.value = password || '';

            if (autoSubmit && password) {
                const remember = Boolean(document.getElementById('login-remember')?.checked);
                const res = window.LrsAuth.login(email, password, remember);
                updateLoginRateLimitPill();
                if (!res.ok) {
                    showLoginAlert(res.message, res.blocked && res.rateLimit ? res.rateLimit.blockedUntilMs : null);
                    return;
                }
                redirectAfterLogin();
            }
        }

        function renderDemoAccountCards() {
            const container = document.getElementById('login-demo-cards');
            if (!container || !window.LrsAuth) return;

            const accounts = window.LrsAuth.getDemoAccounts();
            container.innerHTML = accounts.map(acc => {
                const safeEmail = escapeLoginHtml(acc.email);
                const safePass = escapeLoginHtml(acc.demo_hint || '');
                const hasDefaultHint = Boolean(acc.demo_hint);
                return `
                    <div class="rounded-2xl border border-slate-200/90 bg-slate-50/70 hover:bg-white hover:border-blue-200 p-4 flex flex-col justify-between gap-3 transition-all shadow-2xs">
                        <div class="space-y-1.5">
                            <span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${escapeLoginHtml(acc.badge_class)}">
                                ${escapeLoginHtml(acc.role_label)}
                            </span>
                            <div class="text-xs font-extrabold text-slate-800">${escapeLoginHtml(acc.name)}</div>
                            <div class="text-[11px] font-mono text-slate-500">${safeEmail}</div>
                            <p class="text-[11px] text-slate-500 leading-relaxed">${escapeLoginHtml(acc.summary)}</p>
                        </div>
                        <div class="pt-2 border-t border-slate-200/60 flex items-center justify-between gap-2">
                            <span class="text-[10px] font-mono text-slate-500 truncate">
                                ${hasDefaultHint ? `Sandi: ${safePass}` : 'Sandi telah diubah'}
                            </span>
                            <div class="flex items-center gap-1.5 shrink-0">
                                <button type="button"
                                        onclick="useDemoAccount('${safeEmail}', '${safePass}', false)"
                                        class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer">
                                    Isi
                                </button>
                                ${hasDefaultHint ? `
                                    <button type="button"
                                            onclick="useDemoAccount('${safeEmail}', '${safePass}', true)"
                                            class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#003B73] hover:bg-[#002B54] text-white cursor-pointer">
                                        Masuk
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        document.addEventListener('DOMContentLoaded', function () {
            if (window.LrsAuth && window.LrsAuth.isAuthenticated()) {
                redirectAfterLogin();
                return;
            }
            if (window.LRSRateLimiter) {
                window.LRSRateLimiter.refreshClientIp().then(updateLoginRateLimitPill);
            }
            updateLoginRateLimitPill();
            renderDemoAccountCards();
        });
    </script>
@endpush
@endsection
