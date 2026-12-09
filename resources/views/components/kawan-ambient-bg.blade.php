@props([
    'fixed' => false,
])

@php
    $positionClasses = $fixed ? 'fixed inset-0 -z-10' : 'absolute inset-0 z-0';
@endphp

<div {{ $attributes->merge(['class' => "kawan-circuit-canvas pointer-events-none select-none {$positionClasses} overflow-hidden"]) }} aria-hidden="true">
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
         DESKTOP & TABLET — FULL JALUR SIRKUIT PRESISI 0° / 45° / 90°
         Seluruh jalur paralel dihitung via offset miter sejati (zero-collision)
         ===================================================================== --}}
    <svg viewBox="0 0 1440 900" fill="none" xmlns="http://www.w3.org/2000/svg"
         preserveAspectRatio="xMaxYMid slice"
         class="hidden md:block absolute inset-0 h-full w-full">
        <defs>
            <linearGradient id="pcbFadeLeft" x1="100%" y1="0%" x2="0%" y2="0%">
                <stop offset="0%" stop-color="#94A3B8" stop-opacity="0.48" />
                <stop offset="65%" stop-color="#CBD5E1" stop-opacity="0.30" />
                <stop offset="100%" stop-color="#CBD5E1" stop-opacity="0" />
            </linearGradient>

            <linearGradient id="pcbMainTrack" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#2E3192" stop-opacity="0.52" />
                <stop offset="50%" stop-color="#0284C7" stop-opacity="0.64" />
                <stop offset="100%" stop-color="#0EA5E9" stop-opacity="0.50" />
            </linearGradient>

            <linearGradient id="pcbCrimsonTrack" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#D94126" stop-opacity="0.22" />
                <stop offset="45%" stop-color="#D94126" stop-opacity="0.74" />
                <stop offset="85%" stop-color="#D94126" stop-opacity="0.64" />
                <stop offset="100%" stop-color="#D94126" stop-opacity="0.18" />
            </linearGradient>

            <linearGradient id="pcbCyanSurge" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.1" />
                <stop offset="48%" stop-color="#38BDF8" stop-opacity="0.98" />
                <stop offset="62%" stop-color="#FFFFFF" stop-opacity="1" />
                <stop offset="100%" stop-color="#0284C7" stop-opacity="0.2" />
            </linearGradient>

            <linearGradient id="pcbCrimsonSurge" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#D94126" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#EF4444" stop-opacity="0.95" />
                <stop offset="70%" stop-color="#FCA5A5" stop-opacity="0.95" />
                <stop offset="100%" stop-color="#D94126" stop-opacity="0.1" />
            </linearGradient>
        </defs>

        {{-- 1. Jalur Kiri Memudar Halus ke Putih --}}
        <g stroke="url(#pcbFadeLeft)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 540 682 L 802.5 682 L 992 492.5 L 992 397.5 L 952.5 358 L 860 358" />
            <path d="M 540 670 L 797.6 670 L 980 487.6 L 980 402.4 L 947.6 370 L 884 370" />
            <path d="M 540 658 L 792.6 658 L 968 482.6 L 968 407.4 L 942.6 382 L 908 382" />
        </g>

        {{-- 2. Jaringan Bus Sirkuit Paralel 45° (Atas, Kanan, Bawah) --}}
        <g stroke="#94A3B8" stroke-opacity="0.38" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 640.2 920.2 L 858.4 702 L 958.4 702 L 1112 548.4 L 1112 218.4 L 1380.2 -49.8" />
            <path d="M 1040 -20 L 1040 220 L 1100 280 L 1100 380" />
            <path d="M 1026 -20 L 1026 225.8 L 1086 285.8 L 1086 354" />
            <path d="M 1012 -20 L 1012 231.6 L 1072 291.6 L 1072 370" />
            <path d="M 970 -20 L 970 120 L 994 144" />
            <path d="M 956 -20 L 956 126 L 976 146" />
            <path d="M 896 -20 L 896 86 L 856 126 L 790 126" />
            <path d="M 882 -20 L 882 80 L 848 114 L 810 114" />
            <path d="M 1156 410 L 1156 236.6 L 1411.3 -18.7" />
            <path d="M 1168 392 L 1168 241.6 L 1419.8 -10.2" />
            <path d="M 1180 374 L 1180 246.6 L 1428.3 -1.7" />
            <path d="M 1654.1 -25.9 L 1300 328.3 L 1300 396" />
            <path d="M 1645.7 -34.3 L 1288 323.3 L 1288 380" />
            <path d="M 1637.2 -42.8 L 1276 318.3 L 1276 390" />
            <path d="M 1628.7 -51.3 L 1264 313.4 L 1264 372" />
            <path d="M 1000 770 L 1160 610 L 1340 610 L 1400 550 L 1520 550" />
            <path d="M 1022.6 767.2 L 1165.8 624 L 1345.8 624 L 1405.8 564 L 1520 564" />
            <path d="M 1045.3 764.3 L 1171.6 638 L 1351.6 638 L 1411.6 578 L 1520 578" />
            <path d="M 1500 508 L 1411 508 L 1382.5 536.5" />
            <path d="M 1500 496 L 1406 496 L 1381.1 520.9" />
            <path d="M 1036 808 L 1036 844 L 1096 904 L 1096 960" />
            <path d="M 1050 796 L 1050 838.2 L 1110 898.2 L 1110 960" />
            <path d="M 1064 816 L 1064 832.4 L 1124 892.4 L 1124 960" />
            <path d="M 1078 802 L 1078 826.6 L 1138 886.6 L 1138 960" />
            <path d="M 1210 714 L 1210 770 L 1270 830 L 1270 960" />
            <path d="M 1224 704 L 1224 764.2 L 1284 824.2 L 1284 960" />
            <path d="M 1238 722 L 1238 758.4 L 1298 818.4 L 1298 960" />
            <path d="M 1500 668 L 1375 668 L 1318 725 L 1318 800" />
            <path d="M 1500 680 L 1380 680 L 1330 730 L 1330 784" />
            <path d="M 1500 692 L 1385 692 L 1342 735 L 1342 960" />
        </g>

        {{-- 3. Jalur Utama Korporat LRS (Navy, Cyan, dan Aksen Merah) --}}
        <g stroke-linecap="round" stroke-linejoin="round">
            <path d="M 650.1 930.1 L 864.2 716 L 964.2 716 L 1126 554.2 L 1126 224.2 L 1390.1 -39.9" stroke="#2E3192" stroke-opacity="0.36" stroke-width="2.2" />

            <path d="M 660 940 L 870 730 L 970 730 L 1140 560 L 1140 230 L 1400 -30" stroke="#38BDF8" stroke-opacity="0.16" stroke-width="10" />
            <path d="M 660 940 L 870 730 L 970 730 L 1140 560 L 1140 230 L 1400 -30" stroke="url(#pcbMainTrack)" stroke-width="3.2" />

            <path d="M 671.3 951.3 L 876.6 746 L 976.6 746 L 1226.6 496 L 1326.6 496 L 1531.3 291.3" stroke="#38BDF8" stroke-opacity="0.12" stroke-width="7" />
            <path d="M 671.3 951.3 L 876.6 746 L 976.6 746 L 1226.6 496 L 1326.6 496 L 1531.3 291.3" stroke="#0EA5E9" stroke-opacity="0.56" stroke-width="2.2" />

            <path d="M 681.2 961.2 L 882.4 760 L 982.4 760 L 1232.4 510 L 1332.4 510 L 1541.2 301.2" stroke="#D94126" stroke-opacity="0.10" stroke-width="6" />
            <path d="M 681.2 961.2 L 882.4 760 L 982.4 760 L 1232.4 510 L 1332.4 510 L 1541.2 301.2" stroke="url(#pcbCrimsonTrack)" stroke-width="2" />
        </g>

        {{-- 4. Aliran Arus Elektrik Multi-Lapis (Pure CSS stroke-dashoffset, 60fps) --}}
        <g stroke-linecap="round" stroke-linejoin="round">
            <path pathLength="1000" d="M 660 940 L 870 730 L 970 730 L 1140 560 L 1140 230 L 1400 -30" stroke="#0EA5E9" stroke-opacity="0.22" stroke-width="11" class="kawan-surge-primary" />
            <path pathLength="1000" d="M 660 940 L 870 730 L 970 730 L 1140 560 L 1140 230 L 1400 -30" stroke="url(#pcbCyanSurge)" stroke-width="3.4" class="kawan-surge-primary" />
            <path pathLength="1000" d="M 660 940 L 870 730 L 970 730 L 1140 560 L 1140 230 L 1400 -30" stroke="#FFFFFF" stroke-opacity="0.95" stroke-width="1.4" class="kawan-surge-primary" />

            <path pathLength="1000" d="M 671.3 951.3 L 876.6 746 L 976.6 746 L 1226.6 496 L 1326.6 496 L 1531.3 291.3" stroke="#38BDF8" stroke-opacity="0.20" stroke-width="7" class="kawan-surge-secondary" />
            <path pathLength="1000" d="M 671.3 951.3 L 876.6 746 L 976.6 746 L 1226.6 496 L 1326.6 496 L 1531.3 291.3" stroke="url(#pcbCyanSurge)" stroke-width="2.2" class="kawan-surge-secondary" />

            <path pathLength="1000" d="M 681.2 961.2 L 882.4 760 L 982.4 760 L 1232.4 510 L 1332.4 510 L 1541.2 301.2" stroke="#EF4444" stroke-opacity="0.18" stroke-width="6" class="kawan-surge-crimson" />
            <path pathLength="1000" d="M 681.2 961.2 L 882.4 760 L 982.4 760 L 1232.4 510 L 1332.4 510 L 1541.2 301.2" stroke="url(#pcbCrimsonSurge)" stroke-width="2" class="kawan-surge-crimson" />

            <path pathLength="1000" d="M 1168 392 L 1168 241.6 L 1419.8 -10.2" stroke="#0EA5E9" stroke-opacity="0.52" stroke-width="1.8" class="kawan-surge-branch" />
            <path pathLength="1000" d="M 1645.7 -34.3 L 1288 323.3 L 1288 380" stroke="#0EA5E9" stroke-opacity="0.52" stroke-width="1.8" class="kawan-surge-branch" style="animation-delay: 2.4s;" />
            <path pathLength="1000" d="M 1022.6 767.2 L 1165.8 624 L 1345.8 624 L 1405.8 564 L 1520 564" stroke="#0EA5E9" stroke-opacity="0.52" stroke-width="1.8" class="kawan-surge-branch" style="animation-delay: 4.6s;" />
        </g>

        {{-- 5. Deretan SMT Pads Minimalis --}}
        <g fill="#94A3B8">
            <g class="kawan-smt-bar" style="animation-delay: 1.2s;">
                <rect x="1196" y="274" width="14" height="6" rx="1.5" />
                <rect x="1196" y="285" width="14" height="6" rx="1.5" />
                <rect x="1196" y="296" width="14" height="6" rx="1.5" />
                <rect x="1196" y="307" width="14" height="6" rx="1.5" />
                <rect x="1196" y="318" width="14" height="6" rx="1.5" />
            </g>
            <g class="kawan-smt-bar" style="animation-delay: 2.2s;">
                <rect x="876" y="804" width="6" height="15" rx="1.5" />
                <rect x="887" y="804" width="6" height="15" rx="1.5" />
                <rect x="898" y="804" width="6" height="15" rx="1.5" />
                <rect x="909" y="804" width="6" height="15" rx="1.5" />
                <rect x="920" y="804" width="6" height="15" rx="1.5" />
                <rect x="931" y="804" width="6" height="15" rx="1.5" />
            </g>
            <g class="kawan-smt-bar">
                <rect x="924" y="214" width="6" height="14" rx="1.5" />
                <rect x="935" y="214" width="6" height="14" rx="1.5" />
                <rect x="946" y="214" width="6" height="14" rx="1.5" />
            </g>
        </g>

        {{-- 6. Via Pads (Titik Terminal PCB Berongga) --}}
        <g fill="#FFFFFF" stroke="#94A3B8" stroke-opacity="0.62" stroke-width="1.5">
            <circle cx="860" cy="358" r="3.4" />
            <circle cx="884" cy="370" r="3.4" />
            <circle cx="908" cy="382" r="3.4" />
            <circle cx="1100" cy="380" r="3.4" />
            <circle cx="1086" cy="354" r="3.4" />
            <circle cx="1072" cy="370" r="3.4" />
            <circle cx="994" cy="144" r="3.4" />
            <circle cx="976" cy="146" r="3.4" />
            <circle cx="790" cy="126" r="3.4" />
            <circle cx="810" cy="114" r="3.4" />
            <circle cx="1156" cy="410" r="3.4" />
            <circle cx="1168" cy="392" r="3.4" />
            <circle cx="1180" cy="374" r="3.4" />
            <circle cx="1300" cy="396" r="3.4" />
            <circle cx="1288" cy="380" r="3.4" />
            <circle cx="1276" cy="390" r="3.4" />
            <circle cx="1264" cy="372" r="3.4" />
            <circle cx="1000" cy="770" r="3.4" />
            <circle cx="1022.6" cy="767.2" r="3.4" />
            <circle cx="1045.3" cy="764.3" r="3.4" />
            <circle cx="1382.5" cy="536.5" r="3.4" />
            <circle cx="1381.1" cy="520.9" r="3.4" />
            <circle cx="1036" cy="808" r="3.4" />
            <circle cx="1050" cy="796" r="3.4" />
            <circle cx="1064" cy="816" r="3.4" />
            <circle cx="1078" cy="802" r="3.4" />
            <circle cx="1210" cy="714" r="3.4" />
            <circle cx="1224" cy="704" r="3.4" />
            <circle cx="1238" cy="722" r="3.4" />
            <circle cx="1318" cy="800" r="3.4" />
            <circle cx="1330" cy="784" r="3.4" />
        </g>

        {{-- 7. Node Elektrik Bercahaya (Tepat di Atas Jalur Utama) --}}
        <g>
            <g>
                <circle cx="1233.6" cy="136.4" r="24" fill="#38BDF8" fill-opacity="0.10" />
                <circle cx="1233.6" cy="136.4" r="15" fill="#0EA5E9" fill-opacity="0.18" />
                <circle cx="1233.6" cy="136.4" r="10" fill="none" stroke="#38BDF8" stroke-width="1.5" class="kawan-electric-node-ring" />
                <circle cx="1233.6" cy="136.4" r="5.5" fill="#0EA5E9" />
                <circle cx="1233.6" cy="136.4" r="2.8" fill="#FFFFFF" />
            </g>
            <g>
                <circle cx="1140" cy="421.4" r="21" fill="#38BDF8" fill-opacity="0.10" />
                <circle cx="1140" cy="421.4" r="13" fill="#0EA5E9" fill-opacity="0.18" />
                <circle cx="1140" cy="421.4" r="9" fill="none" stroke="#38BDF8" stroke-width="1.5" class="kawan-electric-node-ring" style="animation-delay: 1.5s;" />
                <circle cx="1140" cy="421.4" r="5.5" fill="#0EA5E9" />
                <circle cx="1140" cy="421.4" r="2.8" fill="#FFFFFF" />
            </g>
        </g>
    </svg>

    {{-- =====================================================================
         SMARTPHONE — PITA SIRKUIT ATAS (Area Tengah Tetap Putih Bersih)
         ===================================================================== --}}
    <svg viewBox="0 0 430 240" fill="none" xmlns="http://www.w3.org/2000/svg"
         preserveAspectRatio="xMidYMin slice"
         class="block md:hidden absolute top-0 inset-x-0 w-full h-[240px]">
        <defs>
            <linearGradient id="mobTopCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#2E3192" stop-opacity="0.45" />
                <stop offset="55%" stop-color="#0EA5E9" stop-opacity="0.68" />
                <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.42" />
            </linearGradient>

            <linearGradient id="mobTopCyanSurge" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.96" />
                <stop offset="65%" stop-color="#FFFFFF" stop-opacity="1" />
                <stop offset="100%" stop-color="#0284C7" stop-opacity="0.15" />
            </linearGradient>
        </defs>

        <g stroke="#94A3B8" stroke-opacity="0.40" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M 97 -77 L 219.9 46 L 470 46" />
            <path d="M 88.5 -68.5 L 215 58 L 470 58" />
            <path d="M 71.5 -51.5 L 205 82 L 470 82" />
            <path d="M 63 -43 L 200.1 94 L 350.1 94 L 366 109.9 L 366 212" />
            <path d="M 54.5 -34.5 L 195.1 106 L 345.1 106 L 354 114.9 L 354 182" />
            <path d="M 46.1 -26.1 L 190.1 118 L 250.1 118 L 267 134.9 L 267 178" />
            <path d="M 37.6 -17.6 L 100 44.9 L 100 68" />
            <path d="M 29.1 -9.1 L 88 49.8 L 88 54" />
            <path d="M 340 -20 L 340 12 L 320 32" />
            <path d="M 352 -20 L 352 17 L 334.1 34.8" />
            <path d="M 470 124 L 416 124 L 416 208" />
            <path d="M 470 112 L 404 112 L 404 184" />
        </g>

        <g stroke-linecap="round" stroke-linejoin="round">
            <path d="M 80 -60 L 210 70 L 470 70" stroke="#38BDF8" stroke-opacity="0.16" stroke-width="6" />
            <path d="M 80 -60 L 210 70 L 470 70" stroke="url(#mobTopCyan)" stroke-width="1.8" />
            <path pathLength="1000" d="M 80 -60 L 210 70 L 470 70" stroke="url(#mobTopCyanSurge)" stroke-width="2.1" class="kawan-surge-mob-1" />
            <path pathLength="1000" d="M 54.5 -34.5 L 195.1 106 L 345.1 106 L 354 114.9 L 354 182" stroke="#0EA5E9" stroke-opacity="0.58" stroke-width="1.6" class="kawan-surge-mob-2" />
        </g>

        <g fill="#FFFFFF" stroke="#94A3B8" stroke-opacity="0.65" stroke-width="1.3">
            <circle cx="366" cy="212" r="2.8" />
            <circle cx="354" cy="182" r="2.8" />
            <circle cx="267" cy="178" r="2.8" />
            <circle cx="100" cy="68" r="2.8" />
            <circle cx="88" cy="54" r="2.8" />
            <circle cx="320" cy="32" r="2.8" />
            <circle cx="334.1" cy="34.8" r="2.8" />
            <circle cx="416" cy="208" r="2.8" />
            <circle cx="404" cy="184" r="2.8" />
        </g>

        <g>
            <g>
                <circle cx="298.4" cy="70" r="10" fill="#38BDF8" fill-opacity="0.15" />
                <circle cx="298.4" cy="70" r="6" fill="none" stroke="#38BDF8" stroke-width="1.2" class="kawan-electric-node-ring" />
                <circle cx="298.4" cy="70" r="3.2" fill="#0EA5E9" />
                <circle cx="298.4" cy="70" r="1.6" fill="#FFFFFF" />
            </g>
            <g>
                <circle cx="267" cy="171.5" r="9" fill="#38BDF8" fill-opacity="0.15" />
                <circle cx="267" cy="171.5" r="5" fill="none" stroke="#38BDF8" stroke-width="1.2" class="kawan-electric-node-ring" style="animation-delay: 1.4s;" />
                <circle cx="267" cy="171.5" r="3.2" fill="#0EA5E9" />
                <circle cx="267" cy="171.5" r="1.6" fill="#FFFFFF" />
            </g>
        </g>
    </svg>

    {{-- =====================================================================
         SMARTPHONE — PITA SIRKUIT BAWAH (Dengan Aksen Merah Korporat LRS)
         ===================================================================== --}}
    <svg viewBox="0 0 430 240" fill="none" xmlns="http://www.w3.org/2000/svg"
         preserveAspectRatio="xMidYMax slice"
         class="block md:hidden absolute bottom-0 inset-x-0 w-full h-[240px]">
        <defs>
            <linearGradient id="mobBotCyan" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.55" />
                <stop offset="60%" stop-color="#2E3192" stop-opacity="0.50" />
                <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.32" />
            </linearGradient>

            <linearGradient id="mobBotCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#D94126" stop-opacity="0.75" />
                <stop offset="100%" stop-color="#D94126" stop-opacity="0.30" />
            </linearGradient>

            <linearGradient id="mobBotCyanSurge" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#0EA5E9" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#38BDF8" stop-opacity="0.96" />
                <stop offset="65%" stop-color="#FFFFFF" stop-opacity="1" />
                <stop offset="100%" stop-color="#0284C7" stop-opacity="0.15" />
            </linearGradient>

            <linearGradient id="mobBotCrimsonSurge" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#D94126" stop-opacity="0.1" />
                <stop offset="50%" stop-color="#EF4444" stop-opacity="0.95" />
                <stop offset="100%" stop-color="#D94126" stop-opacity="0.1" />
            </linearGradient>
        </defs>

        <g stroke="#94A3B8" stroke-opacity="0.40" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M -60 86 L 117 86 L 300.5 269.5" />
            <path d="M -60 110 L 107 110 L 283.5 286.5" />
            <path d="M -60 122 L 102.1 122 L 275 295" />
            <path d="M -60 134 L 97.1 134 L 266.5 303.5" />
            <path d="M -60 68 L 124.4 68 L 192.4 136 L 336 136" />
            <path d="M -60 56 L 129.4 56 L 197.4 124 L 310 124" />
            <path d="M 60 164 L 60 193 L 120 253 L 120 314" />
            <path d="M 48 156 L 48 198 L 108 258 L 108 314" />
            <path d="M 36 170 L 36 203 L 96 263 L 96 314" />
            <path d="M 24 160 L 24 207.9 L 84 267.9 L 84 314" />
            <path d="M 470 200 L 362 200 L 362 284" />
            <path d="M 470 188 L 350 188 L 350 284" />
        </g>

        <g stroke-linecap="round" stroke-linejoin="round">
            <path d="M -60 98 L 112 98 L 292 278" stroke="#38BDF8" stroke-opacity="0.15" stroke-width="6" />
            <path d="M -60 98 L 112 98 L 292 278" stroke="url(#mobBotCyan)" stroke-width="1.8" />
            <path pathLength="1000" d="M -60 98 L 112 98 L 292 278" stroke="url(#mobBotCyanSurge)" stroke-width="2.1" class="kawan-surge-mob-1" style="animation-delay: 1.6s;" />

            <path d="M 72 146 L 92.1 146 L 258.1 311.9" stroke="#D94126" stroke-opacity="0.12" stroke-width="5" />
            <path d="M 72 146 L 92.1 146 L 258.1 311.9" stroke="url(#mobBotCrimson)" stroke-width="1.8" />
            <path pathLength="1000" d="M 72 146 L 92.1 146 L 258.1 311.9" stroke="url(#mobBotCrimsonSurge)" stroke-width="2" class="kawan-surge-crimson" />
        </g>

        <g fill="#FFFFFF" stroke="#94A3B8" stroke-opacity="0.65" stroke-width="1.3">
            <circle cx="336" cy="136" r="2.8" />
            <circle cx="310" cy="124" r="2.8" />
            <circle cx="60" cy="164" r="2.8" />
            <circle cx="48" cy="156" r="2.8" />
            <circle cx="36" cy="170" r="2.8" />
            <circle cx="24" cy="160" r="2.8" />
        </g>

        <g fill="#FFFFFF" stroke="#D94126" stroke-opacity="0.82" stroke-width="1.5">
            <circle cx="72" cy="146" r="3.2" />
        </g>

        <g>
            <g>
                <circle cx="169.6" cy="155.6" r="10" fill="#38BDF8" fill-opacity="0.15" />
                <circle cx="169.6" cy="155.6" r="6" fill="none" stroke="#38BDF8" stroke-width="1.2" class="kawan-electric-node-ring" style="animation-delay: 0.9s;" />
                <circle cx="169.6" cy="155.6" r="3.2" fill="#0EA5E9" />
                <circle cx="169.6" cy="155.6" r="1.6" fill="#FFFFFF" />
            </g>
        </g>
    </svg>
</div>
