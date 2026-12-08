<div class="pointer-events-none select-none absolute -inset-x-4 -top-11 -bottom-8 md:-inset-x-6 md:-top-8 md:-bottom-10 z-0 overflow-visible" aria-hidden="true">
    {{-- SVG Desktop & Tablet (768px+) --}}
    <svg viewBox="0 0 560 440" fill="none" xmlns="http://www.w3.org/2000/svg"
         preserveAspectRatio="xMidYMid meet"
         class="hidden md:block h-full w-full overflow-visible">
        <defs>
            <linearGradient id="pcbCopperBase" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2E3192" stop-opacity="0.06" />
                <stop offset="50%" stop-color="#0284C7" stop-opacity="0.20" />
                <stop offset="100%" stop-color="#2E3192" stop-opacity="0.05" />
            </linearGradient>

            <linearGradient id="pcbCopperOut" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2E3192" stop-opacity="0.20" />
                <stop offset="65%" stop-color="#0EA5E9" stop-opacity="0.16" />
                <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0" />
            </linearGradient>

            <linearGradient id="pcbPulseCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#0284C7" stop-opacity="0.78" />
                <stop offset="100%" stop-color="#2E3192" stop-opacity="0.15" />
            </linearGradient>

            <linearGradient id="pcbPulseWarm" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#F97316" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#D94126" stop-opacity="0.60" />
                <stop offset="100%" stop-color="#2E3192" stop-opacity="0.1" />
            </linearGradient>
        </defs>

        {{-- =========================================================
             1. SILUET MICROCHIP / IC MINIMALIS (Kanan Judul KAWAN LRS)
             ========================================================= --}}
        <g opacity="0.92">
            {{-- Jalur Tembaga 45° ke Kiri Atas (membingkai atas judul KAWAN LRS) --}}
            <path d="M 382 46 H 320 L 292 18 H 130"
                  stroke="url(#pcbCopperBase)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />

            {{-- Jalur Tembaga 45° ke Kanan (menjembatani ke koridor persinyalan sisi kanan pada Desktop) --}}
            <path d="M 438 46 H 510 L 548 84 H 660"
                  stroke="url(#pcbCopperOut)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M 438 66 H 498 L 536 104 H 630"
                  stroke="url(#pcbCopperOut)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />

            {{-- Jalur Tembaga 45° membingkai sisi kanan tombol CTA --}}
            <path d="M 410 84 V 132 L 478 200 H 532 L 560 228 V 352 L 522 390 H 442"
                  stroke="url(#pcbCopperBase)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />

            {{-- Pin Microchip (Kiri, Kanan, Atas, Bawah) --}}
            <g stroke="#2E3192" stroke-opacity="0.26" stroke-width="1.4" stroke-linecap="round">
                <line x1="382" y1="46" x2="390" y2="46" />
                <line x1="382" y1="56" x2="390" y2="56" />
                <line x1="382" y1="66" x2="390" y2="66" />

                <line x1="430" y1="46" x2="438" y2="46" />
                <line x1="430" y1="56" x2="438" y2="56" />
                <line x1="430" y1="66" x2="438" y2="66" />

                <line x1="400" y1="28" x2="400" y2="36" />
                <line x1="410" y1="28" x2="410" y2="36" />
                <line x1="420" y1="28" x2="420" y2="36" />

                <line x1="400" y1="76" x2="400" y2="84" />
                <line x1="410" y1="76" x2="410" y2="84" />
                <line x1="420" y1="76" x2="420" y2="84" />
            </g>

            {{-- Badan IC Transparan & Inti Berdenyut --}}
            <rect x="390" y="36" width="40" height="40" rx="7"
                  fill="#FFFFFF" fill-opacity="0.65" stroke="#2E3192" stroke-opacity="0.24" stroke-width="1.4" />
            <rect x="399" y="45" width="22" height="22" rx="4"
                  fill="#0EA5E9" fill-opacity="0.09" stroke="#0EA5E9" stroke-opacity="0.32" stroke-width="1.1" />
            <circle cx="410" cy="56" r="3.2" fill="#0284C7" class="kawan-ic-core" />
        </g>

        {{-- =========================================================
             2. JALUR TEMBAGA 45° AREA TENGAH & BAWAH
             ========================================================= --}}
        <g opacity="0.88">
            {{-- Cabang halus tepi kiri atas-tengah --}}
            <path d="M -35 148 H 14 L 40 174 V 230"
                  stroke="url(#pcbCopperBase)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" />

            {{-- Jalur Tengah mengalir di sela antara Tombol Survei (Biru) & Tombol Keluhan (Merah) --}}
            <path d="M -40 266 H 16 L 46 296 H 502 L 532 266 H 620"
                  stroke="url(#pcbCopperBase)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />

            {{-- Jalur Bingkai Bawah (tepat di bawah Tombol Keluhan) --}}
            <path d="M 48 416 H 196 L 224 388 H 374 L 402 416 H 512"
                  stroke="url(#pcbCopperBase)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" />
        </g>

        {{-- =========================================================
             3. PULSA ARUS ELEKTRIK TIPIS (Pure CSS stroke-dashoffset)
             ========================================================= --}}
        <path pathLength="1000"
              d="M 130 18 H 292 L 320 46 H 510 L 548 84 H 660"
              stroke="url(#pcbPulseCyan)" stroke-width="1.75" stroke-linecap="round"
              class="kawan-pcb-pulse-1" />

        <path pathLength="1000"
              d="M -40 266 H 16 L 46 296 H 502 L 532 266 H 620"
              stroke="url(#pcbPulseCyan)" stroke-width="1.65" stroke-linecap="round"
              class="kawan-pcb-pulse-2" style="animation-delay: -3.5s;" />

        <path pathLength="1000"
              d="M 410 84 V 132 L 478 200 H 532 L 560 228 V 352 L 522 390 H 442"
              stroke="#2E3192" stroke-opacity="0.50" stroke-width="1.6" stroke-linecap="round"
              class="kawan-pcb-pulse-3" style="animation-delay: -6s;" />

        <path pathLength="1000"
              d="M 48 416 H 196 L 224 388 H 374 L 402 416 H 512"
              stroke="url(#pcbPulseWarm)" stroke-width="1.6" stroke-linecap="round"
              class="kawan-pcb-pulse-2" style="animation-delay: -7.5s;" />

        {{-- =========================================================
             4. VIA PADS / TITIK SOLDER PCB (Di Luar Area Teks)
             ========================================================= --}}
        <g fill="#FFFFFF" stroke-width="1.55">
            <circle cx="130" cy="18" r="3" stroke="#0284C7" stroke-opacity="0.45" />
            <circle cx="40" cy="230" r="2.8" stroke="#2E3192" stroke-opacity="0.40" />
            <circle cx="442" cy="390" r="3" stroke="#2E3192" stroke-opacity="0.42" />
            <circle cx="48" cy="416" r="3" stroke="#D94126" stroke-opacity="0.42" />
            <circle cx="512" cy="416" r="3" stroke="#0284C7" stroke-opacity="0.45" />
        </g>
    </svg>

    {{-- SVG Khusus Smartphone (< 768px): Dikalibrasi agar IC di atas-kanan KAWAN LRS & jalur selaras dengan CTA --}}
    <svg viewBox="0 0 390 480" fill="none" xmlns="http://www.w3.org/2000/svg"
         preserveAspectRatio="xMidYMin meet"
         class="block md:hidden h-full w-full overflow-visible">
        <defs>
            <linearGradient id="pcbMobCopperBase" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2E3192" stop-opacity="0.06" />
                <stop offset="50%" stop-color="#0284C7" stop-opacity="0.20" />
                <stop offset="100%" stop-color="#2E3192" stop-opacity="0.05" />
            </linearGradient>

            <linearGradient id="pcbMobCopperOut" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2E3192" stop-opacity="0.20" />
                <stop offset="65%" stop-color="#0EA5E9" stop-opacity="0.16" />
                <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0" />
            </linearGradient>

            <linearGradient id="pcbMobPulseCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#0284C7" stop-opacity="0.78" />
                <stop offset="100%" stop-color="#2E3192" stop-opacity="0.15" />
            </linearGradient>

            <linearGradient id="pcbMobPulseWarm" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#F97316" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#D94126" stop-opacity="0.60" />
                <stop offset="100%" stop-color="#2E3192" stop-opacity="0.1" />
            </linearGradient>
        </defs>

        {{-- 1. Microchip / IC di Ruang Kosong Atas-Kanan Judul KAWAN LRS --}}
        <g opacity="0.92">
            <path d="M 284 36 H 236 L 214 14 H 88"
                  stroke="url(#pcbMobCopperBase)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />

            <path d="M 340 36 H 366 L 388 58 H 430"
                  stroke="url(#pcbMobCopperOut)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M 340 56 H 358 L 380 78 H 420"
                  stroke="url(#pcbMobCopperOut)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />

            <path d="M 312 74 V 140 L 368 196 V 396 L 340 424 H 296"
                  stroke="url(#pcbMobCopperBase)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />

            <g stroke="#2E3192" stroke-opacity="0.26" stroke-width="1.35" stroke-linecap="round">
                <line x1="284" y1="36" x2="292" y2="36" />
                <line x1="284" y1="46" x2="292" y2="46" />
                <line x1="284" y1="56" x2="292" y2="56" />

                <line x1="332" y1="36" x2="340" y2="36" />
                <line x1="332" y1="46" x2="340" y2="46" />
                <line x1="332" y1="56" x2="340" y2="56" />

                <line x1="302" y1="18" x2="302" y2="26" />
                <line x1="312" y1="18" x2="312" y2="26" />
                <line x1="322" y1="18" x2="322" y2="26" />

                <line x1="302" y1="66" x2="302" y2="74" />
                <line x1="312" y1="66" x2="312" y2="74" />
                <line x1="322" y1="66" x2="322" y2="74" />
            </g>

            <rect x="292" y="26" width="40" height="40" rx="7"
                  fill="#FFFFFF" fill-opacity="0.65" stroke="#2E3192" stroke-opacity="0.24" stroke-width="1.35" />
            <rect x="301" y="35" width="22" height="22" rx="4"
                  fill="#0EA5E9" fill-opacity="0.09" stroke="#0EA5E9" stroke-opacity="0.32" stroke-width="1.1" />
            <circle cx="312" cy="46" r="3.2" fill="#0284C7" class="kawan-ic-core" />
        </g>

        {{-- 2. Jalur Tembaga 45° Tepi Kiri, Sela Antar Tombol, & Bawah Tombol Merah --}}
        <g opacity="0.88">
            <path d="M -20 164 H 12 L 32 184 V 236"
                  stroke="url(#pcbMobCopperBase)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" />

            <path d="M -20 318 H 24 L 40 334 H 348 L 364 318 H 410"
                  stroke="url(#pcbMobCopperBase)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />

            <path d="M 36 456 H 138 L 160 434 H 254 L 276 456 H 354"
                  stroke="url(#pcbMobCopperBase)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
        </g>

        {{-- 3. Pulsa Arus Elektrik Tipis --}}
        <path pathLength="1000"
              d="M 88 14 H 214 L 236 36 H 366 L 388 58 H 430"
              stroke="url(#pcbMobPulseCyan)" stroke-width="1.65" stroke-linecap="round"
              class="kawan-pcb-pulse-1" />

        <path pathLength="1000"
              d="M -20 318 H 24 L 40 334 H 348 L 364 318 H 410"
              stroke="url(#pcbMobPulseCyan)" stroke-width="1.55" stroke-linecap="round"
              class="kawan-pcb-pulse-2" style="animation-delay: -3.5s;" />

        <path pathLength="1000"
              d="M 312 74 V 140 L 368 196 V 396 L 340 424 H 296"
              stroke="#2E3192" stroke-opacity="0.50" stroke-width="1.5" stroke-linecap="round"
              class="kawan-pcb-pulse-3" style="animation-delay: -6s;" />

        <path pathLength="1000"
              d="M 36 456 H 138 L 160 434 H 254 L 276 456 H 354"
              stroke="url(#pcbMobPulseWarm)" stroke-width="1.55" stroke-linecap="round"
              class="kawan-pcb-pulse-2" style="animation-delay: -7.5s;" />

        {{-- 4. Via Pads --}}
        <g fill="#FFFFFF" stroke-width="1.5">
            <circle cx="88" cy="14" r="2.8" stroke="#0284C7" stroke-opacity="0.45" />
            <circle cx="32" cy="236" r="2.6" stroke="#2E3192" stroke-opacity="0.40" />
            <circle cx="296" cy="424" r="2.8" stroke="#2E3192" stroke-opacity="0.42" />
            <circle cx="36" cy="456" r="2.8" stroke="#D94126" stroke-opacity="0.42" />
            <circle cx="354" cy="456" r="2.8" stroke="#0284C7" stroke-opacity="0.45" />
        </g>
    </svg>
</div>
