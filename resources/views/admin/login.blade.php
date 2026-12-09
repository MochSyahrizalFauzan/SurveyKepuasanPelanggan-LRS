@php
    $ui = config('auth_ui');
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $ui['page_title'] }}</title>

    {{-- Early Auto-Redirect jika sesi RBAC di localStorage sudah aktif & valid --}}
    <script>
        (function () {
            try {
                var rawSess = localStorage.getItem('kawan_rbac_session');
                var rawUsers = localStorage.getItem('kawan_rbac_users');
                if (rawSess && rawUsers) {
                    var sess = JSON.parse(rawSess);
                    var users = JSON.parse(rawUsers);
                    if (sess && sess.user_id && Array.isArray(users)) {
                        var active = users.find(function (u) { return u && u.id === sess.user_id && u.is_active; });
                        if (active) {
                            var params = new URLSearchParams(window.location.search);
                            var redir = params.get('redirect') || '';
                            var hash = redir.startsWith('#') ? redir : '';
                            window.location.replace('/admin' + hash);
                        }
                    }
                }
            } catch (_) {}
        })();
    </script>

    @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
        @vite(['resources/css/app.css', 'resources/js/rbac/loginPageController.js'])
    @endif
</head>
<body class="min-h-dvh lg:h-dvh lg:overflow-hidden w-full bg-white text-slate-900 antialiased selection:bg-[#2E3192] selection:text-white">
    <div class="relative min-h-dvh lg:h-dvh w-full grid lg:grid-cols-12 overflow-x-hidden">
        {{-- Background Mobile/Tablet (< lg) — Reuse Komponen Gateway --}}
        <x-kawan-ambient-bg class="lg:hidden opacity-75" />

        {{-- Panel Kiri Desktop (lg:col-span-5) --}}
        <x-auth.brand-panel />

        {{-- Panel Kanan Desktop / Konten Penuh Mobile (lg:col-span-7) --}}
        <main class="lg:col-span-7 relative z-10 flex flex-col justify-between min-h-dvh lg:h-dvh bg-transparent lg:bg-white overflow-hidden">
            {{-- Halo Cahaya Ambient Halus di Belakang Form (Radial Gradient Murni, Tanpa filter: blur) --}}
            <div class="pointer-events-none select-none hidden lg:block absolute -top-28 -right-24 w-[460px] h-[460px] rounded-full"
                 style="background: radial-gradient(circle, rgba(46, 49, 146, 0.055) 0%, rgba(14, 165, 233, 0.03) 45%, transparent 70%);"
                 aria-hidden="true"></div>
            <div class="pointer-events-none select-none hidden lg:block absolute -bottom-32 left-10 w-[400px] h-[400px] rounded-full"
                 style="background: radial-gradient(circle, rgba(217, 65, 38, 0.035) 0%, rgba(46, 49, 146, 0.025) 45%, transparent 72%);"
                 aria-hidden="true"></div>
            {{-- Header Mobile (< lg) --}}
            <header class="lg:hidden flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-100 bg-white/85 backdrop-blur-xs shrink-0">
                <a href="{{ route('portal.gateway') }}" class="inline-flex items-center">
                    <img src="{{ asset('images/logo.png') }}"
                         alt="PT Len Railway Systems"
                         class="h-8 w-auto object-contain">
                </a>
            </header>

            {{-- Area Tengah: Kartu Form Login Pas Single-Page --}}
            <div class="flex-1 flex items-center justify-center px-5 py-5 sm:px-10 lg:px-14 lg:py-4">
                <x-auth.login-form />
            </div>

            {{-- Footer Desktop & Mobile --}}
            <footer class="px-5 py-4 sm:px-10 lg:px-14 text-center space-y-1.5 shrink-0">
                <div class="lg:hidden">
                    <a href="{{ $ui['smap']['url'] }}"
                       target="_blank"
                       rel="noopener noreferrer"
                       class="inline-flex items-center text-xs font-medium text-slate-500 hover:text-[#2E3192] transition-colors duration-200">
                        {{ $ui['smap']['label'] }}
                    </a>
                </div>
                <p class="text-xs text-slate-400">
                    {{ $ui['footer_copyright'] }}
                </p>
            </footer>
        </main>
    </div>
</body>
</html>
