<div id="panel-survei" class="panel active" role="tabpanel" aria-labelledby="tab-survei">
    <div class="space-y-6">

        @php
            $categories = $categories ?? config('survey.categories', []);
            $isGeneralMode = $isGeneralMode ?? (request()->query('mode') === 'general');

            // Resolusi gambar header card dengan fallback rapi
            $resolveCardImage = function ($catCode) {
                $candidates = [
                    'A' => ['dukunganLayanan.png', 'dukungan-layanan.jpg', 'dukunganLayanan.png'],
                    'B' => ['pelaksanaanProyek.png', 'pelaksanaan-proyek.jpg', 'pelaksanaanProyek.png'],
                    'C' => ['masaPemeliharaan.png', 'masa-pemeliharaan.jpg', 'masaPemeliharaan.png'],
                ];

                foreach ($candidates[$catCode] ?? [] as $file) {
                    if (file_exists(public_path('images/card/' . $file))) {
                        return asset('images/card/' . $file);
                    }
                }

                // Fallback default jika file belum ada di images/card/
                return asset('images/bg-railway-control.jpg');
            };
        @endphp

        <div id="qr-category-lock-banner"
             class="hidden items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 shadow-xs"
             role="status"
             aria-live="polite">
            <svg class="mt-0.5 h-5 w-5 shrink-0 text-amber-700" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                <rect width="14" height="11" x="5" y="10" rx="2" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 10V7a4 4 0 118 0v3m-4 4v3" />
            </svg>
            <p id="qr-category-lock-message" class="min-w-0 text-xs font-bold leading-relaxed"></p>
        </div>

        {{-- =====================================================================
             IDENTITAS MANDIRI MODE SURVEI UMUM (?mode=general / NON-KONTRAK)
             ===================================================================== --}}
        <div id="general-mode-identity-card"
             class="{{ $isGeneralMode ? '' : 'hidden' }} bg-gradient-to-br from-blue-50/90 via-white to-sky-50/60 rounded-2xl border border-blue-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(0,59,115,0.06)] space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2.5">
                    <span id="txt-general-mode-pill" class="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-[#003B73] text-white">
                        Survei Umum (Non-Kontrak)
                    </span>
                    <h3 id="txt-general-mode-title" class="text-sm md:text-base font-extrabold text-slate-800">
                        Identitas Proyek / Instansi (Opsional)
                    </h3>
                </div>
                <span id="txt-general-mode-badge" class="text-[11px] font-semibold text-slate-500">
                    Akses Terbuka Tanpa Nomor Kontrak
                </span>
            </div>
            <p id="txt-general-mode-desc" class="text-xs text-slate-600 leading-relaxed">
                Anda mengakses formulir melalui Tautan Survei Umum. Silakan isi nama proyek atau instansi Anda (opsional) agar evaluasi dapat diidentifikasi oleh tim PT Len Railway Systems.
            </p>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                    <label id="lbl-general-respondent" for="general-respondent-name" class="block font-bold text-slate-700 mb-1">
                        Nama (Opsional)
                    </label>
                    <input type="text"
                           id="general-respondent-name"
                           placeholder="Contoh: Budi Santoso"
                           oninput="syncGeneralModeSession()"
                           class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none transition-all">
                </div>
                <div>
                    <label id="lbl-general-institution" for="general-client-institution" class="block font-bold text-slate-700 mb-1">
                        Nama Instansi / Perusahaan (Opsional)
                    </label>
                    <input type="text"
                           id="general-client-institution"
                           placeholder="Contoh: PT Kereta Api Indonesia"
                           oninput="syncGeneralModeSession()"
                           class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none transition-all">
                </div>
                <div>
                    <label id="lbl-general-project" for="general-project-name" class="block font-bold text-slate-700 mb-1">
                        Bagian (Opsional)
                    </label>
                    <input type="text"
                           id="general-project-name"
                           placeholder="Contoh: Proyek Persinyalan Lintas Selatan"
                           oninput="syncGeneralModeSession()"
                           class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none transition-all">
                </div>
                <div>
                    <label id="lbl-general-respondent-position" for="general-respondent-position" class="block font-bold text-slate-700 mb-1">
                        Jabatan (Opsional)
                    </label>
                    <input type="text"
                           id="general-respondent-position"
                           placeholder="Contoh: Manajer Proyek"
                           oninput="syncGeneralModeSession()"
                           class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none transition-all">
                </div>
                <div>
                    <label id="lbl-general-respondent-phone" for="general-respondent-phone" class="block font-bold text-slate-700 mb-1">
                        No. Telepon (Opsional)
                    </label>
                    <input type="tel"
                           id="general-respondent-phone"
                           placeholder="Contoh: 0812 3456 7890"
                           inputmode="tel"
                           autocomplete="tel"
                           oninput="syncGeneralModeSession()"
                           class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 outline-none transition-all">
                </div>
            </div>
        </div>

        {{-- =========================================================================
             LANGKAH 1: PEMILIHAN KATEGORI (PROGRESSIVE DISCLOSURE)
             Hanya menampilkan 3 kartu pilihan interaktif.
             21 indikator tidak ditampilkan sekaligus.
             ========================================================================= --}}
        <div id="survey-step-1-category" class="space-y-6">

            {{-- Header Langkah 1 --}}
            <div class="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 md:p-7 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <h3 id="txt-step-1-title" class="text-xl md:text-2xl font-black text-slate-800 tracking-tight">
                            Pilih Kategori Survei Kepuasan
                        </h3>
                        <p id="txt-step-1-subtitle" class="text-xs md:text-sm text-slate-500 mt-1.5 leading-relaxed max-w-3xl">
                            Silakan pilih kategori layanan yang ingin Anda evaluasi terlebih dahulu. Indikator pertanyaan penilaian ganda akan ditampilkan secara bertahap.
                        </p>
                    </div>
                </div>
            </div>

            {{-- Grid 3 Kartu Kategori Interaktif (Desain 3 Lapis: Full-Bleed + Soft Blur + Gradient Overlay Elegan) --}}
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7 items-stretch">
                @foreach ($categories as $cat)
                    @php
                        $cardImgUrl = $resolveCardImage($cat['code']);
                    @endphp
                    <div class="category-select-card relative overflow-hidden rounded-3xl min-h-[280px] sm:min-h-[360px] lg:min-h-[420px] flex flex-col justify-between p-6 lg:p-7 shadow-[0_10px_30px_-10px_rgba(0,59,115,0.18)] border border-white/15 ring-1 ring-slate-900/5 group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-1.5"
                         id="cat-card-{{ $cat['code'] }}"
                         onclick="selectCategory('{{ $cat['code'] }}')">

                        {{-- LAPISAN 1 — GAMBAR FULL-BLEED + SOFT BLUR + OBJECT-TOP --}}
                        <img src="{{ $cardImgUrl }}"
                             alt="Kategori {{ $cat['code'] }}: {{ $cat['name'] }}"
                             loading="lazy"
                             class="category-card-img absolute inset-0 w-full h-full object-cover object-top"
                             onerror="this.onerror=null; this.src='{{ asset('images/bg-railway-control.jpg') }}'">

                        {{-- LAPISAN 2 — GRADIENT OVERLAY (KONTRAST TAJAM & MELEMBUT KE TENGAH) --}}
                        <div class="absolute inset-0 bg-gradient-to-t from-[#001A38]/95 via-[#002E63]/70 via-45% to-transparent transition-opacity duration-500 pointer-events-none"></div>
                            <span class="category-lock-indicator absolute right-4 top-4 z-20 hidden items-center gap-1.5 rounded-full border border-white/30 bg-slate-950/60 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                                <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                    <rect width="14" height="11" x="5" y="10" rx="2" />
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M8 10V7a4 4 0 118 0v3" />
                                </svg>
                                <span class="category-lock-label">Terkunci</span>
                            </span>

                        {{-- LAPISAN 3 — KONTEN CARD (relative z-10) --}}
                        {{-- Bagian Tengah & Bawah: Informasi Kategori & Tombol Aksi --}}
                        <div class="relative z-10 mt-auto pt-6">
                            {{-- Judul Kategori --}}
                            <h4 class="cat-card-title text-xl lg:text-2xl font-bold tracking-tight text-white mt-1 leading-snug"
                                id="cat-title-{{ $cat['code'] }}"
                                data-title-id="{{ $cat['name'] }}"
                                data-title-en="{{ $cat['name_en'] ?? $cat['name'] }}">
                                {{ $cat['name'] }}
                            </h4>

                            {{-- Deskripsi Singkat Kategori --}}
                            <p class="cat-card-desc text-sm text-slate-200/95 leading-relaxed mt-2 line-clamp-3"
                               id="cat-desc-{{ $cat['code'] }}"
                               data-desc-id="{{ $cat['description'] ?? '' }}"
                               data-desc-en="{{ $cat['description_en'] ?? ($cat['description'] ?? '') }}">
                                {{ $cat['description'] ?? 'Evaluasi performa mutu dan kepuasan pada aspek ' . $cat['name'] . '.' }}
                            </p>

                            {{-- Footer Tombol "Pilih Kategori Ini" + Panah Bulat --}}
                            <div class="border-t border-white/15 pt-4 mt-6 flex items-center justify-between">
                                <span class="cat-card-action-text text-xs md:text-sm font-semibold text-white">
                                    Pilih Kategori Ini
                                </span>
                                <div class="w-8 h-8 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center text-white transition-all duration-300 group-hover:translate-x-1.5 group-hover:bg-white group-hover:text-[#002E63] shadow-xs">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path>
                                    </svg>
                                </div>
                            </div>
                        </div>

                    </div>
                @endforeach
            </div>

            {{-- Informasi Keamanan & Kerahasiaan Data --}}
            <div class="bg-blue-50/70 rounded-2xl border border-blue-150 p-4 sm:p-5 text-xs text-slate-600 flex items-center gap-3">
                <p id="txt-privacy-note" class="leading-relaxed">
                    Data evaluasi Anda dilindungi dan digunakan secara internal oleh PT Len Railway Systems untuk peningkatan keandalan produk dan layanan berkelanjutan.
                </p>
            </div>

        </div>

        {{-- =========================================================================
             LANGKAH 2: FORMULIR INDIKATOR DINAMIS
             Hanya menampilkan indikator dari kategori yang dipilih oleh pengguna.
             ========================================================================= --}}
        <div id="survey-step-2-form" class="hidden space-y-6">

            {{-- Top Bar Langkah 2: Tombol Ganti Kategori & Info Kategori Terpilih (Sticky Header) --}}
            <div class="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 p-4 sm:p-5 md:p-6 shadow-[0_4px_20px_-4px_rgba(0,43,85,0.08)] sticky top-[104px] sm:top-[66px] md:top-[74px] z-20 transition-all">
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    {{-- Tombol Ganti Kategori --}}
                    <button type="button"
                            id="btn-change-category"
                            onclick="backToCategorySelection()"
                            class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold text-[#003B73] bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-all self-start sm:self-auto shadow-2xs active:scale-95">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
                        </svg>
                        <span id="txt-btn-change-cat">Ganti Kategori</span>
                    </button>

                    {{-- Badge Status Kategori Aktif --}}
                    <div class="flex items-center gap-2 self-start sm:self-auto">
                        <span id="txt-step-2-badge" class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Langkah 2:</span>
                        <span id="active-category-badge" class="px-2.5 py-1 rounded-lg text-xs font-black bg-[#003B73] text-white">
                            Layanan & Dukungan
                        </span>
                    </div>
                </div>

                {{-- Judul & Deskripsi Kategori Aktif --}}
                <div class="pt-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                        <h3 id="active-category-title" class="text-base md:text-lg font-black text-slate-800 tracking-tight leading-snug">
                            Layanan & Dukungan
                        </h3>
                        <p id="active-category-desc" class="text-xs text-slate-500 mt-0.5">
                            Mohon berikan penilaian Kepentingan dan Kepuasan pada indikator di bawah ini:
                        </p>
                    </div>

                    {{-- Counter Indikator Kategori Aktif --}}
                    <div class="shrink-0 flex items-center gap-2">
                        <span id="txt-progress-label" class="text-xs font-bold text-slate-500">Progress:</span>
                        <span id="active-category-counter" class="text-xs font-black text-[#003B73] bg-slate-100 px-2.5 py-1 rounded-lg">
                            0 / 5 Terisi
                        </span>
                    </div>
                </div>

                {{-- Progress Bar Kategori Aktif --}}
                <div class="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-3 border border-slate-200/50">
                    <div id="active-category-progress-bar"
                         class="h-full bg-gradient-to-r from-[#003B73] via-blue-600 to-sky-400 rounded-full transition-all duration-300"
                         style="width: 0%;"></div>
                </div>
            </div>

            {{-- Formulir Survei (Dikirim via Vanilla JS) --}}
            <form id="form-survei" novalidate class="space-y-6">

                {{-- Grup Kontainer Indikator per Kategori (Hanya 1 grup yang aktif/tampil) --}}
                @foreach ($categories as $category)
                    <div id="category-group-{{ $category['code'] }}" class="category-indicators-group hidden space-y-4">
                        @php $currentNumber = 1; @endphp
                        @foreach ($category['indicators'] as $indicator)
                            <x-survey-card
                                :number="$currentNumber++"
                                :indicator="$indicator"
                                :category="$category"
                            />
                        @endforeach
                    </div>
                @endforeach

                {{-- =====================================================================
                     SARAN / INPUTAN UMUM (OPSIONAL)
                     Textarea untuk saran, apresiasi, atau masukan umum kepada PT Len Railway Systems
                     ===================================================================== --}}
                <div class="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-3">
                    <div class="flex items-center justify-between">
                        <div>
                            <h4 id="saran-umum-title" class="text-sm md:text-base font-extrabold text-slate-800">
                                Saran / Inputan Umum
                            </h4>
                            <p id="saran-umum-subtitle" class="text-xs text-slate-500 mt-0.5">
                                Sampaikan apresiasi, saran perbaikan, atau catatan strategis Anda kepada PT Len Railway Systems (opsional).
                            </p>
                        </div>
                        <span id="saran-umum-pill" class="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-lg">
                            Opsional
                        </span>
                    </div>

                    <textarea
                        id="saran-umum"
                        name="saran_umum"
                        rows="4"
                        class="w-full min-h-[110px] rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs md:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:border-[#003B73] focus:ring-2 focus:ring-blue-100 shadow-2xs outline-none transition-all resize-y leading-relaxed"
                        placeholder="Tuliskan saran umum atau evaluasi bebas Anda kepada PT Len Railway Systems di sini..."></textarea>
                </div>

                {{-- =====================================================================
                     UPLOAD FILE (DUMMY) LAMPIRAN PENDUKUNG
                     Hanya mengambil dan menyimpan nama file ke localStorage
                     ===================================================================== --}}
                <div class="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] space-y-3">
                    <div class="flex items-center justify-between">
                        <div>
                            <h4 id="upload-title" class="text-sm md:text-base font-extrabold text-slate-800">
                                Upload File / Dokumen Pendukung (Dummy)
                            </h4>
                            <p id="upload-subtitle" class="text-xs text-slate-500 mt-0.5">
                                Lampirkan dokumen, berita acara, atau foto pendukung evaluasi (opsional).
                            </p>
                        </div>
                        <span id="upload-pill" class="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-lg">
                            Opsional
                        </span>
                    </div>

                    {{-- Hidden Native File Input --}}
                    <input type="file"
                           id="survey-attachment-input"
                           class="hidden"
                           accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                           onchange="handleSurveyFileChange(event)">

                    {{-- Dropzone / Upload Trigger Button --}}
                    <div id="survey-upload-dropzone"
                         onclick="document.getElementById('survey-attachment-input').click()"
                         class="border-2 border-dashed border-slate-200 hover:border-[#003B73] hover:bg-blue-50/40 rounded-xl p-6 text-center cursor-pointer transition-all duration-200 group">
                        <div class="w-10 h-10 mx-auto rounded-xl bg-blue-50 group-hover:bg-[#003B73] text-[#003B73] group-hover:text-white flex items-center justify-center mb-2 transition-all">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
                            </svg>
                        </div>
                        <div id="upload-dropzone-text" class="text-xs md:text-sm font-bold text-slate-700 group-hover:text-[#003B73] transition-colors">
                            Klik di sini untuk memilih file lampiran
                        </div>
                        <p id="upload-dropzone-hint" class="text-[11px] text-slate-400 mt-1">
                            Mendukung PDF, PNG, JPG, DOCX (Maks. 10 MB · Nama file akan dicatat)
                        </p>
                    </div>

                    {{-- Preview File Terpilih (Default Hidden) --}}
                    <div id="survey-file-preview" class="hidden items-center justify-between p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 transition-all">
                        <div class="flex items-center gap-3 min-w-0">
                            <div class="w-8 h-8 rounded-lg bg-[#003B73] text-white flex items-center justify-center shrink-0">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                </svg>
                            </div>
                            <div class="min-w-0">
                                <div id="attached-filename" class="text-xs md:text-sm font-bold text-slate-800 truncate">
                                    dokumen.pdf
                                </div>
                                <div id="attached-filesize" class="text-[11px] text-slate-500">
                                    Siap dilampirkan
                                </div>
                            </div>
                        </div>
                        <button type="button"
                                id="btn-remove-file"
                                onclick="removeSurveyFile(event)"
                                class="px-2.5 py-1.5 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors shrink-0">
                            Hapus File
                        </button>
                    </div>
                </div>

                {{-- =====================================================================
                     TOMBOL SUBMIT SURVEI
                     ===================================================================== --}}
                <div class="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.05)] space-y-4">
                    <div id="survey-rate-limit-alert"
                         role="alert"
                         class="hidden rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 flex items-start gap-2.5">
                        <svg class="w-4 h-4 text-rose-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86l-7.5 13A1 1 0 003.65 18h16.7a1 1 0 00.86-1.5l-7.5-13a1 1 0 00-1.72 0z"/>
                        </svg>
                        <div class="min-w-0 space-y-0.5">
                            <div id="survey-rate-limit-title" class="font-extrabold">Batas Pengiriman Sementara Tercapai</div>
                            <p id="survey-rate-limit-msg" class="leading-relaxed"></p>
                        </div>
                    </div>
                    <button type="submit"
                            id="btn-submit-survey"
                            class="w-full py-4 px-6 rounded-xl bg-[#003B73] hover:bg-[#002D59] text-white font-black text-sm md:text-base shadow-md shadow-[#003B73]/25 hover:shadow-lg hover:shadow-[#003B73]/35 flex items-center justify-center gap-2.5 transition-all duration-200 active:scale-[0.99] focus:outline-none">
                        <span id="txt-btn-submit-survey">Kirim Survei</span>
                        <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                        </svg>
                    </button>
                </div>
            </form>

        </div>

        {{-- =========================================================================
             LANGKAH 3: TAMPILAN SUKSES & KONFIRMASI ("TERIMA KASIH")
             Modular Blade Component: Mendengarkan event 'lrs:survey-submitted'
             ========================================================================= --}}
        <x-clients.survey.confirmation />

    </div>
</div>

