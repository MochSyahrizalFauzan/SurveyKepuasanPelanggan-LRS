@props([
    'url' => null,
    'badge' => null,
    'title' => null,
    'subtitle' => null,
    'cta' => null,
    'openInNewTab' => true,
])

@php
    $locale = app()->getLocale() === 'en' ? 'en' : 'id';
    $smapCopy = config("kawan_confirmation.{$locale}.smap", config('kawan_confirmation.id.smap', []));
    $resolvedUrl = $url ?? ($smapCopy['url'] ?? 'https://lrs.co.id/about-us/smap');
    $resolvedBadge = $badge ?? ($smapCopy['badge'] ?? 'SMAP • ISO 37001');
    $resolvedTitle = $title ?? ($smapCopy['title'] ?? 'Sistem Manajemen Anti Penyuapan');
    $resolvedSubtitle = $subtitle ?? ($smapCopy['subtitle'] ?? 'Komitmen integritas PT Len Railway Systems');
    $resolvedCta = $cta ?? ($smapCopy['cta'] ?? 'Lihat Info');
@endphp

<a href="{{ $resolvedUrl }}"
   data-confirm-href="smap.url"
   @if ($openInNewTab) target="_blank" rel="noopener noreferrer" @endif
   class="group flex items-center justify-between gap-2.5 w-full rounded-xl bg-white hover:bg-blue-50/60 border border-blue-200/80 hover:border-[#2E3192]/55 px-3 py-2 shadow-2xs hover:shadow-xs transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E3192] focus-visible:ring-offset-1 active:scale-[0.99]">

    <span class="flex items-center gap-2.5 min-w-0 flex-1">
        {{-- Ikon Perisai Ringkas --}}
        <span class="flex items-center justify-center w-8 h-8 rounded-lg bg-[#2E3192]/10 text-[#2E3192] group-hover:bg-[#2E3192] group-hover:text-white transition-colors duration-200 shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 3l7 4v5c0 4.5-3 8.2-7 9-4-.8-7-4.5-7-9V7l7-4z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.5 12.2l1.8 1.8 3.4-3.8" />
            </svg>
        </span>

        {{-- Teks SMAP Ringkas --}}
        <span class="flex-1 min-w-0 text-left">
            <span class="block text-[10px] font-extrabold tracking-wider uppercase text-[#2E3192] leading-tight"
                  data-confirm-text="smap.badge">
                {{ $resolvedBadge }}
            </span>
            <span class="block text-xs font-bold text-slate-800 leading-snug group-hover:text-[#2E3192] group-hover:underline underline-offset-2 transition-colors"
                  data-confirm-text="smap.title">
                {{ $resolvedTitle }}
            </span>
            <span class="block text-[11px] text-slate-500 leading-tight mt-0.5"
                  data-confirm-text="smap.subtitle">
                {{ $resolvedSubtitle }}
            </span>
        </span>
    </span>

    {{-- Pill Aksi Ringkas (Jelas Dapat Diklik) --}}
    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2E3192]/10 group-hover:bg-[#2E3192] text-[#2E3192] group-hover:text-white border border-[#2E3192]/20 font-extrabold text-[11px] transition-colors duration-200 shrink-0">
        <span data-confirm-text="smap.cta">{{ $resolvedCta }}</span>
        <svg class="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
             fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 17L17 7M9 7h8v8" />
        </svg>
    </span>
</a>
