{{-- =========================================================================
     KAWAN LRS — Form Login Ultra-Minimalis Borderless (/admin/login)
     ========================================================================= --}}
@php
    $ui = config('auth_ui');
    $fields = $ui['fields'];
@endphp

<div class="w-full max-w-[420px] mx-auto kawan-auth-enter">
    <div class="kawan-auth-card rounded-2xl bg-white/95 border border-slate-200/90 overflow-hidden">
        {{-- Garis Aksen Atas dengan Cahaya Berjalan Halus --}}
        <div class="kawan-light-rail h-1 w-full" aria-hidden="true"></div>

        {{-- Sapuan Cahaya Sangat Halus Melintasi Permukaan Kartu --}}
        <div class="kawan-card-light-sweep" aria-hidden="true"></div>

        <div class="relative z-10 p-5 sm:p-7">
            {{-- Eyebrow Khusus Mobile/Tablet --}}
            <p class="lg:hidden text-[11px] font-semibold tracking-[0.16em] uppercase text-slate-500 mb-1.5">
                {{ $ui['eyebrow'] }}
            </p>

            {{-- Heading & Subjudul dengan Lencana Ikon Halus --}}
            <div class="flex items-start justify-between gap-3">
                <div>
                    <h1 class="text-2xl font-bold tracking-tight text-slate-900">
                        {{ $ui['heading'] }}
                    </h1>
                    <p class="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                        {{ $ui['subheading'] }}
                    </p>
                </div>
                <span class="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#2E3192]/8 text-[#2E3192] border border-[#2E3192]/15 shrink-0">
                    <x-ri-shield-keyhole-line class="w-4 h-4" />
                </span>
            </div>

            {{-- Inline Error Alert --}}
            <div id="admin-login-error"
                 role="alert"
                 class="hidden mt-4 bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 leading-snug transition-all duration-200">
            </div>

            <form id="admin-login-form"
                  onsubmit="window.KawanAdminLogin && window.KawanAdminLogin.submit(event)"
                  class="mt-5 space-y-3.5">
                {{-- Email Korporat --}}
                <div>
                    <label for="admin-login-email" class="block text-xs font-semibold text-slate-700 mb-1.5">
                        {{ $fields['email_label'] }}
                    </label>
                    <div class="relative">
                        <span class="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                            <x-ri-mail-line class="w-4 h-4" />
                        </span>
                        <input id="admin-login-email"
                               name="email"
                               type="email"
                               required
                               autocomplete="username"
                               placeholder="{{ $fields['email_placeholder'] }}"
                               class="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50/50 focus:bg-white border border-slate-300/90 rounded-xl shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] transition-all duration-200 ease-out focus:outline-none focus:border-[#2E3192] focus:ring-4 focus:ring-[#2E3192]/10" />
                    </div>
                </div>

                {{-- Kata Sandi + Toggle Mata --}}
                <div>
                    <label for="admin-login-password" class="block text-xs font-semibold text-slate-700 mb-1.5">
                        {{ $fields['password_label'] }}
                    </label>
                    <div class="relative">
                        <span class="pointer-events-none absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                            <x-ri-lock-line class="w-4 h-4" />
                        </span>
                        <input id="admin-login-password"
                               name="password"
                               type="password"
                               required
                               autocomplete="current-password"
                               placeholder="{{ $fields['password_placeholder'] }}"
                               class="w-full min-h-[44px] pl-10 pr-11 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50/50 focus:bg-white border border-slate-300/90 rounded-xl shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] transition-all duration-200 ease-out focus:outline-none focus:border-[#2E3192] focus:ring-4 focus:ring-[#2E3192]/10" />
                        <button type="button"
                                id="admin-login-toggle-password"
                                onclick="window.KawanAdminLogin && window.KawanAdminLogin.togglePassword()"
                                aria-label="Tampilkan atau sembunyikan kata sandi"
                                class="absolute inset-y-0 right-0 px-3 flex items-center text-slate-400 hover:text-slate-700 transition-colors duration-200 cursor-pointer">
                            <x-ri-eye-line id="admin-login-eye-open" class="w-4 h-4" />
                            <x-ri-eye-off-line id="admin-login-eye-closed" class="w-4 h-4 hidden" />
                        </button>
                    </div>
                </div>

                {{-- Baris Opsi: Ingat Sesi & Bantuan Akses --}}
                <div class="flex items-center justify-between gap-2 pt-0.5">
                    <label class="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
                        <input id="admin-login-remember"
                               type="checkbox"
                               checked
                               class="w-4 h-4 rounded border-slate-300 text-[#2E3192] focus:ring-[#2E3192]/20 cursor-pointer" />
                        <span>{{ $fields['remember_label'] }}</span>
                    </label>

                    <button type="button"
                            id="admin-login-help-btn"
                            onclick="window.KawanAdminLogin && window.KawanAdminLogin.toggleHelp()"
                            class="text-xs font-semibold text-slate-500 hover:text-[#2E3192] transition-colors duration-200 cursor-pointer">
                        {{ $fields['help_link'] }}
                    </button>
                </div>

                {{-- Catatan Bantuan Akses Inline --}}
                <div id="admin-login-help-note"
                     class="hidden rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-600 leading-relaxed">
                    {{ $fields['help_message'] }}
                </div>

                {{-- Tombol Utama Submit 3D Tactile --}}
                <div class="pt-1">
                    <button type="submit"
                            id="admin-login-submit"
                            class="kawan-btn-3d group w-full min-h-[46px] py-3 px-4 rounded-xl text-white text-sm font-semibold transition-all duration-200 ease-out inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                        <span id="admin-login-spinner" class="hidden w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin"></span>
                        <span id="admin-login-submit-text">{{ $fields['submit_label'] }}</span>
                        <span id="admin-login-arrow" aria-hidden="true" class="transition-transform duration-200 ease-out group-hover:translate-x-1">&rarr;</span>
                    </button>
                </div>
            </form>

            {{-- Akses Cepat Akun Demo --}}
            <x-auth.demo-quick-access />
        </div>
    </div>
</div>
