@props([
    'variant' => 'survey',
    'containerId' => null,
])

@php
    $isComplaint = $variant === 'complaint';
    $resolvedId = $containerId ?? ($isComplaint ? 'complaint-success-container' : 'survey-success-container');
    $locale = app()->getLocale() === 'en' ? 'en' : 'id';
    $copy = config("kawan_confirmation.{$locale}", config('kawan_confirmation.id', []));
    $topGradientClass = $isComplaint
        ? 'bg-gradient-to-r from-[#D94126] to-[#2E3192]'
        : 'bg-gradient-to-r from-[#2E3192] to-[#D94126]';
@endphp

<section id="{{ $resolvedId }}"
         data-mode="{{ $variant }}"
         data-confirmation-variant="{{ $variant }}"
         class="hidden relative min-h-[calc(100dvh-6.5rem)] flex flex-col justify-center py-6 sm:py-10 px-4 sm:px-6 overflow-hidden rounded-3xl bg-gradient-to-b from-white via-slate-50/75 to-sky-50/55"
         aria-live="polite">

    {{-- Latar halus menyatu dengan aksen sirkuit PCB Gateway --}}
    <div class="pointer-events-none select-none absolute inset-0 z-0 opacity-50 overflow-hidden" aria-hidden="true">
        <div class="relative max-w-xl mx-auto h-full">
            <x-kawan-pcb-ornament />
        </div>
    </div>

    {{-- Kartu Konfirmasi Utama --}}
    <div class="relative z-10 w-full max-w-lg mx-auto rounded-3xl bg-white shadow-xl shadow-slate-900/5 border border-slate-100 overflow-hidden">
        <div class="h-1.5 w-full {{ $topGradientClass }}" aria-hidden="true"></div>

        <div class="p-5 sm:p-6 text-center space-y-4">
            {{ $slot }}
        </div>

        {{-- Banner Interaktif SMAP ISO 37001 di Dalam Kartu (Ringkas & Dapat Diklik) --}}
        <div class="px-5 sm:px-6 pb-4 pt-3 border-t border-slate-100 bg-slate-50/60">
            <x-confirmation.smap-banner />
        </div>
    </div>
</section>

@once
    <script>
        window.KAWAN_CONFIRMATION_I18N = @json(config('kawan_confirmation', []));
    </script>
@endonce
