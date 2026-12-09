{{-- =========================================================================
     KAWAN LRS — Login Gate Prototipe RBAC (Menutupi /admin saat belum login)
     ========================================================================= --}}
<div id="kawan-rbac-login-gate"
     class="fixed inset-0 z-[80] hidden items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm overflow-y-auto"
     role="dialog"
     aria-modal="true"
     aria-labelledby="rbac-login-title">

    <div class="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto">
        {{-- Garis Aksen Korporat LRS --}}
        <div class="h-1.5 bg-gradient-to-r from-[#003B73] via-sky-500 to-[#D32F2F]"></div>

        <div class="p-6 sm:p-7 space-y-5">
            {{-- Header Brand --}}
            <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                    <div class="h-11 w-11 px-1.5 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-2xs shrink-0">
                        <img src="{{ asset('images/logo.png') }}" alt="PT Len Railway Systems" class="h-7 w-auto object-contain">
                    </div>
                    <div>
                        <h2 id="rbac-login-title" class="text-base font-black text-[#003B73] tracking-tight">
                            Portal Admin KAWAN LRS
                        </h2>
                        <p class="text-[11px] font-medium text-slate-500">
                            PT Len Railway Systems · RBAC Dinamis
                        </p>
                    </div>
                </div>
            </div>

            {{-- Form Login --}}
            <form id="rbac-login-form"
                  onsubmit="window.KawanRbac && window.KawanRbac.submitLogin(event)"
                  class="space-y-3.5">
                <div>
                    <label for="rbac-login-email" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Email Akun Admin
                    </label>
                    <input id="rbac-login-email"
                           type="email"
                           required
                           autocomplete="username"
                           placeholder="superadmin@lrs.co.id"
                           class="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#003B73]" />
                </div>

                <div>
                    <label for="rbac-login-password" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                        Kata Sandi
                    </label>
                    <input id="rbac-login-password"
                           type="password"
                           required
                           autocomplete="current-password"
                           placeholder="••••••••"
                           class="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#003B73]" />
                </div>

                <div id="rbac-login-error" class="hidden p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700"></div>

                <button type="submit"
                        id="rbac-login-submit"
                        class="w-full h-11 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white text-sm font-extrabold shadow-sm transition-all cursor-pointer">
                    Masuk ke Portal Admin
                </button>
            </form>

            {{-- Panel Akun Demo Prototipe (1-Klik Quick Fill) --}}
            <div class="pt-4 border-t border-slate-100 space-y-2.5">
                <div class="flex items-center justify-between">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                        Akun Demo Prototipe (Klik untuk isi)
                    </span>
                </div>
                <div class="grid grid-cols-2 gap-2">
                    <button type="button"
                            onclick="window.KawanRbac && window.KawanRbac.quickFillDemo('superadmin@lrs.co.id')"
                            class="p-2.5 rounded-xl border border-blue-200 bg-blue-50/60 hover:bg-blue-100/70 text-left transition-colors cursor-pointer">
                        <div class="text-xs font-extrabold text-[#003B73]">Super Admin</div>
                        <div class="text-[10px] font-mono text-slate-500 truncate">superadmin@lrs.co.id</div>
                    </button>
                    <button type="button"
                            onclick="window.KawanRbac && window.KawanRbac.quickFillDemo('qa@lrs.co.id')"
                            class="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100/70 text-left transition-colors cursor-pointer">
                        <div class="text-xs font-extrabold text-indigo-800">Admin QA/QC</div>
                        <div class="text-[10px] font-mono text-slate-500 truncate">qa@lrs.co.id</div>
                    </button>
                    <button type="button"
                            onclick="window.KawanRbac && window.KawanRbac.quickFillDemo('pic@lrs.co.id')"
                            class="p-2.5 rounded-xl border border-amber-200 bg-amber-50/60 hover:bg-amber-100/70 text-left transition-colors cursor-pointer">
                        <div class="text-xs font-extrabold text-amber-800">PIC Proyek</div>
                        <div class="text-[10px] font-mono text-slate-500 truncate">pic@lrs.co.id</div>
                    </button>
                    <button type="button"
                            onclick="window.KawanRbac && window.KawanRbac.quickFillDemo('viewer@lrs.co.id')"
                            class="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/70 text-left transition-colors cursor-pointer">
                        <div class="text-xs font-extrabold text-emerald-800">Viewer Manajemen</div>
                        <div class="text-[10px] font-mono text-slate-500 truncate">viewer@lrs.co.id</div>
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
