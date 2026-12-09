{{-- =========================================================================
     KAWAN LRS — Baris Akses Cepat Akun Demo (Controlled via config/auth_ui.php)
     ========================================================================= --}}
@php
    $ui = config('auth_ui');
@endphp

@if (!empty($ui['show_demo_quick_access']))
    <div class="border-t border-slate-200/80 mt-4 pt-3.5 space-y-2">
        <p class="text-xs font-medium text-slate-400">
            {{ $ui['demo_label'] }}
        </p>
        <div class="flex flex-wrap items-center gap-1.5">
            @foreach ($ui['demo_accounts'] as $acc)
                <button type="button"
                        data-demo-chip="{{ $acc['email'] }}"
                        onclick="window.KawanAdminLogin && window.KawanAdminLogin.quickFill('{{ $acc['email'] }}')"
                        class="px-2.5 py-1.5 rounded-lg border border-slate-200/90 bg-white hover:border-[#2E3192]/50 hover:text-[#2E3192] text-xs font-semibold text-slate-600 transition-colors duration-200 ease-out cursor-pointer">
                    {{ $acc['label'] }}
                </button>
            @endforeach
        </div>
    </div>
@endif
