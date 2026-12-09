@props([
    'variant' => 'survey',
    'receivedAt' => null,
])

@php
    $isComplaint = $variant === 'complaint';
    $locale = app()->getLocale() === 'en' ? 'en' : 'id';
    $variantCopy = config("kawan_confirmation.{$locale}.{$variant}", config("kawan_confirmation.id.{$variant}", []));
    $rows = $variantCopy['rows'] ?? [];
    $formattedTime = \App\Support\ConfirmationDateTime::formatWib($receivedAt, $locale);
@endphp

<div class="bg-slate-50/70 border border-slate-200/80 rounded-2xl text-left overflow-hidden"
     data-summary-variant="{{ $variant }}">
    <div class="px-4 sm:px-5 py-3 border-b border-slate-200/80">
        <h3 data-confirm-text="{{ $variant }}.summary_title"
            class="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
            {{ $variantCopy['summary_title'] ?? '' }}
        </h3>
    </div>

    <dl class="divide-y divide-slate-200/70 text-xs sm:text-sm">
        <div class="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4">
            <dt data-confirm-text="{{ $variant }}.rows.received_at"
                class="text-[11px] font-bold uppercase tracking-wider text-slate-500 shrink-0 pt-0.5">
                {{ $rows['received_at'] ?? '' }}
            </dt>
            <dd class="font-bold text-slate-800 sm:text-right break-words min-w-0">
                <time id="confirm-{{ $variant }}-received-at">{{ $formattedTime }}</time>
            </dd>
        </div>

        <div class="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4">
            <dt data-confirm-text="{{ $variant }}.rows.project"
                class="text-[11px] font-bold uppercase tracking-wider text-slate-500 shrink-0 pt-0.5">
                {{ $rows['project'] ?? '' }}
            </dt>
            <dd id="confirm-{{ $variant }}-project"
                class="font-bold text-slate-800 sm:text-right break-words min-w-0 leading-snug">
                {{ $variantCopy['general_project_fallback'] ?? '-' }}
            </dd>
        </div>

        <div class="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4">
            <dt data-confirm-text="{{ $variant }}.rows.category"
                class="text-[11px] font-bold uppercase tracking-wider text-slate-500 shrink-0 pt-0.5">
                {{ $rows['category'] ?? '' }}
            </dt>
            <dd id="confirm-{{ $variant }}-category"
                class="font-bold text-slate-800 sm:text-right break-words min-w-0 leading-snug">
                -
            </dd>
        </div>

        <div class="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
            <dt data-confirm-text="{{ $variant }}.rows.status"
                class="text-[11px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
                {{ $rows['status'] ?? '' }}
            </dt>
            <dd class="inline-flex items-center sm:justify-end gap-2 font-bold text-slate-800 break-words min-w-0">
                <span class="w-2 h-2 rounded-full shrink-0 {{ $isComplaint ? 'bg-sky-600' : 'bg-emerald-500' }}" aria-hidden="true"></span>
                <span id="confirm-{{ $variant }}-status"
                      data-confirm-text="{{ $variant }}.status_value">
                    {{ $variantCopy['status_value'] ?? '' }}
                </span>
            </dd>
        </div>
    </dl>
</div>
