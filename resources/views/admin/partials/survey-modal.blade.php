{{-- =========================================================================
     MODAL DETAIL RINCIAN SURVEI KEPUASAN
     ========================================================================= --}}
<div id="surveyDetailModal"
     class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto"
     role="dialog"
     aria-modal="true"
     aria-labelledby="modal-survey-ref">

    <div class="bg-white rounded-2xl border border-slate-200/80 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">

        {{-- Header Modal --}}
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
            <div class="flex items-center gap-3">
                <div>
                    <div class="flex items-center gap-2">
                        <span id="modal-survey-ref" class="text-base font-black text-[#003B73]">SRV-XXXX</span>
                        <span id="modal-survey-category-badge" class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border bg-blue-50 text-blue-700 border-blue-200">
                            Kategori
                        </span>
                    </div>
                    <div class="text-xs font-semibold text-slate-500 mt-0.5" id="modal-survey-datetime">
                        Tanggal & Jam Submit
                    </div>
                </div>
            </div>

            <button type="button"
                    onclick="closeSurveyDetailModal()"
                    aria-label="Tutup Rincian Survei"
                    class="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none cursor-pointer">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>

        {{-- Body Modal (Scrollable) --}}
        <div class="p-6 overflow-y-auto space-y-5 text-slate-700 flex-1">

            {{-- Ringkasan Identitas Klien & Proyek --}}
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50/90 border border-slate-200/80 text-xs">
                <div>
                    <span class="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Nama Klien / Responden</span>
                    <span id="modal-survey-client-name" class="font-extrabold text-slate-800 text-sm">Nama Klien</span>
                    <span id="modal-survey-client-role" class="block text-[11px] text-slate-500 font-medium mt-0.5">Jabatan / Instansi</span>
                </div>
                <div>
                    <span class="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Proyek Pekerjaan</span>
                    <span id="modal-survey-project-name" class="font-extrabold text-[#003B73] text-sm">Nama Proyek</span>
                    <span id="modal-survey-personnel-name" class="block text-[11px] text-slate-500 font-medium mt-0.5">Personel Pendamping: -</span>
                </div>
            </div>


            {{-- Blok Khusus: Alasan Wajib Penilaian Rendah (Skor Kepuasan < 4) --}}
            <div id="modal-survey-low-score-section" class="hidden rounded-2xl border border-rose-200/90 bg-rose-50/70 p-4 space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                        <span class="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z" />
                            </svg>
                        </span>
                        <h4 class="text-xs font-extrabold text-rose-900 uppercase tracking-wider">
                            Alasan Wajib Skor Kepuasan &lt; 4
                        </h4>
                    </div>
                    <span id="modal-survey-low-score-badge" class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-600 text-white tabular-nums">
                        0 Indikator
                    </span>
                </div>
                <div id="modal-survey-low-score-list" class="space-y-2">
                    {{-- Diisi secara dinamis oleh JS --}}
                </div>
            </div>

            {{-- Tabel Rincian Jawaban Indikator --}}
            <div class="@container">
                <div class="grid grid-cols-1 @lg:grid-cols-12 items-center gap-2.5 mb-2.5">
                    <h4 class="@lg:col-span-6 text-xs font-bold text-slate-700 uppercase tracking-wider">
                        Rincian Penilaian Ganda (Kepentingan dan Kepuasan)
                    </h4>
                    <div class="@lg:col-span-6 @lg:justify-self-end grid grid-cols-2 @lg:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200/80 w-full @lg:w-auto" role="group" aria-label="Filter indikator survei">
                        <button type="button"
                                id="btn-modal-ind-all"
                                onclick="setSurveyModalIndicatorFilter('all')"
                                class="h-8 px-3 rounded-lg text-xs font-extrabold bg-[#003B73] text-white shadow-2xs transition-all whitespace-nowrap inline-flex items-center justify-center cursor-pointer">
                            Semua Indikator
                        </button>
                        <button type="button"
                                id="btn-modal-ind-low"
                                onclick="setSurveyModalIndicatorFilter('low')"
                                class="h-8 px-3 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 transition-all whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer">
                            <span>Hanya Skor &lt; 4</span>
                            <span id="modal-ind-low-count" class="px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 font-black tabular-nums">0</span>
                        </button>
                    </div>
                </div>
                <div class="border border-slate-200/80 rounded-xl overflow-hidden shadow-2xs">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr class="bg-slate-100/80 text-[10px] font-extrabold text-slate-600 uppercase tracking-wider border-b border-slate-200/80">
                                    <th class="py-2.5 px-3">Kode</th>
                                    <th class="py-2.5 px-3">Indikator Penilaian</th>
                                    <th class="py-2.5 px-3 text-center text-[#003B73]">Kepuasan (%)</th>
                                    <th class="py-2.5 px-3 text-center">Kepentingan (%)</th>
                                    <th class="py-2.5 px-3 text-center">Selisih</th>
                                </tr>
                            </thead>
                            <tbody id="modal-survey-answers-body" class="divide-y divide-slate-100 text-slate-700">
                                {{-- Diisi secara dinamis --}}
                            </tbody>
                        </table>
                    </div>

                    {{-- Footer Pagination Rincian Indikator Modal --}}
                    <div id="survey-modal-answers-pagination-bar" class="px-3.5 py-2.5 bg-slate-50/80 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div class="flex flex-wrap items-center gap-2.5">
                            <span id="survey-modal-answers-pagination-info" class="font-semibold text-slate-600 text-[11px] tabular-nums">
                                Menampilkan 0–0 dari 0 indikator
                            </span>
                            <div class="flex items-center gap-1.5">
                                <label for="survey-modal-answers-per-page" class="text-slate-500 font-medium text-[11px]">Baris:</label>
                                <select id="survey-modal-answers-per-page"
                                        onchange="onSurveyModalAnswersPerPageChange()"
                                        class="bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-[11px] font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
                                    <option value="5" selected>5</option>
                                    <option value="10">10</option>
                                    <option value="25">25</option>
                                </select>
                            </div>
                        </div>
                        <nav id="survey-modal-answers-pagination-controls" aria-label="Navigasi halaman indikator survei" class="flex items-center gap-1 flex-wrap"></nav>
                    </div>
                </div>
            </div>

            {{-- Saran Umum / Catatan Responden --}}
            <div>
                <h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Saran & Masukan Responden
                </h4>
                <div id="modal-survey-notes" class="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-600 leading-relaxed italic">
                    "Tidak ada catatan khusus yang disampaikan."
                </div>
            </div>

            {{-- Riwayat Perubahan Metadata (Audit Trail ISO 9001 & SMAP) --}}
            <div class="space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                    <div class="flex items-center gap-2">
                        <span class="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                        </span>
                        <h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider">
                            Riwayat Perubahan Metadata <span class="normal-case font-semibold text-slate-400">(Audit Trail)</span>
                        </h4>
                    </div>
                    <span id="modal-survey-audit-count" class="hidden px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800 border border-amber-200 tabular-nums">
                        0x
                    </span>
                </div>
                <div id="modal-survey-audit-trail" class="space-y-0">
                    <p class="text-xs text-slate-400 italic p-3 bg-slate-50 rounded-xl border border-slate-200/80">
                        Belum ada perubahan metadata.
                    </p>
                </div>
            </div>

            {{-- Lampiran Dokumen (Jika Ada) --}}
            <div id="modal-survey-attachment-wrap" class="hidden">
                <h4 class="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Lampiran Dokumen Pendukung
                </h4>
                <div class="flex items-center gap-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs">
                    <svg class="w-4 h-4 text-[#003B73] shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
                    </svg>
                    <span id="modal-survey-attachment-name" class="font-bold text-slate-700">dokumen.pdf</span>
                    <span class="text-[10px] text-slate-400 ml-auto font-medium">(Tersimpan di Sesi Lokal)</span>
                </div>
            </div>

        </div>

        {{-- Footer Modal --}}
        <div class="px-6 py-3.5 border-t border-slate-100 flex items-center justify-end bg-slate-50/50">
            <button type="button"
                    onclick="closeSurveyDetailModal()"
                    class="px-4 py-2 rounded-xl text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-700 transition-colors cursor-pointer">
                Tutup
            </button>
        </div>

    </div>

</div>
