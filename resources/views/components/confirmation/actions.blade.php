@props([
    'variant' => 'survey',
    'lockedCategory' => false,
])

@php
    $isComplaint = $variant === 'complaint';
    $locale = app()->getLocale() === 'en' ? 'en' : 'id';
    $actionsCopy = config("kawan_confirmation.{$locale}.actions", config('kawan_confirmation.id.actions', []));
    $gatewayQuery = \Illuminate\Support\Arr::except(request()->query(), ['auto_category']);
    $gatewayUrl = route('portal.gateway', $gatewayQuery);
@endphp

<div class="space-y-2.5 pt-1 no-print">
    {{-- Primary CTA: Kembali ke Beranda (Solid LRS Navy #2E3192) --}}
    <a href="{{ $gatewayUrl }}"
       id="btn-confirm-{{ $variant }}-home"
       data-kawan-home-link="true"
       class="w-full py-3.5 px-5 rounded-xl bg-[#2E3192] hover:bg-[#232578] text-white font-extrabold text-sm shadow-sm shadow-[#2E3192]/20 transition-all active:scale-[0.99] inline-flex items-center justify-center gap-2">
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
        <span data-confirm-text="actions.home">{{ $actionsCopy['home'] ?? '' }}</span>
    </a>

    {{-- Secondary CTA --}}
    @if ($isComplaint)
        <button type="button"
                id="btn-create-another-complaint"
                onclick="resetToComplaintForm()"
                class="w-full py-3.5 px-5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-sm transition-all active:scale-[0.99] inline-flex items-center justify-center gap-2 cursor-pointer">
            <span data-confirm-text="actions.another_complaint">{{ $actionsCopy['another_complaint'] ?? '' }}</span>
        </button>
    @else
        <button type="button"
                id="btn-fill-other-category"
                onclick="actionFillOtherCategory()"
                data-category-unlock-action="true"
                class="{{ $lockedCategory ? 'hidden ' : '' }}w-full py-3.5 px-5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-sm transition-all active:scale-[0.99] inline-flex items-center justify-center gap-2 cursor-pointer">
            <span data-confirm-text="actions.another_survey">{{ $actionsCopy['another_survey'] ?? '' }}</span>
        </button>
    @endif
</div>
