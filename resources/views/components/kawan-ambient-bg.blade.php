<div class="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    {{-- Lapisan 1: Pola Titik Halus yang Memudar Natural --}}
    <div class="kawan-dot-grid absolute inset-0 opacity-70"></div>

    {{-- Lapisan 2: Soft Ambient Orbs Warna Korporat LRS (Radial Gradient Murni, Tanpa filter: blur) --}}
    <div class="kawan-orb-1 absolute -top-28 -right-24 h-[420px] w-[420px] md:h-[620px] md:w-[620px] rounded-full"
         style="background: radial-gradient(circle, rgba(46, 49, 146, 0.10) 0%, rgba(14, 165, 233, 0.05) 42%, transparent 70%);">
    </div>

    <div class="kawan-orb-2 absolute top-1/3 -right-16 md:right-[10%] h-[340px] w-[340px] md:h-[520px] md:w-[520px] rounded-full"
         style="background: radial-gradient(circle, rgba(14, 165, 233, 0.09) 0%, rgba(16, 185, 129, 0.04) 45%, transparent 72%);">
    </div>

    <div class="kawan-orb-3 absolute -bottom-24 left-1/4 md:left-[48%] h-[320px] w-[320px] md:h-[460px] md:w-[460px] rounded-full"
         style="background: radial-gradient(circle, rgba(217, 65, 38, 0.055) 0%, rgba(46, 49, 146, 0.03) 45%, transparent 70%);">
    </div>

    {{-- Lapisan 3A: Sistem Persinyalan & Telemetri LRS (Desktop & Tablet) --}}
    <svg viewBox="0 0 1440 900" fill="none" xmlns="http://www.w3.org/2000/svg"
         preserveAspectRatio="xMaxYMid slice"
         class="hidden md:block absolute inset-0 h-full w-full">
        <defs>
            <linearGradient id="lrsTrackNavy" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2E3192" stop-opacity="0" />
                <stop offset="30%" stop-color="#2E3192" stop-opacity="0.16" />
                <stop offset="78%" stop-color="#0EA5E9" stop-opacity="0.20" />
                <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0" />
            </linearGradient>

            <linearGradient id="lrsTrackBranch" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2E3192" stop-opacity="0" />
                <stop offset="45%" stop-color="#0284C7" stop-opacity="0.16" />
                <stop offset="100%" stop-color="#10B981" stop-opacity="0" />
            </linearGradient>

            <linearGradient id="lrsRedRibbon" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#D94126" stop-opacity="0" />
                <stop offset="48%" stop-color="#D94126" stop-opacity="0.16" />
                <stop offset="100%" stop-color="#2E3192" stop-opacity="0" />
            </linearGradient>

            <linearGradient id="lrsMovingBlockBlue" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.2" />
                <stop offset="55%" stop-color="#2E3192" stop-opacity="0.82" />
                <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.85" />
            </linearGradient>

            <linearGradient id="lrsMovingBlockCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.2" />
                <stop offset="60%" stop-color="#0284C7" stop-opacity="0.75" />
                <stop offset="100%" stop-color="#10B981" stop-opacity="0.75" />
            </linearGradient>

            <linearGradient id="lrsPulseCrimson" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#F97316" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#D94126" stop-opacity="0.65" />
                <stop offset="100%" stop-color="#2E3192" stop-opacity="0.1" />
            </linearGradient>
        </defs>

        {{-- Aksen Tick Halus Track Circuit / Bantalan Digital --}}
        <path d="M 435 738 C 635 678, 755 498, 935 398 C 1115 298, 1275 238, 1520 193"
              stroke="#2E3192" stroke-opacity="0.11" stroke-width="9" stroke-dasharray="1.5 16" />

        {{-- Jalur Ganda Utama (Double-Track Railway Corridor) --}}
        <path d="M 420 720 C 620 660, 740 480, 920 380 C 1100 280, 1260 220, 1520 175"
              stroke="url(#lrsTrackNavy)" stroke-width="1.8" />
        <path d="M 450 756 C 650 696, 770 516, 950 416 C 1130 316, 1290 256, 1520 212"
              stroke="url(#lrsTrackNavy)" stroke-width="1.6" />

        {{-- Jalur Percabangan Wesel (Interlocking Turnout) dari Node (950, 416) --}}
        <path d="M 950 416 C 1070 430, 1150 510, 1260 545 C 1350 573, 1440 575, 1520 565"
              stroke="url(#lrsTrackBranch)" stroke-width="1.6" />

        {{-- Jalur Koridor Sekunder --}}
        <path d="M 620 820 C 790 720, 910 565, 1110 470 C 1255 400, 1380 355, 1520 325"
              stroke="url(#lrsTrackNavy)" stroke-width="1.4" opacity="0.85" />

        {{-- Pita Lengkung Merah Khas Identitas Logo LRS --}}
        <path d="M 540 240 C 760 295, 920 390, 1110 470 C 1270 538, 1390 500, 1520 435"
              stroke="url(#lrsRedRibbon)" stroke-width="1.8" />

        {{-- Aliran Moving Block / Paket Sinyal Kereta (Bergerak Mulus) --}}
        <path pathLength="1000"
              d="M 420 720 C 620 660, 740 480, 920 380 C 1100 280, 1260 220, 1520 175"
              stroke="url(#lrsMovingBlockBlue)" stroke-width="3" stroke-linecap="round"
              class="kawan-train-block-1" />

        <path pathLength="1000"
              d="M 450 756 C 650 696, 770 516, 950 416 C 1070 430, 1150 510, 1260 545 C 1350 573, 1440 575, 1520 565"
              stroke="url(#lrsMovingBlockCyan)" stroke-width="2.6" stroke-linecap="round"
              class="kawan-train-block-2" style="animation-delay: -4.5s;" />

        <path pathLength="1000"
              d="M 620 820 C 790 720, 910 565, 1110 470 C 1255 400, 1380 355, 1520 325"
              stroke="url(#lrsMovingBlockBlue)" stroke-width="2.2" stroke-linecap="round"
              class="kawan-train-block-3" style="animation-delay: -8s;" />

        <path pathLength="1000"
              d="M 540 240 C 760 295, 920 390, 1110 470 C 1270 538, 1390 500, 1520 435"
              stroke="url(#lrsPulseCrimson)" stroke-width="2.2" stroke-linecap="round"
              class="kawan-ribbon-pulse" style="animation-delay: -3s;" />

        {{-- Gelombang Transmisi CBTC / Wayside Telemetry --}}
        <g stroke="#0EA5E9" stroke-width="1.5" stroke-linecap="round" fill="none">
            <path d="M 903 363 A 24 24 0 0 1 937 363" class="kawan-rf-1" />
            <path d="M 893 353 A 38 38 0 0 1 947 353" class="kawan-rf-2" />
            <path d="M 883 343 A 52 52 0 0 1 957 343" class="kawan-rf-3" />

            <path d="M 1260 521 A 24 24 0 0 1 1284 545" class="kawan-rf-1" style="animation-delay: 1.2s;" />
            <path d="M 1260 507 A 38 38 0 0 1 1298 545" class="kawan-rf-2" style="animation-delay: 1.65s;" />
            <path d="M 1260 493 A 52 52 0 0 1 1312 545" class="kawan-rf-3" style="animation-delay: 2.1s;" />
        </g>

        {{-- Indikator Aspek Sinyal Minimalis Tanpa Kotak (3 Titik OCC) --}}
        <g transform="translate(958, 326)">
            <rect x="0" y="0" width="32" height="11" rx="5.5" fill="#2E3192" fill-opacity="0.07" />
            <circle cx="7" cy="5.5" r="2.2" fill="#D94126" opacity="0.28" />
            <circle cx="16" cy="5.5" r="2.2" fill="#F59E0B" opacity="0.32" />
            <circle cx="25" cy="5.5" r="2.4" fill="#10B981" class="kawan-aspect-green" />
        </g>

        <g transform="translate(1134, 424)">
            <rect x="0" y="0" width="32" height="11" rx="5.5" fill="#2E3192" fill-opacity="0.07" />
            <circle cx="7" cy="5.5" r="2.2" fill="#D94126" opacity="0.25" />
            <circle cx="16" cy="5.5" r="2.2" fill="#F59E0B" opacity="0.32" />
            <circle cx="25" cy="5.5" r="2.4" fill="#0EA5E9" class="kawan-aspect-green" style="animation-delay: 1.4s;" />
        </g>

        {{-- Node Persimpangan Interlocking --}}
        <g>
            <circle cx="920" cy="380" r="8.5" fill="#2E3192" class="kawan-node-ring" />
            <circle cx="920" cy="380" r="4.5" fill="#FFFFFF" stroke="#2E3192" stroke-width="2.2" />

            <circle cx="950" cy="416" r="7.5" fill="#0EA5E9" class="kawan-node-ring" style="animation-delay: 0.9s;" />
            <circle cx="950" cy="416" r="4" fill="#FFFFFF" stroke="#0284C7" stroke-width="2" />

            <circle cx="1110" cy="470" r="8" fill="#D94126" class="kawan-node-ring" style="animation-delay: 1.8s;" />
            <circle cx="1110" cy="470" r="4" fill="#FFFFFF" stroke="#D94126" stroke-width="2" />

            <circle cx="1260" cy="545" r="8" fill="#10B981" class="kawan-node-ring" style="animation-delay: 2.6s;" />
            <circle cx="1260" cy="545" r="4" fill="#FFFFFF" stroke="#0284C7" stroke-width="2" />
        </g>
    </svg>

    {{-- Lapisan 3B: Sistem Persinyalan & Telemetri LRS Khusus Smartphone (Mengisi Area Atas & Bawah) --}}
    <svg viewBox="0 0 430 900" fill="none" xmlns="http://www.w3.org/2000/svg"
         preserveAspectRatio="xMidYMid slice"
         class="block md:hidden absolute inset-0 h-full w-full opacity-95">
        <defs>
            <linearGradient id="lrsMobTrack" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2E3192" stop-opacity="0.05" />
                <stop offset="50%" stop-color="#0EA5E9" stop-opacity="0.20" />
                <stop offset="100%" stop-color="#2E3192" stop-opacity="0.05" />
            </linearGradient>
            <linearGradient id="lrsMobRed" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#D94126" stop-opacity="0.04" />
                <stop offset="50%" stop-color="#D94126" stop-opacity="0.18" />
                <stop offset="100%" stop-color="#2E3192" stop-opacity="0.04" />
            </linearGradient>
        </defs>

        {{-- Area Atas (Mengisi Ruang Kosong di Atas KAWAN LRS) --}}
        <g transform="translate(0, 58)">
            <path d="M -20 195 C 85 180, 160 125, 255 98 C 320 80, 385 70, 455 58"
                  stroke="#2E3192" stroke-opacity="0.10" stroke-width="7" stroke-dasharray="1.5 14" />

            <path d="M -20 185 C 85 170, 160 115, 255 88 C 320 70, 385 60, 455 48"
                  stroke="url(#lrsMobTrack)" stroke-width="1.6" />
            <path d="M -20 205 C 85 190, 160 135, 255 108 C 320 90, 385 80, 455 68"
                  stroke="url(#lrsMobTrack)" stroke-width="1.4" />
            <path d="M 60 55 C 150 92, 225 112, 315 130 C 375 142, 415 138, 455 122"
                  stroke="url(#lrsMobRed)" stroke-width="1.5" />

            <path pathLength="1000"
                  d="M -20 185 C 85 170, 160 115, 255 88 C 320 70, 385 60, 455 48"
                  stroke="#2E3192" stroke-opacity="0.65" stroke-width="2.4" stroke-linecap="round"
                  class="kawan-train-block-1" />
            <path pathLength="1000"
                  d="M 60 55 C 150 92, 225 112, 315 130 C 375 142, 415 138, 455 122"
                  stroke="#D94126" stroke-opacity="0.52" stroke-width="2" stroke-linecap="round"
                  class="kawan-ribbon-pulse" style="animation-delay: -4s;" />

            {{-- Gelombang CBTC Halus di Node Atas --}}
            <g stroke="#0EA5E9" stroke-width="1.3" stroke-linecap="round" fill="none">
                <path d="M 242 75 A 18 18 0 0 1 268 75" class="kawan-rf-1" />
                <path d="M 234 67 A 29 29 0 0 1 276 67" class="kawan-rf-2" />
                <path d="M 226 59 A 40 40 0 0 1 284 59" class="kawan-rf-3" />
            </g>

            <circle cx="255" cy="88" r="7" fill="#2E3192" class="kawan-node-ring" />
            <circle cx="255" cy="88" r="3.8" fill="#FFFFFF" stroke="#2E3192" stroke-width="2" />

            <g transform="translate(282, 102)">
                <rect x="0" y="0" width="28" height="10" rx="5" fill="#2E3192" fill-opacity="0.07" />
                <circle cx="6" cy="5" r="2" fill="#D94126" opacity="0.28" />
                <circle cx="14" cy="5" r="2" fill="#F59E0B" opacity="0.32" />
                <circle cx="22" cy="5" r="2.2" fill="#10B981" class="kawan-aspect-green" />
            </g>
        </g>

        {{-- Area Bawah (Mengisi Ruang di Bawah Tombol CTA Sebelum Wave Footer) --}}
        <path d="M -20 742 C 80 712, 165 702, 260 722 C 335 738, 395 722, 455 692"
              stroke="url(#lrsMobTrack)" stroke-width="1.6" />
        <path d="M -20 762 C 80 732, 165 722, 260 722 C 325 755, 385 774, 455 768"
              stroke="url(#lrsMobTrack)" stroke-width="1.4" />

        <path pathLength="1000"
              d="M -20 742 C 80 712, 165 702, 260 722 C 335 738, 395 722, 455 692"
              stroke="#0284C7" stroke-opacity="0.6" stroke-width="2.2" stroke-linecap="round"
              class="kawan-train-block-2" style="animation-delay: -2.5s;" />
        <path pathLength="1000"
              d="M -20 762 C 80 732, 165 722, 260 722 C 325 755, 385 774, 455 768"
              stroke="#10B981" stroke-opacity="0.52" stroke-width="2" stroke-linecap="round"
              class="kawan-train-block-3" style="animation-delay: -7s;" />

        <circle cx="260" cy="722" r="7" fill="#0EA5E9" class="kawan-node-ring" style="animation-delay: 1.1s;" />
        <circle cx="260" cy="722" r="3.8" fill="#FFFFFF" stroke="#0284C7" stroke-width="2" />
    </svg>
</div>
