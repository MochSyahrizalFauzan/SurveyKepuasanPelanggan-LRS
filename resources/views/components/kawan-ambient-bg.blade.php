<div class="kawan-circuit-canvas pointer-events-none select-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    {{-- Lapisan 1: Blueprint Grid Halus --}}
    <div class="kawan-circuit-grid absolute inset-0"></div>

    {{-- Lapisan 2: Pendaran Ambient Halus di Kanan (Radial Gradient Murni, Tanpa filter: blur) --}}
    <div class="hidden md:block absolute -top-24 -right-24 h-[620px] w-[620px] rounded-full"
         style="background: radial-gradient(circle, rgba(14, 165, 233, 0.09) 0%, rgba(46, 49, 146, 0.04) 48%, transparent 72%);">
    </div>
    <div class="hidden md:block absolute -bottom-32 right-[12%] h-[480px] w-[480px] rounded-full"
         style="background: radial-gradient(circle, rgba(14, 165, 233, 0.08) 0%, rgba(217, 65, 38, 0.035) 50%, transparent 72%);">
    </div>

    {{-- =====================================================================
         DESKTOP & TABLET — FULL JALUR SIRKUIT PRESISI 45°
         ===================================================================== --}}
    <svg viewBox="0 0 1440 900" fill="none" xmlns="http://www.w3.org/2000/svg"
         preserveAspectRatio="xMaxYMid slice"
         class="hidden md:block absolute inset-0 h-full w-full">
        <defs>
            {{-- Gradasi jalur perak-platinum yang memudar mulus ke kiri --}}
            <linearGradient id="pcbFadeLeft" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stop-color="#94A3B8" stop-opacity="0.48" />
                <stop offset="65%" stop-color="#CBD5E1" stop-opacity="0.32" />
                <stop offset="100%" stop-color="#CBD5E1" stop-opacity="0" />
            </linearGradient>

            {{-- Gradasi jalur utama navy-cyan --}}
            <linearGradient id="pcbMainTrack" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2E3192" stop-opacity="0.52" />
                <stop offset="50%" stop-color="#0284C7" stop-opacity="0.62" />
                <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0.48" />
            </linearGradient>

            {{-- Gradasi jalur aksen merah korporat LRS --}}
            <linearGradient id="pcbCrimsonTrack" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#D94126" stop-opacity="0.24" />
                <stop offset="45%" stop-color="#D94126" stop-opacity="0.72" />
                <stop offset="85%" stop-color="#D94126" stop-opacity="0.62" />
                <stop offset="100%" stop-color="#D94126" stop-opacity="0.18" />
            </linearGradient>

            {{-- Gradasi arus elektrik cyan-putih --}}
            <linearGradient id="pcbCyanSurge" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.1" />
                <stop offset="48%" stop-color="#38BDF8" stop-opacity="0.98" />
                <stop offset="62%" stop-color="#FFFFFF" stop-opacity="1" />
                <stop offset="100%" stop-color="#0284C7" stop-opacity="0.2" />
            </linearGradient>

            {{-- Gradasi arus aksen merah menyala --}}
            <linearGradient id="pcbCrimsonSurge" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#D94126" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#EF4444" stop-opacity="0.95" />
                <stop offset="70%" stop-color="#FCA5A5" stop-opacity="0.95" />
                <stop offset="100%" stop-color="#D94126" stop-opacity="0.1" />
            </linearGradient>
        </defs>

        {{-- 1. CABANG KIRI-BAWAH MEMUDAR HALUS (Di Bawah Area Tombol Merah, Memudar ke Putih) --}}
        <g stroke="url(#pcbFadeLeft)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 480 692 H 686 L 732 646" />
            <path d="M 480 706 H 694 L 748 652" />
            <path d="M 480 720 H 702 L 764 658" />
            <path d="M 600 910 L 840 670 H 945 L 980 635" />
            <path d="M 632 910 L 852 690 H 955 L 1012 633" />
        </g>

        {{-- 2. CABANG ATAS-TENGAH (Jalur Paralel 45° dari Tepi Atas Menuju Tengah-Kanan) --}}
        <g stroke="#94A3B8" stroke-opacity="0.34" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 848 148 L 916 216 H 988 L 1072 300 V 412" />
            <path d="M 1012 -10 V 148 L 1088 224 V 396" />
            <path d="M 1028 -10 V 140 L 1104 216 V 384" />
            <path d="M 1044 -10 V 132 L 1118 206 V 262" />
            <path d="M 1218 -10 V 118 L 1180 156" />
        </g>

        {{-- 3. JARINGAN BUS KANAN & KANAN-BAWAH (Multi-Lane 45° Terjangkar ke Tepi Kanan & Bawah) --}}
        <g stroke="#94A3B8" stroke-opacity="0.36" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
            {{-- Cabang Kanan Atas --}}
            <path d="M 1340 -10 L 1236 94 V 284" />
            <path d="M 1372 -10 L 1264 98 V 284" />
            <path d="M 1450 144 L 1308 286 H 1226 L 1200 312" />
            <path d="M 1450 176 L 1316 310 H 1234 L 1208 336" />
            <path d="M 1450 208 L 1324 334 H 1258 L 1214 378" />

            {{-- Cabang Kanan Tengah --}}
            <path d="M 1450 404 H 1376 L 1312 468 H 1222 L 1202 488" />
            <path d="M 1450 432 H 1388 L 1324 496 H 1236" />
            <path d="M 1450 488 L 1374 564 H 1296 L 1238 622" />
            <path d="M 1450 536 H 1360 L 1300 596 H 1210 L 1160 546" />
            <path d="M 1450 612 H 1356 L 1298 670 H 1236 L 1144 578" />
            <path d="M 1450 712 H 1368 L 1316 660 H 1256 L 1130 594" />

            {{-- Cabang Vertikal Menuju Tepi Bawah --}}
            <path d="M 1014 708 V 810 L 924 900" />
            <path d="M 1052 670 V 836 L 988 900" />
            <path d="M 1072 650 V 910" />
            <path d="M 1094 628 V 776 L 1146 828 V 910" />
            <path d="M 1114 608 V 742 L 1178 806 V 910" />
            <path d="M 1152 642 L 1210 700 V 910" />
            <path d="M 1226 704 V 910" />
        </g>

        {{-- 4. DETAIL SMT PAD ARRAYS (Deretan Persegi Mikro Khas PCB Modern) --}}
        <g fill="#94A3B8">
            {{-- Array Horizontal Atas --}}
            <g class="kawan-smt-bar">
                <rect x="954" y="198" width="6" height="14" rx="1.5" />
                <rect x="966" y="198" width="6" height="14" rx="1.5" />
                <rect x="978" y="198" width="6" height="14" rx="1.5" />
            </g>
            {{-- Array Vertikal Samping Bus Utama --}}
            <g class="kawan-smt-bar" style="animation-delay: 1.2s;">
                <rect x="1178" y="250" width="14" height="6" rx="1.5" />
                <rect x="1178" y="262" width="14" height="6" rx="1.5" />
                <rect x="1178" y="274" width="14" height="6" rx="1.5" />
                <rect x="1178" y="286" width="14" height="6" rx="1.5" />
                <rect x="1178" y="298" width="14" height="6" rx="1.5" />
            </g>
            {{-- Array Horizontal Bawah --}}
            <g class="kawan-smt-bar" style="animation-delay: 2.2s;">
                <rect x="892" y="766" width="6" height="15" rx="1.5" />
                <rect x="904" y="766" width="6" height="15" rx="1.5" />
                <rect x="916" y="766" width="6" height="15" rx="1.5" />
                <rect x="928" y="766" width="6" height="15" rx="1.5" />
                <rect x="940" y="766" width="6" height="15" rx="1.5" />
                <rect x="952" y="766" width="6" height="15" rx="1.5" />
            </g>
        </g>

        {{-- 5. JALUR BUS UTAMA (HIGHWAY CYAN-NAVY + CABANG CYAN + AKSEN MERAH LRS) --}}
        <g stroke-linecap="round" stroke-linejoin="round">
            {{-- Bayangan Halo Halus Statis Jalur Utama --}}
            <path d="M 672 910 L 866 716 H 966 L 1146 536 V 230 L 1386 -10"
                  stroke="#38BDF8" stroke-opacity="0.14" stroke-width="14" />
            <path d="M 672 910 L 866 716 H 966 L 1146 536 V 230 L 1386 -10"
                  stroke="url(#pcbMainTrack)" stroke-width="4.2" />

            {{-- Jalur Paralel Navy Tipis di Sisi Dalam Bus Utama --}}
            <path d="M 656 910 L 858 708 H 958 L 1134 532 V 224 L 1368 -10"
                  stroke="#2E3192" stroke-opacity="0.22" stroke-width="1.8" />

            {{-- Jalur Paralel Cyan Sekunder (Belok ke Kanan Tengah) --}}
            <path d="M 702 910 L 876 736 H 976 L 1196 516 H 1296 L 1456 356"
                  stroke="#38BDF8" stroke-opacity="0.14" stroke-width="10" />
            <path d="M 702 910 L 876 736 H 976 L 1196 516 H 1296 L 1456 356"
                  stroke="#0EA5E9" stroke-opacity="0.58" stroke-width="2.6" />

            {{-- Jalur Aksen Merah Korporat LRS (Sejajar Rapi di Bawah Jalur Cyan) --}}
            <path d="M 730 910 L 886 754 H 986 L 1206 534 H 1314 L 1456 392"
                  stroke="#D94126" stroke-opacity="0.12" stroke-width="8" />
            <path d="M 730 910 L 886 754 H 986 L 1206 534 H 1314 L 1456 392"
                  stroke="url(#pcbCrimsonTrack)" stroke-width="2.4" />
        </g>

        {{-- 6. ARUS ELEKTRIK BERGERAK 3-LAPIS (Tanpa filter: blur, 60fps) --}}
        <g stroke-linecap="round" stroke-linejoin="round">
            {{-- Arus Utama Cyan-Putih pada Highway --}}
            <path pathLength="1000"
                  d="M 672 910 L 866 716 H 966 L 1146 536 V 230 L 1386 -10"
                  stroke="#38BDF8" stroke-opacity="0.28" stroke-width="12"
                  class="kawan-surge-primary" />
            <path pathLength="1000"
                  d="M 672 910 L 866 716 H 966 L 1146 536 V 230 L 1386 -10"
                  stroke="url(#pcbCyanSurge)" stroke-width="3.6"
                  class="kawan-surge-primary" />
            <path pathLength="1000"
                  d="M 672 910 L 866 716 H 966 L 1146 536 V 230 L 1386 -10"
                  stroke="#FFFFFF" stroke-opacity="0.92" stroke-width="1.4"
                  class="kawan-surge-primary" />

            {{-- Arus Cyan Sekunder Menuju Tepi Kanan --}}
            <path pathLength="1000"
                  d="M 702 910 L 876 736 H 976 L 1196 516 H 1296 L 1456 356"
                  stroke="#38BDF8" stroke-opacity="0.24" stroke-width="9"
                  class="kawan-surge-secondary" style="animation-delay: -2.8s;" />
            <path pathLength="1000"
                  d="M 702 910 L 876 736 H 976 L 1196 516 H 1296 L 1456 356"
                  stroke="url(#pcbCyanSurge)" stroke-width="2.6"
                  class="kawan-surge-secondary" style="animation-delay: -2.8s;" />

            {{-- Arus Aksen Merah Korporat LRS --}}
            <path pathLength="1000"
                  d="M 730 910 L 886 754 H 986 L 1206 534 H 1314 L 1456 392"
                  stroke="#D94126" stroke-opacity="0.22" stroke-width="7.5"
                  class="kawan-surge-crimson" style="animation-delay: -4.5s;" />
            <path pathLength="1000"
                  d="M 730 910 L 886 754 H 986 L 1206 534 H 1314 L 1456 392"
                  stroke="url(#pcbCrimsonSurge)" stroke-width="2.4"
                  class="kawan-surge-crimson" style="animation-delay: -4.5s;" />

            {{-- Arus Halus pada Cabang Atas & Kanan --}}
            <path pathLength="1000"
                  d="M 1028 -10 V 140 L 1104 216 V 384"
                  stroke="#0EA5E9" stroke-opacity="0.65" stroke-width="1.8"
                  class="kawan-surge-branch" style="animation-delay: -1.4s;" />
            <path pathLength="1000"
                  d="M 1450 144 L 1308 286 H 1226 L 1200 312"
                  stroke="#2E3192" stroke-opacity="0.55" stroke-width="1.7"
                  class="kawan-surge-branch" style="animation-delay: -5.1s;" />
        </g>

        {{-- 7. NODE ELEKTRIK BERCAHAYA (2 Titik Utama di Highway, Tanpa filter: blur) --}}
        <g>
            {{-- Node 1: Poros Vertikal Utama (1146, 332) --}}
            <circle cx="1146" cy="332" r="24" fill="#38BDF8" fill-opacity="0.11" />
            <circle cx="1146" cy="332" r="14" fill="#0EA5E9" fill-opacity="0.22" />
            <circle cx="1146" cy="332" r="11" fill="#0EA5E9" class="kawan-electric-node-ring" />
            <circle cx="1146" cy="332" r="6" fill="#FFFFFF" stroke="#0EA5E9" stroke-width="2.4" />

            {{-- Node 2: Diagonal Utama (1026, 656) --}}
            <circle cx="1026" cy="656" r="21" fill="#38BDF8" fill-opacity="0.11" />
            <circle cx="1026" cy="656" r="12" fill="#0EA5E9" fill-opacity="0.22" />
            <circle cx="1026" cy="656" r="10" fill="#0EA5E9" class="kawan-electric-node-ring" style="animation-delay: 1.5s;" />
            <circle cx="1026" cy="656" r="5.2" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.2" />
        </g>

        {{-- 8. VIA PADS / TITIK SOLDER PCB (Hollow & Solid Halus) --}}
        <g fill="#FFFFFF" stroke="#94A3B8" stroke-opacity="0.62" stroke-width="1.5">
            <circle cx="848" cy="148" r="3.6" />
            <circle cx="732" cy="646" r="3.4" />
            <circle cx="748" cy="652" r="3.2" />
            <circle cx="764" cy="658" r="3.2" />
            <circle cx="980" cy="635" r="3.6" />
            <circle cx="1072" cy="412" r="3.4" />
            <circle cx="1088" cy="396" r="3.2" />
            <circle cx="1104" cy="384" r="3.2" />
            <circle cx="1236" cy="284" r="3.4" />
            <circle cx="1264" cy="284" r="3.4" />
            <circle cx="1200" cy="312" r="3.2" />
            <circle cx="1214" cy="378" r="3.4" />
            <circle cx="1202" cy="488" r="3.4" />
            <circle cx="1236" cy="496" r="3.2" />
            <circle cx="1238" cy="622" r="3.2" />
            <circle cx="1094" cy="628" r="3.4" />
        </g>
        {{-- Titik Via Solid Slate di Jalur Bawah --}}
        <g fill="#94A3B8" fill-opacity="0.58">
            <circle cx="1182" cy="404" r="3.4" />
            <circle cx="1224" cy="442" r="3.2" />
            <circle cx="1014" cy="708" r="3.2" />
            <circle cx="1052" cy="670" r="3.4" />
            <circle cx="1072" cy="650" r="3.4" />
            <circle cx="1114" cy="608" r="3.2" />
            <circle cx="1144" cy="578" r="3.2" />
            <circle cx="1160" cy="546" r="3.2" />
        </g>
    </svg>

    {{-- =====================================================================
         SMARTPHONE — FULL JALUR SIRKUIT ATAS & BAWAH (TENGAH PUTIH BERSIH)
         ===================================================================== --}}
    <svg viewBox="0 0 430 900" fill="none" xmlns="http://www.w3.org/2000/svg"
         preserveAspectRatio="xMidYMid slice"
         class="block md:hidden absolute inset-0 h-full w-full">
        <defs>
            <linearGradient id="mobPcbCyan" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.98" />
                <stop offset="65%" stop-color="#FFFFFF" stop-opacity="1" />
                <stop offset="100%" stop-color="#0284C7" stop-opacity="0.2" />
            </linearGradient>
            <linearGradient id="mobPcbCrimson" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#D94126" stop-opacity="0.15" />
                <stop offset="50%" stop-color="#EF4444" stop-opacity="0.95" />
                <stop offset="100%" stop-color="#D94126" stop-opacity="0.15" />
            </linearGradient>
        </defs>

        {{-- 1. AREA ATAS (Di Atas Judul "KAWAN LRS", y = 0..275) --}}
        <g stroke-linecap="round" stroke-linejoin="round">
            {{-- Bus Paralel 45° Masuk dari Tepi Atas -> Belok ke Tepi Kanan --}}
            <g stroke="#94A3B8" stroke-opacity="0.44" stroke-width="1.35">
                <path d="M 118 -10 L 194 66 H 264 L 306 108 H 362 L 402 68 H 442" />
                <path d="M 134 -10 L 202 58 H 272 L 314 100 H 356 L 396 60 H 442" />
                <path d="M 150 -10 L 210 50 H 280 L 322 92 H 350 L 390 52 H 442" />
                <path d="M 166 -10 L 218 42 H 288 L 324 78" />
                {{-- Cabang Atas Kanan --}}
                <path d="M 214 -10 L 246 22 H 294 L 326 -10" />
                <path d="M 358 -10 V 58 L 328 88" />
                <path d="M 372 -10 V 66 L 336 102" />
                <path d="M 418 -10 L 388 20 V 62" />
                {{-- Cabang Halus Turun di Tepi Kanan (Menghindari Teks KAWAN LRS) --}}
                <path d="M 218 96 H 254 L 298 140" />
                <path d="M 442 104 H 386 L 352 138 H 322" />
                <path d="M 442 118 H 392 L 358 152 H 330" />
                <path d="M 392 178 V 222 L 442 272" />
                <path d="M 404 178 V 214 L 442 252" />
                <path d="M 352 182 V 242" />
            </g>

            {{-- Arus Elektrik Cyan Bergerak di Area Atas --}}
            <path pathLength="1000"
                  d="M 134 -10 L 202 58 H 272 L 314 100 H 356 L 396 60 H 442"
                  stroke="#38BDF8" stroke-opacity="0.26" stroke-width="6.5"
                  class="kawan-surge-mob-1" />
            <path pathLength="1000"
                  d="M 134 -10 L 202 58 H 272 L 314 100 H 356 L 396 60 H 442"
                  stroke="url(#mobPcbCyan)" stroke-width="2.1"
                  class="kawan-surge-mob-1" />

            <path pathLength="1000"
                  d="M 372 -10 V 66 L 336 102"
                  stroke="#0EA5E9" stroke-opacity="0.72" stroke-width="1.9"
                  class="kawan-surge-mob-2" style="animation-delay: -2.2s;" />

            {{-- Node Bercahaya Area Atas --}}
            <g>
                <circle cx="298" cy="140" r="11" fill="#38BDF8" fill-opacity="0.16" />
                <circle cx="298" cy="140" r="6" fill="#0EA5E9" class="kawan-electric-node-ring" />
                <circle cx="298" cy="140" r="3.4" fill="#FFFFFF" stroke="#0EA5E9" stroke-width="1.8" />

                <circle cx="352" cy="182" r="10" fill="#38BDF8" fill-opacity="0.15" />
                <circle cx="352" cy="182" r="5.5" fill="#0EA5E9" class="kawan-electric-node-ring" style="animation-delay: 1.4s;" />
                <circle cx="352" cy="182" r="3.2" fill="#FFFFFF" stroke="#0284C7" stroke-width="1.7" />
            </g>

            {{-- Via Pads Area Atas --}}
            <g fill="#FFFFFF" stroke="#94A3B8" stroke-opacity="0.65" stroke-width="1.35">
                <circle cx="172" cy="76" r="2.8" />
                <circle cx="218" cy="96" r="2.8" />
                <circle cx="324" cy="78" r="2.8" />
                <circle cx="322" cy="138" r="2.7" />
                <circle cx="330" cy="152" r="2.7" />
                <circle cx="352" cy="242" r="2.8" />
                <circle cx="392" cy="178" r="2.7" />
                <circle cx="404" cy="178" r="2.7" />
                <circle cx="388" cy="62" r="2.8" />
            </g>
        </g>

        {{-- 2. AREA BAWAH (Di Bawah Tombol Keluhan Merah, y = 660..910) --}}
        <g stroke-linecap="round" stroke-linejoin="round">
            {{-- Bus Paralel 45° Kiri-Bawah -> Menyebar ke Tepi Bawah --}}
            <g stroke="#94A3B8" stroke-opacity="0.46" stroke-width="1.35">
                {{-- Cabang Vertikal Kiri Atas-Bawah --}}
                <path d="M -10 662 L 32 704 V 742" />
                <path d="M -10 676 L 22 708 V 742" />
                <path d="M 78 672 V 714" />

                {{-- Bus Utama Bawah --}}
                <path d="M -10 762 H 48 L 80 730 H 148 L 214 796 H 264 L 318 850 L 378 910" />
                <path d="M -10 776 H 54 L 86 744 H 142 L 208 810 H 258 L 358 910" />
                <path d="M -10 790 H 60 L 92 758 H 136 L 202 824 H 252 L 338 910" />

                {{-- Cabang Bawah Kiri --}}
                <path d="M 16 910 L 42 884 V 836" />
                <path d="M 52 910 L 106 856 V 814" />
                <path d="M 72 910 L 122 860 H 158" />
                <path d="M 96 910 L 138 868 H 222" />
            </g>

            {{-- Jalur Aksen Merah Korporat LRS di Area Bawah --}}
            <path d="M 122 812 H 152 L 194 854 H 242 L 298 910"
                  stroke="#D94126" stroke-opacity="0.16" stroke-width="6" />
            <path d="M 122 812 H 152 L 194 854 H 242 L 298 910"
                  stroke="#D94126" stroke-opacity="0.72" stroke-width="2" />

            {{-- Arus Elektrik Cyan & Merah Bergerak di Area Bawah --}}
            <path pathLength="1000"
                  d="M -10 776 H 54 L 86 744 H 142 L 208 810 H 258 L 358 910"
                  stroke="#38BDF8" stroke-opacity="0.26" stroke-width="6.5"
                  class="kawan-surge-mob-1" style="animation-delay: -1.8s;" />
            <path pathLength="1000"
                  d="M -10 776 H 54 L 86 744 H 142 L 208 810 H 258 L 358 910"
                  stroke="url(#mobPcbCyan)" stroke-width="2.1"
                  class="kawan-surge-mob-1" style="animation-delay: -1.8s;" />

            <path pathLength="1000"
                  d="M 122 812 H 152 L 194 854 H 242 L 298 910"
                  stroke="url(#mobPcbCrimson)" stroke-width="2.2"
                  class="kawan-surge-crimson" style="animation-delay: -3.4s;" />

            {{-- Node Bercahaya Area Bawah --}}
            <g>
                <circle cx="110" cy="730" r="10" fill="#38BDF8" fill-opacity="0.16" />
                <circle cx="110" cy="730" r="5.5" fill="#0EA5E9" class="kawan-electric-node-ring" style="animation-delay: 0.9s;" />
                <circle cx="110" cy="730" r="3.2" fill="#FFFFFF" stroke="#0EA5E9" stroke-width="1.8" />

                {{-- Node Aksen Merah LRS --}}
                <circle cx="122" cy="812" r="9" fill="#D94126" fill-opacity="0.16" />
                <circle cx="122" cy="812" r="5" fill="#D94126" class="kawan-electric-node-ring" style="animation-delay: 2.1s;" />
                <circle cx="122" cy="812" r="3" fill="#FFFFFF" stroke="#D94126" stroke-width="1.8" />
            </g>

            {{-- Via Pads Area Bawah --}}
            <g fill="#FFFFFF" stroke="#94A3B8" stroke-opacity="0.65" stroke-width="1.35">
                <circle cx="22" cy="742" r="2.7" />
                <circle cx="32" cy="742" r="2.7" />
                <circle cx="78" cy="714" r="2.7" />
                <circle cx="42" cy="836" r="2.8" />
                <circle cx="106" cy="814" r="2.7" />
                <circle cx="158" cy="860" r="2.7" />
                <circle cx="222" cy="868" r="2.7" />
                <circle cx="264" cy="796" r="2.8" />
            </g>
        </g>
    </svg>
</div>
