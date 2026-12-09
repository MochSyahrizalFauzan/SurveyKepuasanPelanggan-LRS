{{-- =========================================================================
     KAWAN LRS — Form Tambah / Edit Penerima Notifikasi Email
     ========================================================================= --}}
@php
    $events = config('kawan_notifications.events', []);
@endphp

<div class="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
    <div class="flex items-center justify-between gap-2">
        <div>
            <h2 id="notif-form-heading" class="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                <x-ri-mail-add-line class="w-4 h-4 text-[#003B73]" />
                <span>Tambah Penerima Email</span>
            </h2>
            <p class="text-[11px] text-slate-500 mt-0.5">
                Daftarkan email PIC/unit internal dan pilih jenis notifikasi yang ingin diterima.
            </p>
        </div>
        <button type="button"
                id="notif-form-cancel-btn"
                onclick="window.LrsEmailNotifications && window.LrsEmailNotifications.resetForm()"
                class="hidden px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer">
            Batal Edit
        </button>
    </div>

    <form id="notif-recipient-form"
          onsubmit="window.LrsEmailNotifications && window.LrsEmailNotifications.submitForm(event)"
          class="space-y-3.5">
        <input type="hidden" id="notif-recipient-id" value="" />

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
                <label for="notif-recipient-name" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Nama / PIC / Unit <span class="text-rose-500">*</span>
                </label>
                <input id="notif-recipient-name"
                       type="text"
                       required
                       maxlength="120"
                       placeholder="Contoh: Tim QA / QC LRS"
                       class="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#003B73]" />
            </div>
            <div>
                <label for="notif-recipient-email" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Alamat Email <span class="text-rose-500">*</span>
                </label>
                <input id="notif-recipient-email"
                       type="email"
                       required
                       maxlength="180"
                       placeholder="contoh: qa@lrs.co.id"
                       class="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#003B73]" />
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
            <div>
                <label for="notif-recipient-notes" class="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Catatan (Opsional)
                </label>
                <input id="notif-recipient-notes"
                       type="text"
                       maxlength="300"
                       placeholder="Misal: Penerima utama semua laporan proyek"
                       class="w-full h-10 px-3.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#003B73]" />
            </div>

            <div class="pt-1 md:pt-5">
                <label class="inline-flex items-center gap-2.5 cursor-pointer select-none">
                    <input id="notif-recipient-active"
                           type="checkbox"
                           checked
                           class="w-4 h-4 rounded border-slate-300 text-[#003B73] focus:ring-[#003B73]" />
                    <span class="text-xs font-bold text-slate-700">Status Aktif (menerima email sesuai event)</span>
                </label>
            </div>
        </div>

        <div class="pt-1">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Pemicu Event Email
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                @foreach ($events as $eventKey => $eventCfg)
                    <label class="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-blue-50/30 cursor-pointer">
                        <input id="notif-flag-{{ $eventCfg['key'] }}"
                               type="checkbox"
                               checked
                               class="mt-0.5 rounded border-slate-300 text-[#003B73] focus:ring-[#003B73]" />
                        <span class="min-w-0">
                            <span class="block text-xs font-extrabold text-slate-800">{{ $eventCfg['label'] }}</span>
                            <span class="block text-[11px] text-slate-500 leading-snug mt-0.5">{{ $eventCfg['description'] }}</span>
                        </span>
                    </label>
                @endforeach
            </div>
        </div>

        <div id="notif-form-error" class="hidden p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700"></div>

        <div class="flex justify-end">
            <button type="submit"
                    id="notif-form-submit-btn"
                    class="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-xl bg-[#003B73] hover:bg-[#002B54] text-white text-xs sm:text-sm font-extrabold shadow-sm transition-all cursor-pointer">
                <x-ri-save-line class="w-4 h-4 shrink-0" />
                <span id="notif-form-submit-label">Simpan Penerima</span>
            </button>
        </div>
    </form>
</div>
