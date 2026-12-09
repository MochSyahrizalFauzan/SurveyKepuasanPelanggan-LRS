{{-- =========================================================================
     KAWAN LRS — Panel Kiri Desktop (/admin/login)
     Reuse 100% <x-kawan-ambient-bg /> tanpa duplikasi SVG / CSS
     ========================================================================= --}}
@php
    $ui = config('auth_ui');
@endphp

<aside class="hidden lg:flex lg:col-span-5 relative flex-col justify-between bg-slate-50/70 border-r border-slate-200/80 p-10 xl:p-12 overflow-hidden">
    {{-- Background Bergerak Menyatu (Reuse Gateway Component) --}}
    <x-kawan-ambient-bg class="opacity-85" />

    {{-- Atas: Logo Lengkap Resmi PT Len Railway Systems --}}
    <div class="relative z-10">
        <a href="{{ route('portal.gateway') }}" class="inline-flex items-center focus:outline-none">
            <img src="{{ asset('images/logo.png') }}"
                 alt="PT Len Railway Systems"
                 class="h-11 w-auto object-contain">
        </a>
    </div>

    {{-- Tengah-Bawah: Identitas Minimalis KAWAN LRS --}}
    <div class="relative z-10 my-auto py-12 max-w-sm">
        <p class="text-xs font-semibold tracking-[0.16em] uppercase text-slate-500">
            {{ $ui['eyebrow'] }}
        </p>
        <h2 class="text-4xl font-extrabold tracking-tight text-slate-900 mt-2 leading-tight">
            {{ $ui['brand_title'] }}
        </h2>
        <p class="text-sm text-slate-600 leading-relaxed mt-3">
            {{ $ui['brand_subtitle'] }}
        </p>
    </div>

    {{-- Bawah: Tautan SMAP ISO 37001 --}}
    <div class="relative z-10">
        <a href="{{ $ui['smap']['url'] }}"
           target="_blank"
           rel="noopener noreferrer"
           class="inline-flex items-center text-xs font-medium text-slate-500 hover:text-[#2E3192] transition-colors duration-200">
            {{ $ui['smap']['label'] }}
        </a>
    </div>
</aside>
