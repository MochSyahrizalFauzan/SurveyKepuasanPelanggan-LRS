@props([
    'receivedAt' => null,
])

@php
    $locale = app()->getLocale() === 'en' ? 'en' : 'id';
    $complaintCopy = config("kawan_confirmation.{$locale}.complaint", config('kawan_confirmation.id.complaint', []));
@endphp

<x-confirmation.card variant="complaint" container-id="complaint-success-container">
    <x-confirmation.icon variant="complaint" />

    <div class="space-y-2.5">
        <div class="flex justify-center">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-700">
                <span aria-hidden="true">✓</span>
                <span id="txt-complaint-badge" data-confirm-text="complaint.badge">{{ $complaintCopy['badge'] ?? '' }}</span>
            </span>
        </div>

        <h2 id="txt-confirm-title"
            data-confirm-text="complaint.title"
            class="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
            {{ $complaintCopy['title'] ?? '' }}
        </h2>

        <p id="txt-confirm-subtitle"
           data-confirm-text="complaint.subtitle"
           class="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            {{ $complaintCopy['subtitle'] ?? '' }}
        </p>
    </div>

    <x-confirmation.summary variant="complaint" :received-at="$receivedAt" />

    <x-confirmation.notice variant="complaint" />

    <x-confirmation.actions variant="complaint" />
</x-confirmation.card>
