@props([
    'variant' => 'survey',
])

@php
    $isComplaint = $variant === 'complaint';
@endphp

@if ($isComplaint)
    <div class="w-20 h-20 mx-auto rounded-full bg-sky-50/90 flex items-center justify-center" aria-hidden="true">
        <div class="w-15 h-15 rounded-full bg-cyan-100/85 flex items-center justify-center">
            <div class="w-11 h-11 rounded-full bg-sky-600 text-white shadow-sm shadow-sky-600/25 flex items-center justify-center">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
            </div>
        </div>
    </div>
@else
    <div class="w-20 h-20 mx-auto rounded-full bg-emerald-50/90 flex items-center justify-center" aria-hidden="true">
        <div class="w-15 h-15 rounded-full bg-emerald-100/90 flex items-center justify-center">
            <div class="w-11 h-11 rounded-full bg-emerald-600 text-white shadow-sm shadow-emerald-600/25 flex items-center justify-center">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2.6" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
            </div>
        </div>
    </div>
@endif
