/**
 * KAWAN LRS — Modular Survey Sanitizer & Detector Helper
 * Memisahkan logika normalisasi tanggal, sanitasi skor, deteksi header dinamis,
 * resolusi kolom ganda / tanpa header, dan pencatatan penyesuaian otomatis.
 */

import { FALLBACK_TEXT, SURVEY_HEADER_ALIASES, normalizeHeaderKey } from './config.js';

export function cleanStr(val) {
    if (val === null || val === undefined) return '';
    return String(val).trim().replace(/\s+/g, ' ');
}

/**
 * Cek apakah nilai string adalah placeholder kosong (strip, N/A, TJ, dll.).
 */
const EMPTY_PLACEHOLDERS = new Set(['', '-', '–', '—', 'n/a', 'na', 'n.a', 'tj', 't/j', 't.j', 'null', 'none', 'kosong']);

/**
 * Konversi Excel serial number, JS Date, ISO, US (M/D/YYYY), Indonesia (DD/MM/YYYY),
 * atau angka tahun saja (mis. 2025 -> 2025-01-01) menjadi { iso, year, precision }.
 */
export function parseFlexibleDate(dateVal, timeVal = '', yearFallback = '') {
    const rawTime = cleanStr(timeVal);
    const rawYear = cleanStr(yearFallback);

    const applyTime = (y, m, d, hh = 9, mm = 0, ss = 0, precision = 'exact') => {
        if (!Number.isInteger(y) || y < 1990 || y > 2100) return null;
        if (!Number.isInteger(m) || m < 1 || m > 12) return null;
        if (!Number.isInteger(d) || d < 1 || d > 31) return null;

        let hour = hh;
        let min = mm;
        let sec = ss;
        if (rawTime) {
            const tm = rawTime.match(/(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?/);
            if (tm) {
                hour = Math.min(23, Math.max(0, parseInt(tm[1], 10)));
                min = Math.min(59, Math.max(0, parseInt(tm[2], 10)));
                sec = tm[3] ? Math.min(59, Math.max(0, parseInt(tm[3], 10))) : 0;
            }
        }
        const pad = (n) => String(n).padStart(2, '0');
        const isoStr = `${y}-${pad(m)}-${pad(d)}T${pad(hour)}:${pad(min)}:${pad(sec)}+07:00`;
        const dt = new Date(isoStr);
        if (Number.isNaN(dt.getTime())) return null;
        return { iso: dt.toISOString(), year: Number(y), precision };
    };

    // 0. JS Date object
    if (dateVal instanceof Date && !Number.isNaN(dateVal.getTime())) {
        return applyTime(
            dateVal.getFullYear(),
            dateVal.getMonth() + 1,
            dateVal.getDate(),
            dateVal.getHours() || 9,
            dateVal.getMinutes() || 0,
            dateVal.getSeconds() || 0,
            'exact'
        );
    }

    // 1. Excel serial number (mis. 45677 atau 45677.4236)
    if (typeof dateVal === 'number' && Number.isFinite(dateVal)) {
        // Angka tahun 4 digit (mis. 2025)
        if (dateVal >= 2000 && dateVal <= 2100 && Number.isInteger(dateVal)) {
            return applyTime(dateVal, 1, 1, 9, 0, 0, 'year_only');
        }
        if (dateVal > 20000 && dateVal < 90000) {
            const utcDays = Math.floor(dateVal - 25569);
            const frac = dateVal - Math.floor(dateVal);
            const totalSecs = Math.round(frac * 86400);
            const d = new Date(utcDays * 86400 * 1000);
            const hh = Math.floor(totalSecs / 3600) % 24;
            const mm = Math.floor((totalSecs % 3600) / 60);
            const ss = totalSecs % 60;
            return applyTime(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), hh, mm, ss, 'exact');
        }
    }

    const rawDate = cleanStr(dateVal);
    if (rawDate && !EMPTY_PLACEHOLDERS.has(rawDate.toLowerCase())) {
        // 1b. String angka Excel serial (mis. "45677" atau "45677.5")
        if (/^\d{5}(?:\.\d+)?$/.test(rawDate)) {
            const num = Number(rawDate);
            if (num > 20000 && num < 90000) {
                return parseFlexibleDate(num, timeVal, yearFallback);
            }
        }

        // 2. ISO YYYY-MM-DD (opsional jam)
        const isoMatch = rawDate.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s](\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?)?/);
        if (isoMatch) {
            return applyTime(
                parseInt(isoMatch[1], 10),
                parseInt(isoMatch[2], 10),
                parseInt(isoMatch[3], 10),
                isoMatch[4] ? parseInt(isoMatch[4], 10) : 9,
                isoMatch[5] ? parseInt(isoMatch[5], 10) : 0,
                isoMatch[6] ? parseInt(isoMatch[6], 10) : 0,
                'exact'
            );
        }

        // 3. DD/MM/YYYY atau M/D/YYYY (opsional jam H:mm:ss & AM/PM)
        const slashMatch = rawDate.match(/^(\d{1,2})[/\-](\d{1,2})[/\-](\d{2,4})(?:\s+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*(AM|PM)?)?/i);
        if (slashMatch) {
            const p1 = parseInt(slashMatch[1], 10);
            const p2 = parseInt(slashMatch[2], 10);
            let yr = parseInt(slashMatch[3], 10);
            if (yr < 100) yr += 2000;

            // Disambiguasi US (M/D/YYYY) vs Indonesia (DD/MM/YYYY):
            // Jika p2 > 12 pasti M/D/YYYY; jika p1 > 12 pasti DD/MM/YYYY; default Indonesia DD/MM/YYYY
            const isUs = p2 > 12 && p1 <= 12;
            const day = isUs ? p2 : p1;
            const month = isUs ? p1 : p2;

            let hh = slashMatch[4] ? parseInt(slashMatch[4], 10) : 9;
            const mm = slashMatch[5] ? parseInt(slashMatch[5], 10) : 0;
            const ss = slashMatch[6] ? parseInt(slashMatch[6], 10) : 0;
            const ampm = (slashMatch[7] || '').toUpperCase();
            if (ampm === 'PM' && hh < 12) hh += 12;
            if (ampm === 'AM' && hh === 12) hh = 0;

            return applyTime(yr, month, day, hh, mm, ss, 'exact');
        }

        // 4. Hanya tahun 4 digit (mis. "2025")
        const yrOnly = rawDate.match(/^(20\d{2})$/);
        if (yrOnly) {
            return applyTime(parseInt(yrOnly[1], 10), 1, 1, 9, 0, 0, 'year_only');
        }

        // 5. Fallback Date parser native
        const dt = new Date(rawDate);
        if (!Number.isNaN(dt.getTime()) && dt.getFullYear() >= 1990 && dt.getFullYear() <= 2100) {
            return applyTime(
                dt.getFullYear(),
                dt.getMonth() + 1,
                dt.getDate(),
                dt.getHours() || 9,
                dt.getMinutes() || 0,
                dt.getSeconds() || 0,
                'exact'
            );
        }
    }

    // 6. Fallback dari kolom Tahun
    const yMatch = rawYear.match(/(20\d{2})/);
    if (yMatch) {
        return applyTime(parseInt(yMatch[1], 10), 1, 1, 9, 0, 0, 'year_only');
    }

    return null;
}

/**
 * Sanitasi nilai skor indikator:
 * - Terima angka, string angka, spasi, desimal ("4", " 5 ", "4.0", "4,0") -> integer 1..5
 * - Abaikan 0 / strip / "N/A" / "TJ" sebagai kosong
 * - Clamp salah ketik angka di luar rentang 1..5 (mis. 6 -> 5) dengan status 'clamped'
 */
export function sanitizeScoreValue(val) {
    if (val === null || val === undefined || val === '') {
        return { value: null, status: 'empty', raw: val };
    }

    if (typeof val === 'number') {
        if (!Number.isFinite(val)) return { value: null, status: 'ignored_placeholder', raw: val };
        if (val === 0) return { value: null, status: 'ignored_zero', raw: val };
        const rounded = Math.round(val);
        if (rounded < 1 || rounded > 5) {
            const clamped = Math.min(5, Math.max(1, rounded));
            return { value: clamped, status: 'clamped', raw: val };
        }
        return { value: rounded, status: 'valid', raw: val };
    }

    const str = cleanStr(val);
    if (EMPTY_PLACEHOLDERS.has(str.toLowerCase())) {
        return { value: null, status: 'ignored_placeholder', raw: val };
    }

    const normalizedNumStr = str.replace(',', '.');
    if (/^[+-]?\d+(?:\.\d+)?$/.test(normalizedNumStr)) {
        const n = Number(normalizedNumStr);
        if (n === 0) return { value: null, status: 'ignored_zero', raw: val };
        const rounded = Math.round(n);
        if (rounded < 1 || rounded > 5) {
            const clamped = Math.min(5, Math.max(1, rounded));
            return { value: clamped, status: 'clamped', raw: val };
        }
        return { value: rounded, status: 'valid', raw: val };
    }

    return { value: null, status: 'ignored_placeholder', raw: val };
}

/**
 * Deteksi header skor Kpt/Kps dari nama kolom (mendukung Kpt_A1, Kpt A1, Kepentingan A1, Kps D1, Kps C6, dst.)
 */
export function parseScoreHeader(rawHeader) {
    const clean = cleanStr(rawHeader).toLowerCase();
    if (!clean) return null;

    let type = null;
    if (/\b(kpt|kepentingan|imp|importance)\b/.test(clean) || /^kpt[_\s-]?/.test(clean)) {
        type = 'imp';
    } else if (/\b(kps|kepuasan|sat|satisfaction)\b/.test(clean) || /^kps[_\s-]?/.test(clean)) {
        type = 'sat';
    }
    if (!type) return null;

    const codeMatch = clean.match(/\b([abcd])\s*[-_.]?\s*(\d{1,2})\b/i)
        || clean.match(/(?:kpt|kps|imp|sat)[_\s-]*([abcd])(\d{1,2})\b/i);
    if (!codeMatch) return null;

    const code = `${codeMatch[1].toUpperCase()}${parseInt(codeMatch[2], 10)}`;
    return { type, code };
}

/**
 * Pindai baris 1–35 (index 0–34) untuk menemukan baris header tabel responden secara dinamis.
 * Tahan terhadap tabel tabulasi / merged cells di baris 1–24.
 */
export function detectSurveyHeaderRow(aoa) {
    if (!Array.isArray(aoa) || aoa.length === 0) return 0;

    const maxScan = Math.min(aoa.length, 35);
    let bestIdx = 0;
    let bestScore = -1;

    for (let i = 0; i < maxScan; i++) {
        const row = aoa[i] || [];
        let scoreColCount = 0;
        let metaHits = 0;

        row.forEach((cell) => {
            const raw = cleanStr(cell);
            if (!raw) return;
            if (parseScoreHeader(raw)) {
                scoreColCount++;
                return;
            }
            const norm = normalizeHeaderKey(raw);
            if (
                SURVEY_HEADER_ALIASES.nama_responden.includes(norm)
                || SURVEY_HEADER_ALIASES.nama_proyek.includes(norm)
                || SURVEY_HEADER_ALIASES.tanggal.includes(norm)
                || SURVEY_HEADER_ALIASES.instansi.includes(norm)
                || SURVEY_HEADER_ALIASES.kategori.includes(norm)
            ) {
                metaHits++;
            }
        });

        // Bobot tinggi jika baris memuat minimal 2 kolom skor Kpt/Kps atau kombinasi skor + metadata
        const totalScore = scoreColCount * 3 + metaHits * 2;
        if (scoreColCount >= 2 && totalScore > bestScore) {
            bestScore = totalScore;
            bestIdx = i;
        } else if (bestScore < 6 && metaHits >= 2 && totalScore > bestScore) {
            bestScore = totalScore;
            bestIdx = i;
        }
    }

    return bestIdx;
}

/**
 * Deteksi kolom tanggal tanpa header (kosong) yang berada di antara kolom "No" dan "Nama",
 * jika sel di bawahnya berisi tanggal / Excel serial date.
 */
function detectUnnamedDateColumn(aoa, headerIdx, normHeaders, namaIndices) {
    const noIdx = normHeaders.findIndex((h) => h === 'no' || h === 'nomor' || h === 'no_urut');
    const firstNamaIdx = namaIndices.length > 0 ? namaIndices[0] : -1;

    const candidateIndices = [];
    if (noIdx !== -1 && firstNamaIdx !== -1 && firstNamaIdx > noIdx + 1) {
        for (let c = noIdx + 1; c < firstNamaIdx; c++) {
            if (!normHeaders[c]) candidateIndices.push(c);
        }
    } else if (firstNamaIdx > 0 && !normHeaders[firstNamaIdx - 1]) {
        candidateIndices.push(firstNamaIdx - 1);
    }

    const sampleEnd = Math.min(aoa.length, headerIdx + 15);
    for (const c of candidateIndices) {
        let validDates = 0;
        for (let r = headerIdx + 1; r < sampleEnd; r++) {
            const cell = aoa[r]?.[c];
            if (cell === '' || cell === null || cell === undefined) continue;
            // Hindari angka kecil seperti nomor urut 1, 2, 3
            if (typeof cell === 'number' && cell < 20000) continue;
            const parsed = parseFlexibleDate(cell);
            if (parsed && parsed.precision === 'exact') {
                validDates++;
            }
        }
        if (validDates >= 1) {
            return c;
        }
    }

    return -1;
}

/**
 * Resolusi seluruh indeks kolom metadata (termasuk kolom ganda Nama/Proyek & fallback tanggal tanpa header)
 * serta peta kolom skor (termasuk deteksi skema lama D1-D4 dan C1-C6 / duplikat Kps C5).
 */
export function resolveSurveyColumns(aoa, headerIdx) {
    const rawHeaders = (aoa[headerIdx] || []).map((h) => cleanStr(h));
    const normHeaders = rawHeaders.map(normalizeHeaderKey);

    const findAllIndices = (aliasList) => {
        const matches = [];
        normHeaders.forEach((h, idx) => {
            if (h && aliasList.includes(h)) matches.push(idx);
        });
        return matches;
    };

    const findFirstIndex = (aliasList) => {
        const all = findAllIndices(aliasList);
        return all.length > 0 ? all[0] : -1;
    };

    const namaIndices = findAllIndices(SURVEY_HEADER_ALIASES.nama_responden);
    const proyekIndices = findAllIndices(SURVEY_HEADER_ALIASES.nama_proyek);
    let tanggalIdx = findFirstIndex(SURVEY_HEADER_ALIASES.tanggal);
    let usedUnnamedDateCol = false;

    if (tanggalIdx === -1) {
        const fallbackDateIdx = detectUnnamedDateColumn(aoa, headerIdx, normHeaders, namaIndices);
        if (fallbackDateIdx !== -1) {
            tanggalIdx = fallbackDateIdx;
            usedUnnamedDateCol = true;
        }
    }

    const colIdx = {
        tanggal: tanggalIdx,
        waktu: findFirstIndex(SURVEY_HEADER_ALIASES.waktu),
        tahun: findFirstIndex(SURVEY_HEADER_ALIASES.tahun),
        kode_qr: findFirstIndex(SURVEY_HEADER_ALIASES.kode_qr),
        kode_proyek: findFirstIndex(SURVEY_HEADER_ALIASES.kode_proyek),
        nama_proyek_list: proyekIndices,
        nama_responden_list: namaIndices,
        instansi: findFirstIndex(SURVEY_HEADER_ALIASES.instansi),
        bagian: findFirstIndex(SURVEY_HEADER_ALIASES.bagian),
        jabatan: findFirstIndex(SURVEY_HEADER_ALIASES.jabatan),
        personel_pendamping: findFirstIndex(SURVEY_HEADER_ALIASES.personel_pendamping),
        kategori: findFirstIndex(SURVEY_HEADER_ALIASES.kategori),
        alasan_rendah: findFirstIndex(SURVEY_HEADER_ALIASES.alasan_rendah),
        saran: findFirstIndex(SURVEY_HEADER_ALIASES.saran),
    };

    // Peta kolom skor (tangani typo duplikat "Kps C5" kedua -> "Kps C6")
    const scoreCols = [];
    let seenKpsC5 = false;
    let hasLegacyC6 = false;
    let hasLegacyD = false;

    rawHeaders.forEach((hdr, idx) => {
        const parsed = parseScoreHeader(hdr);
        if (!parsed) return;
        let code = parsed.code;
        if (parsed.type === 'sat' && code === 'C5') {
            if (seenKpsC5) {
                code = 'C6';
            }
            seenKpsC5 = true;
        }
        if (code === 'C6') hasLegacyC6 = true;
        if (/^D[1-4]$/.test(code)) hasLegacyD = true;

        scoreCols.push({ idx, type: parsed.type, code, rawHeader: hdr });
    });

    return {
        rawHeaders,
        normHeaders,
        colIdx,
        scoreCols,
        hasLegacyC6,
        hasLegacyD,
        usedUnnamedDateCol,
    };
}

/**
 * Pilih nama responden terbaik dari 1 atau beberapa kolom "Nama" (mis. Nama & Nama.1).
 * Jika semua kosong, kembalikan "NN (Anonim)".
 */
export function pickBestRespondentName(row, namaIndices) {
    const candidates = (namaIndices || [])
        .map((idx) => cleanStr(row[idx]))
        .filter((val) => val && !EMPTY_PLACEHOLDERS.has(val.toLowerCase()) && !/^\d+$/.test(val));

    if (candidates.length === 0) {
        return { name: FALLBACK_TEXT.ANONYMOUS_RESPONDENT, isAnonymous: true };
    }
    if (candidates.length === 1) {
        return { name: candidates[0], isAnonymous: false };
    }

    // Prioritaskan nama yang lebih rapi (bukan ALL CAPS jika ada Mixed Case, atau yang lebih lengkap)
    const isAllUpper = (s) => s === s.toUpperCase() && s !== s.toLowerCase();
    const sorted = candidates.slice().sort((a, b) => {
        const aUp = isAllUpper(a) ? 1 : 0;
        const bUp = isAllUpper(b) ? 1 : 0;
        if (aUp !== bUp) return aUp - bUp;
        return b.length - a.length;
    });
    return { name: sorted[0], isAnonymous: false };
}

/**
 * Pilih nama proyek terbaik dari 1 atau beberapa kolom "Proyek" (mis. Proyek panjang & Proyek ringkas).
 * Prioritaskan nama ringkas proyek agar konsisten dengan Master Proyek.
 */
export function pickBestProjectName(row, proyekIndices) {
    const candidates = (proyekIndices || [])
        .map((idx) => cleanStr(row[idx]))
        .filter((val) => val && !EMPTY_PLACEHOLDERS.has(val.toLowerCase()));

    if (candidates.length === 0) return '';
    if (candidates.length === 1) return candidates[0];

    // Jika ada 2 kolom Proyek (biasanya kolom ke-2 adalah nama ringkas proyek di sheet "All" LRS),
    // prioritaskan kandidat yang lebih ringkas (tidak terlalu panjang / bukan deskripsi kontrak penuh)
    const sorted = candidates.slice().sort((a, b) => a.length - b.length);
    return sorted[0];
}

/**
 * Deteksi apakah baris adalah baris total/rata-rata/rumus Excel (bukan baris responden).
 */
export function isSummaryOrFormulaRow(row, rawNama, rawProj) {
    const firstNonEmpty = row.find((c) => cleanStr(c) !== '');
    const probe = cleanStr(rawNama || rawProj || firstNonEmpty);
    return /^(total|rata[\s-]*rata|average|jumlah|csi|indeks|nilai\s+csi|predikat|grand\s+total|subtotal|skala|keterangan)$/i.test(probe);
}

/**
 * Tracker terstruktur untuk panel "Penyesuaian Otomatis Diterapkan" di UI Pratinjau.
 */
export function createAdjustmentTracker() {
    const buckets = new Map();

    const add = (code, label, severity = 'info', detail = '') => {
        if (!buckets.has(code)) {
            buckets.set(code, { code, label, severity, count: 0, details: [] });
        }
        const entry = buckets.get(code);
        entry.count++;
        if (detail && entry.details.length < 8) {
            entry.details.push(detail);
        }
    };

    const setSummary = (code, label, count, severity = 'info', details = []) => {
        if (count <= 0) return;
        buckets.set(code, { code, label, severity, count, details: details.slice(0, 8) });
    };

    const toArray = () => Array.from(buckets.values());

    return { add, setSummary, toArray };
}
