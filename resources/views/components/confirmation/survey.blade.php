@props([
    'receivedAt' => null,
    'lockedCategory' => false,
])

@php
    $locale = app()->getLocale() === 'en' ? 'en' : 'id';
    $surveyCopy = config("kawan_confirmation.{$locale}.survey", config('kawan_confirmation.id.survey', []));
@endphp

<x-confirmation.card variant="survey" container-id="survey-success-container">
    <x-confirmation.icon variant="survey" />

    <div class="space-y-2.5">
        <div class="flex justify-center">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700">
                <span aria-hidden="true">✓</span>
                <span id="txt-success-badge" data-confirm-text="survey.badge">{{ $surveyCopy['badge'] ?? '' }}</span>
            </span>
        </div>

        <h2 id="txt-success-title"
            data-confirm-text="survey.title"
            class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
            {{ $surveyCopy['title'] ?? '' }}
        </h2>

        <p id="txt-success-msg"
           data-confirm-text="survey.subtitle"
           class="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            {{ $surveyCopy['subtitle'] ?? '' }}
        </p>
    </div>

    <x-confirmation.summary variant="survey" :received-at="$receivedAt" />

    <x-confirmation.actions variant="survey" :locked-category="$lockedCategory" />
    <x-footer />
</x-confirmation.card>

