@props([
    'mode' => 'survey',
])

@php
    $isComplaint = ($mode === 'complaint');
@endphp

<div id="receipt-card-container"
     data-receipt-mode="{{ $mode }}"
     class="receipt-card bg-slate-50/95 rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex flex-col justify-between text-xs space-y-4 shadow-2xs transition-transform duration-200 ease-out will-change-transform select-text text-left">

    {{-- Header Receipt: Identitas & Waktu Submit --}}
    <div class="font-extrabold text-[#1a336e] uppercase tracking-wider text-[11px] pb-2.5 border-b border-slate-200/80 flex items-center justify-between gap-2">
        <span id="{{ $isComplaint ? 'txt-confirm-summary-title' : 'txt-summary-title' }}" class="flex items-center gap-1.5">
            {{ $isComplaint ? 'Ringkasan Laporan Keluhan' : 'Ringkasan Data Survei' }}
        </span>
        <span class="text-slate-400 font-semibold text-[11px]" id="{{ $isComplaint ? 'confirm-submitted-time' : 'success-submitted-time' }}">-</span>
    </div>

    {{-- Pill Nomor Referensi / Nomor Tiket dengan Tombol Salin --}}
    {{-- <div class="bg-white rounded-xl border border-slate-200/90 p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
        <div class="min-w-0">
            <span id="{{ $isComplaint ? 'txt-confirm-ticket-lbl' : 'txt-ref-label' }}" class="text-[10px] sm:text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
                {{ $isComplaint ? 'Nomor Tiket Resmi' : 'Nomor Referensi:' }}
            </span>
            <span id="{{ $isComplaint ? 'confirm-ticket-id' : 'success-reference-no' }}" class="text-[#1a336e] font-black text-xs sm:text-sm tracking-wider select-all block truncate">
                {{ $isComplaint ? '#TKT-0000' : '-' }}
            </span>
        </div>

        <button type="button"
                id="{{ $isComplaint ? 'btn-copy-ticket' : 'btn-copy-ref' }}"
                onclick="{{ $isComplaint ? 'copyCreatedTicketId()' : 'copyReferenceNo()' }}"
                class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-[#1a336e] border border-slate-200 shadow-2xs hover:shadow-xs transition-all active:scale-95 focus:outline-none cursor-pointer shrink-0"
                title="{{ $isComplaint ? 'Salin Nomor Tiket' : 'Salin Nomor Referensi' }}"
                aria-label="{{ $isComplaint ? 'Salin Nomor Tiket' : 'Salin Nomor Referensi' }}">
            <svg id="{{ $isComplaint ? 'icon-copy-ticket' : 'icon-copy-ref' }}" class="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
            </svg>
            <span id="{{ $isComplaint ? 'txt-btn-copy-ticket' : 'txt-copy-ref' }}">Salin</span>
        </button>
    </div> --}}

    {{-- Detail Metadata Dinamis (Semantic dl/dt/dd) --}}
    @if ($isComplaint)
        <dl class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600 flex-1">
            <div class="space-y-0.5 min-w-0 bg-white/70 p-2.5 rounded-xl border border-slate-200/60">
                <dt id="lbl-sum-reporter" class="text-slate-400 font-semibold block text-[10px] uppercase tracking-wider">Pelapor</dt>
                <dd id="sum-reporter" class="font-bold text-slate-800 text-xs sm:text-sm truncate">-</dd>
            </div>
            <div class="space-y-0.5 min-w-0 bg-white/70 p-2.5 rounded-xl border border-slate-200/60">
                <dt id="lbl-sum-project" class="text-slate-400 font-semibold block text-[10px] uppercase tracking-wider">Proyek / Instansi</dt>
                <dd id="sum-project" class="font-bold text-slate-800 text-xs sm:text-sm truncate">-</dd>
            </div>
            <div class="space-y-0.5 min-w-0 bg-white/70 p-2.5 rounded-xl border border-slate-200/60">
                <dt id="lbl-sum-category" class="text-slate-400 font-semibold block text-[10px] uppercase tracking-wider">Kategori</dt>
                <dd id="sum-category" class="font-bold text-slate-800 text-xs sm:text-sm truncate">-</dd>
            </div>
            <div class="space-y-0.5 min-w-0 bg-white/70 p-2.5 rounded-xl border border-slate-200/60">
                <dt id="lbl-sum-urgency" class="text-slate-400 font-semibold block text-[10px] uppercase tracking-wider">Urgensi &amp; Waktu Lapor</dt>
                <dd id="sum-urgency-time" class="font-bold text-slate-800 text-xs sm:text-sm break-words leading-snug">-</dd>
            </div>
        </dl>
    @else
        <dl class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600 flex-1">
            <div class="space-y-0.5 min-w-0 bg-white/70 p-2.5 rounded-xl border border-slate-200/60">
                <dt id="lbl-resp-id" class="text-slate-400 font-semibold block text-[10px] uppercase tracking-wider">ID RESPONDEN</dt>
                <dd id="success-respondent-id" class="font-bold text-slate-800 text-xs sm:text-sm truncate">-</dd>
            </div>
            <div class="space-y-0.5 min-w-0 bg-white/70 p-2.5 rounded-xl border border-slate-200/60">
                <dt id="lbl-proj-name" class="text-slate-400 font-semibold block text-[10px] uppercase tracking-wider">PROYEK</dt>
                <dd id="success-project-name" class="font-bold text-slate-800 text-xs sm:text-sm truncate">-</dd>
            </div>
            <div class="space-y-0.5 min-w-0 bg-white/70 p-2.5 rounded-xl border border-slate-200/60">
                <dt id="lbl-cat-summary" class="text-slate-400 font-semibold block text-[10px] uppercase tracking-wider">KATEGORI</dt>
                <dd id="success-category-summary" class="font-bold text-slate-800 text-xs sm:text-sm truncate">-</dd>
            </div>
            <div class="space-y-0.5 min-w-0 bg-white/70 p-2.5 rounded-xl border border-slate-200/60">
                <dt id="lbl-attach-name" class="text-slate-400 font-semibold block text-[10px] uppercase tracking-wider">FILE LAMPIRAN</dt>
                <dd id="success-attachment-name" class="font-bold text-slate-800 text-xs sm:text-sm truncate">-</dd>
            </div>
        </dl>
    @endif
</div>

{{-- Subtle 3D Tilt Script (Desktop Only) --}}
<script>
(function() {
    const card = document.getElementById('receipt-card-container');
    if (!card) return;

    // Aktifkan hanya pada pointer fine (desktop)
    if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        let isHovering = false;

        card.addEventListener('mouseenter', () => {
            isHovering = true;
            card.style.transition = 'transform 0.1s ease-out';
        });

        card.addEventListener('mousemove', (e) => {
            if (!isHovering) return;
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            // Efek subtle rotasi maks 4 derajat
            const rotateX = ((centerY - y) / centerY) * 4;
            const rotateY = ((x - centerX) / centerX) * 4;

            card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.008, 1.008, 1.008)`;
        });

        card.addEventListener('mouseleave', () => {
            isHovering = false;
            card.style.transition = 'transform 0.4s ease-out';
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
        });
    }

    /**
     * Unduh Payload Tanda Terima dalam Format JSON (Survei atau Keluhan)
     */
    window.downloadSurveyReceiptJSON = function() {
        const mode = card.dataset.receiptMode || 'survey';
        const isComplaintMode = (mode === 'complaint');
        const refNo = document.getElementById(isComplaintMode ? 'confirm-ticket-id' : 'success-reference-no')?.textContent.trim() || 'LRS-RECEIPT';

        const receiptData = isComplaintMode
            ? {
                company: 'PT Len Railway Systems',
                document: 'Client Complaint Ticket Receipt',
                ticket_id: refNo,
                reporter: document.getElementById('sum-reporter')?.textContent.trim() || '',
                project_name: document.getElementById('sum-project')?.textContent.trim() || '',
                category: document.getElementById('sum-category')?.textContent.trim() || '',
                urgency_and_time: document.getElementById('sum-urgency-time')?.textContent.trim() || new Date().toISOString(),
                integrity_system: 'SMAP ISO 37001:2016 Compliant'
            }
            : {
                company: 'PT Len Railway Systems',
                document: 'Survey Satisfaction Receipt (FRM-QOP-06-02)',
                reference_number: refNo,
                respondent_id: document.getElementById('success-respondent-id')?.textContent.trim() || '',
                project_name: document.getElementById('success-project-name')?.textContent.trim() || '',
                category: document.getElementById('success-category-summary')?.textContent.trim() || '',
                submitted_at: document.getElementById('success-submitted-time')?.textContent.trim() || new Date().toISOString(),
                integrity_system: 'SMAP ISO 37001:2016 Compliant'
            };

        const blob = new Blob([JSON.stringify(receiptData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Receipt-${refNo.replace('#', '')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        if (window.showToast) {
            let isEn = false;
            try {
                isEn = localStorage.getItem('lrs_client_lang') === 'en';
            } catch (e) {}
            window.showToast(
                '',
                isEn ? 'Download Complete' : 'Unduh Berhasil',
                isEn ? `JSON receipt file ${refNo} has been downloaded.` : `File JSON tanda terima ${refNo} telah diunduh.`
            );
        }
    };
})();
</script>
