/**
 * KAWAN LRS — Parser & Validator Khusus Tab Import Survei
 * Mendukung 3 format otomatis:
 *  A. Template Resmi (sheet: Data_Survei, 54 kolom baku)
 *  B. File Rekap Multi-Sheet Lama LRS (sheet: All + pengayaan timestamp dari tab proyek + D1-D4->B8-B11 & C1-C6->C1-C5 + split multi-kategori)
 *  C. File Export Gabungan Sistem (sheet: Data Survei, round-trip compatible)
 */

import {
    ALL_INDICATOR_CODES,
    FALLBACK_TEXT,
    IMPORT_CATEGORIES,
    INDICATOR_TITLES,
    LEGACY_INDICATOR_MAP,
    STORAGE_KEYS,
    SURVEY_HEADER_ALIASES,
    normalizeHeaderKey,
} from './config.js';
import { createProjectNormalizer } from './projectNormalizer.js';
import { detectWorkbookFormat } from './workbookLoader.js';

function cleanStr(val) {
    if (val === null || val === undefined) return '';
    return String(val).trim();
}

/**
 * Konversi Excel serial number atau string tanggal menjadi { iso, year, precision }.
 */
export function parseFlexibleDate(dateVal, timeVal = '', yearFallback = '') {
    const rawDate = cleanStr(dateVal);
    const rawTime = cleanStr(timeVal);
    const rawYear = cleanStr(yearFallback);

    const applyTime = (y, m, d, hh = 9, mm = 0, ss = 0, precision = 'exact') => {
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
        // Simpan dengan offset WIB (+07:00) lalu konversi ke ISO agar konsisten lintas timezone
        const isoStr = `${y}-${pad(m)}-${pad(d)}T${pad(hour)}:${pad(min)}:${pad(sec)}+07:00`;
        const dt = new Date(isoStr);
        if (Number.isNaN(dt.getTime())) return null;
        return { iso: dt.toISOString(), year: Number(y), precision };
    };

    // 1. Excel serial number (mis. 45780 atau 45780.4236)
    if (typeof dateVal === 'number' && Number.isFinite(dateVal) && dateVal > 20000 && dateVal < 90000) {
        const utcDays = Math.floor(dateVal - 25569);
        const frac = dateVal - Math.floor(dateVal);
        const totalSecs = Math.round(frac * 86400);
        const d = new Date(utcDays * 86400 * 1000);
        const hh = Math.floor(totalSecs / 3600) % 24;
        const mm = Math.floor((totalSecs % 3600) / 60);
        const ss = totalSecs % 60;
        return applyTime(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), hh, mm, ss, 'exact');
    }

    if (rawDate) {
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

        // 3. DD/MM/YYYY atau DD-MM-YYYY (opsional jam)
        const dmyMatch = rawDate.match(/^(\d{1,2})[/\-](\d{1,2})[/\-](\d{4})(?:\s+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?)?/);
        if (dmyMatch) {
            const p1 = parseInt(dmyMatch[1], 10);
            const p2 = parseInt(dmyMatch[2], 10);
            const yr = parseInt(dmyMatch[3], 10);
            // Jika p2 > 12 maka format MM/DD/YYYY
            const day = p2 > 12 ? p2 : p1;
            const month = p2 > 12 ? p1 : p2;
            return applyTime(
                yr,
                month,
                day,
                dmyMatch[4] ? parseInt(dmyMatch[4], 10) : 9,
                dmyMatch[5] ? parseInt(dmyMatch[5], 10) : 0,
                dmyMatch[6] ? parseInt(dmyMatch[6], 10) : 0,
                'exact'
            );
        }

        // 4. Hanya tahun 4 digit di kolom tanggal
        const yrOnly = rawDate.match(/^(20\d{2})$/);
        if (yrOnly) {
            return applyTime(parseInt(yrOnly[1], 10), 1, 1, 9, 0, 0, 'year_only');
        }

        // 5. Fallback Date parser native
        const dt = new Date(rawDate);
        if (!Number.isNaN(dt.getTime())) {
            return { iso: dt.toISOString(), year: dt.getFullYear(), precision: 'exact' };
        }
    }

    // 6. Fallback dari kolom Tahun
    const yMatch = rawYear.match(/(20\d{2})/);
    if (yMatch) {
        return applyTime(parseInt(yMatch[1], 10), 1, 1, 9, 0, 0, 'year_only');
    }

    return null;
}

function parseScore(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(String(val).trim().replace(',', '.'));
    if (!Number.isFinite(n)) return NaN;
    const rounded = Math.round(n);
    if (rounded < 1 || rounded > 5) return NaN;
    return rounded;
}

/**
 * Deteksi header skor Kpt/Kps dari nama kolom (mendukung Kpt_A1, Kpt A1, Kepentingan A1, Kps D1, Kps C6, dst.)
 */
function parseScoreHeader(rawHeader) {
    const clean = cleanStr(rawHeader).toLowerCase().replace(/[\r\n]+/g, ' ');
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
 * Buat kunci duplikat survei: Nama_Responden + Nama_Proyek + Kategori + Skor + Tahun
 */
export function buildSurveyDuplicateKey(record) {
    const name = cleanStr(record.client_name).toLowerCase();
    const project = cleanStr(record.project_name).toLowerCase();
    const cat = cleanStr(record.category_id).toUpperCase();
    const dt = new Date(record.submitted_at || '');
    const year = Number.isNaN(dt.getTime()) ? '' : String(dt.getFullYear());
    const scoreSig = (Array.isArray(record.answers) ? record.answers : [])
        .slice()
        .sort((a, b) => String(a.question_id).localeCompare(String(b.question_id)))
        .map((a) => `${a.question_id}:${a.kepentingan || 0}/${a.kepuasan || 0}`)
        .join('|');
    return `${name}::${project}::${cat}::${scoreSig}::${year}`;
}

function getExistingSurveyDuplicateSet(existingSurveys = null) {
    let list = existingSurveys;
    if (!Array.isArray(list)) {
        list = [];
        if (typeof localStorage !== 'undefined') {
            try {
                const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.SURVEYS) || '[]');
                if (Array.isArray(parsed)) list = parsed;
            } catch (_) {
                list = [];
            }
        }
    }
    const set = new Set();
    list.forEach((s) => {
        if (s && typeof s === 'object') {
            set.add(buildSurveyDuplicateKey(s));
        }
    });
    return set;
}

/**
 * Parse catatan alasan skor rendah format "A1: alasan; B4: alasan" atau teks bebas
 */
function parseLowScoreReasonsMap(rawReasonText) {
    const map = {};
    const text = cleanStr(rawReasonText);
    if (!text) return map;

    const parts = text.split(/[;\n]+/);
    parts.forEach((part) => {
        const m = part.trim().match(/^([ABC]\d{1,2})\s*[:\-]\s*(.+)$/i);
        if (m) {
            map[m[1].toUpperCase()] = m[2].trim();
        }
    });
    return map;
}

/**
 * Ekstrak lookup timestamp dari sheet proyek pada File Rekap Multi-Sheet Lama LRS
 * (Header dinamis di baris 20–35, Timestamp di Kolom B, tangani bug typo duplikat Kps C5 ke-2 di col AV sebagai Kps C6).
 */
function extractLegacyProjectTimestamps(XLSX, workbook, projectSheets, normalizer) {
    const lookup = new Map();

    projectSheets.forEach((sheetName) => {
        const ws = workbook.Sheets[sheetName];
        if (!ws) return;
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });
        if (!rows.length) return;

        // Cari baris header dinamis (prioritas baris 20..35, fallback 0..35)
        let headerIdx = -1;
        for (let i = 0; i < Math.min(rows.length, 40); i++) {
            const norm = (rows[i] || []).map(normalizeHeaderKey);
            const hasTimestamp = norm.some((h) => h.includes('timestamp') || h === 'tanggal');
            const hasNama = norm.some((h) => h === 'nama' || h.includes('nama_responden'));
            if (hasTimestamp && hasNama) {
                headerIdx = i;
                break;
            }
        }
        if (headerIdx === -1) return;

        const headers = (rows[headerIdx] || []).map((h) => cleanStr(h));
        const normHeaders = headers.map(normalizeHeaderKey);

        // Tangani bug typo duplikat 'Kps C5' ke-2 (kolom AV = index 47) -> 'Kps C6'
        let seenKpsC5 = false;
        for (let c = 0; c < headers.length; c++) {
            const parsed = parseScoreHeader(headers[c]);
            if (parsed && parsed.type === 'sat' && parsed.code === 'C5') {
                if (seenKpsC5) {
                    headers[c] = 'Kps C6';
                }
                seenKpsC5 = true;
            }
        }

        const tsIdx = normHeaders.findIndex((h) => h.includes('timestamp') || h === 'tanggal');
        const namaIdx = normHeaders.findIndex((h) => h === 'nama' || h.includes('nama_responden'));
        const projIdx = normHeaders.findIndex((h) => h === 'proyek' || h.includes('nama_proyek'));

        // Normalisasi nama sheet sebagai petunjuk proyek
        const sheetProjHint = cleanStr(sheetName.replace(/^tab\s+/i, ''));

        for (let r = headerIdx + 1; r < rows.length; r++) {
            const row = rows[r] || [];
            const tsRaw = tsIdx !== -1 ? row[tsIdx] : row[1]; // Kolom B default
            const parsedDate = parseFlexibleDate(tsRaw);
            if (!parsedDate) continue;

            const respondent = cleanStr(namaIdx !== -1 ? row[namaIdx] : '').toLowerCase();
            const projNameRaw = projIdx !== -1 && cleanStr(row[projIdx]) ? cleanStr(row[projIdx]) : sheetProjHint;
            const normProj = normalizer.normalize(projNameRaw).project_name.toLowerCase();

            if (respondent) {
                lookup.set(`${respondent}::${normProj}`, parsedDate);
                if (!lookup.has(`${respondent}::*`)) {
                    lookup.set(`${respondent}::*`, parsedDate);
                }
            }
        }
    });

    return lookup;
}

/**
 * Bangun 1..3 record survei (split multi-kategori) dari 1 baris Excel yang sudah dipetakan.
 */
function buildSurveyRecordsFromRow(rowMeta, rawScores, rowNumber, warnings, errors) {
    // Terapkan transformasi indikator historis: D1..D4 -> B8..B11 dan C1..C6 -> C1..C5
    const mapped = {};
    const c5Collector = { imp: [], sat: [] };

    Object.entries(rawScores).forEach(([origCode, pair]) => {
        const targetCode = LEGACY_INDICATOR_MAP[origCode] || origCode;
        if (!ALL_INDICATOR_CODES.includes(targetCode)) return;

        if (origCode === 'C5' || origCode === 'C6') {
            if (Number.isInteger(pair.imp)) c5Collector.imp.push(pair.imp);
            if (Number.isInteger(pair.sat)) c5Collector.sat.push(pair.sat);
            return;
        }

        if (!mapped[targetCode]) {
            mapped[targetCode] = { imp: null, sat: null };
        }
        if (Number.isInteger(pair.imp)) mapped[targetCode].imp = pair.imp;
        if (Number.isInteger(pair.sat)) mapped[targetCode].sat = pair.sat;
    });

    if (c5Collector.imp.length > 0 || c5Collector.sat.length > 0) {
        const avgRound = (arr) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null);
        mapped.C5 = {
            imp: avgRound(c5Collector.imp),
            sat: avgRound(c5Collector.sat),
        };
    }

    // Tentukan kategori mana saja yang memiliki skor terisi
    const declaredCat = cleanStr(rowMeta.kategori).toUpperCase().slice(0, 1);
    const activeCategories = [];

    ['A', 'B', 'C'].forEach((catCode) => {
        const hasAny = IMPORT_CATEGORIES[catCode].indicators.some((code) => {
            const pair = mapped[code];
            return pair && (Number.isInteger(pair.imp) || Number.isInteger(pair.sat));
        });
        if (hasAny) {
            activeCategories.push(catCode);
        }
    });

    if (activeCategories.length === 0) {
        errors.push({
            row: rowNumber,
            reason: 'Tidak ditemukan skor Kepentingan/Kepuasan (1–5) pada kategori A, B, maupun C.',
        });
        return [];
    }

    // Jika template mendeklarasikan 1 kategori eksplisit (A/B/C), validasi nilainya
    if (declaredCat && !['A', 'B', 'C'].includes(declaredCat)) {
        errors.push({
            row: rowNumber,
            reason: `Kategori survei tidak valid ("${rowMeta.kategori}"). Harus A, B, atau C.`,
        });
        return [];
    }

    const categoriesToEmit = (declaredCat && activeCategories.includes(declaredCat) && activeCategories.length === 1)
        ? [declaredCat]
        : activeCategories;

    const reasonsMap = parseLowScoreReasonsMap(rowMeta.alasan_rendah);
    const generalReasonText = cleanStr(rowMeta.alasan_rendah);
    const groupId = `GRP-${rowMeta.dateInfo.year}-${String(rowNumber).padStart(4, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const roleParts = [rowMeta.jabatan, rowMeta.bagian, rowMeta.instansi].filter(Boolean);
    const clientRole = roleParts.join(' · ') || 'Responden Survei';

    const emitted = [];

    categoriesToEmit.forEach((catCode) => {
        const catInfo = IMPORT_CATEGORIES[catCode];
        const answers = [];
        let missingReasonCount = 0;

        catInfo.indicators.forEach((indCode) => {
            const pair = mapped[indCode];
            if (!pair || (!Number.isInteger(pair.imp) && !Number.isInteger(pair.sat))) return;

            const imp = Number.isInteger(pair.imp) ? pair.imp : pair.sat;
            const sat = Number.isInteger(pair.sat) ? pair.sat : pair.imp;

            const ans = {
                question_id: indCode,
                category: catInfo.name,
                kepentingan: imp,
                kepuasan: sat,
            };

            if (sat < 4) {
                const specificReason = reasonsMap[indCode] || (Object.keys(reasonsMap).length === 0 ? generalReasonText : '');
                if (specificReason) {
                    ans.reason = specificReason;
                } else {
                    ans.reason = FALLBACK_TEXT.HISTORICAL_LOW_SCORE_REASON;
                    missingReasonCount++;
                }
            }

            answers.push(ans);
        });

        if (answers.length === 0) return;

        if (missingReasonCount > 0) {
            warnings.push({
                row: rowNumber,
                category: catCode,
                reason: `${missingReasonCount} indikator skor < 4 tanpa alasan tertulis; diisi fallback "${FALLBACK_TEXT.HISTORICAL_LOW_SCORE_REASON}".`,
            });
        }

        const dateCompact = rowMeta.dateInfo.iso.slice(0, 10).replace(/-/g, '');
        const randSuffix = Math.floor(1000 + Math.random() * 9000);

        emitted.push({
            reference_no: `SRV-${dateCompact}-${catCode}${randSuffix}`,
            respondent_id: `IMP-${dateCompact}-${String(rowNumber).padStart(3, '0')}`,
            respondent_group_id: groupId,
            client_name: rowMeta.nama_responden || FALLBACK_TEXT.ANONYMOUS_RESPONDENT,
            client_role: clientRole,
            client_company: rowMeta.instansi || '',
            client_department: rowMeta.bagian || '',
            client_position: rowMeta.jabatan || '',
            survey_source: rowMeta.project.is_general ? 'general' : 'contract',
            qr_code: rowMeta.kode_qr || (rowMeta.project.is_general ? 'QR-GENERAL' : ''),
            project_code: rowMeta.project.project_code,
            project_name: rowMeta.project.project_name,
            category_id: catCode,
            category_name: catInfo.name,
            accompanying_personnel: rowMeta.project.is_general ? 'Layanan Umum LRS' : FALLBACK_TEXT.DEFAULT_PERSONNEL,
            personnel_wa_status: 'Terkirim',
            submitted_at: rowMeta.dateInfo.iso,
            date_precision: rowMeta.dateInfo.precision,
            attachment_name: null,
            general_notes: rowMeta.saran || '',
            is_read: true,
            answers,
        });
    });

    return emitted;
}

/**
 * Parse workbook menjadi daftar record survei siap pratinjau & commit.
 * @param {object} XLSX
 * @param {object} workbook
 * @param {object} options { includeCancelled?: boolean, existingSurveys?: Array }
 */
export function parseSurveyWorkbook(XLSX, workbook, options = {}) {
    const detection = detectWorkbookFormat(workbook, 'survey');
    const normalizer = createProjectNormalizer(XLSX, workbook, detection.monitoringSheet);
    const existingKeys = getExistingSurveyDuplicateSet(options.existingSurveys);
    const seenInFile = new Set();

    const errors = [];
    const warnings = [];
    const validRecords = [];
    const skippedDuplicates = [];
    let totalSourceRows = 0;

    if (!detection.primarySheet || !workbook.Sheets[detection.primarySheet]) {
        return {
            detection,
            totalSourceRows: 0,
            validRecords: [],
            breakdown: { A: 0, B: 0, C: 0 },
            skippedDuplicates: [],
            warnings: [],
            errors: [{ row: 0, reason: 'Tidak ditemukan sheet data survei yang valid pada file.' }],
        };
    }

    // Jika file rekap multi-sheet lama LRS, bangun indeks timestamp dari tab proyek
    const projectSheetsToScan = [...detection.projectSheets];
    if (options.includeCancelled && detection.cancelSheets.length > 0) {
        projectSheetsToScan.push(...detection.cancelSheets);
    }
    const legacyTimestampMap = detection.format === 'legacy_lrs'
        ? extractLegacyProjectTimestamps(XLSX, workbook, projectSheetsToScan, normalizer)
        : new Map();

    const ws = workbook.Sheets[detection.primarySheet];
    const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });

    // Temukan baris header (baris 0 untuk template/export, atau cari baris header pada file lama)
    let headerIdx = 0;
    if (detection.format === 'legacy_lrs' || detection.format === 'generic') {
        for (let i = 0; i < Math.min(aoa.length, 35); i++) {
            const row = aoa[i] || [];
            const scoreCols = row.filter((c) => parseScoreHeader(c) !== null).length;
            if (scoreCols >= 3) {
                headerIdx = i;
                break;
            }
        }
    }

    const rawHeaders = (aoa[headerIdx] || []).map((h) => cleanStr(h));
    const normHeaders = rawHeaders.map(normalizeHeaderKey);

    // Cari index kolom metadata (untuk file lama LRS, prioritaskan kolom Nama ke-2 & Proyek ke-2 bila duplikat)
    const findColIndex = (aliasList, preferSecond = false) => {
        const matches = [];
        normHeaders.forEach((h, idx) => {
            if (aliasList.includes(h)) matches.push(idx);
        });
        if (matches.length === 0) return -1;
        if (preferSecond && matches.length >= 2) return matches[1];
        return matches[0];
    };

    const isLegacy = detection.format === 'legacy_lrs';
    const colIdx = {
        tanggal: findColIndex(SURVEY_HEADER_ALIASES.tanggal),
        waktu: findColIndex(SURVEY_HEADER_ALIASES.waktu),
        tahun: findColIndex(SURVEY_HEADER_ALIASES.tahun),
        kode_qr: findColIndex(SURVEY_HEADER_ALIASES.kode_qr),
        kode_proyek: findColIndex(SURVEY_HEADER_ALIASES.kode_proyek),
        nama_proyek: findColIndex(SURVEY_HEADER_ALIASES.nama_proyek, isLegacy),
        nama_responden: findColIndex(SURVEY_HEADER_ALIASES.nama_responden, isLegacy),
        instansi: findColIndex(SURVEY_HEADER_ALIASES.instansi),
        bagian: findColIndex(SURVEY_HEADER_ALIASES.bagian),
        jabatan: findColIndex(SURVEY_HEADER_ALIASES.jabatan),
        kategori: findColIndex(SURVEY_HEADER_ALIASES.kategori),
        alasan_rendah: findColIndex(SURVEY_HEADER_ALIASES.alasan_rendah),
        saran: findColIndex(SURVEY_HEADER_ALIASES.saran),
    };

    // Peta kolom skor (tangani juga typo duplikat Kps C5 ke-2 -> Kps C6)
    const scoreCols = [];
    let seenKpsC5 = false;
    rawHeaders.forEach((hdr, idx) => {
        const parsed = parseScoreHeader(hdr);
        if (!parsed) return;
        let code = parsed.code;
        if (parsed.type === 'sat' && code === 'C5') {
            if (seenKpsC5) code = 'C6';
            seenKpsC5 = true;
        }
        scoreCols.push({ idx, type: parsed.type, code });
    });

    // Iterasi setiap baris data
    for (let r = headerIdx + 1; r < aoa.length; r++) {
        const row = aoa[r] || [];
        const hasAnyContent = row.some((cell) => cleanStr(cell) !== '');
        if (!hasAnyContent) continue;

        const excelRowNum = r + 1;
        totalSourceRows++;

        const getVal = (idx) => (idx !== -1 && idx < row.length ? row[idx] : '');
        const rawNama = cleanStr(getVal(colIdx.nama_responden));
        const rawProj = cleanStr(getVal(colIdx.nama_proyek));
        const rawCode = cleanStr(getVal(colIdx.kode_proyek));

        // Pada file lama, jika baris adalah baris subtotal/rata-rata, lewati
        if (isLegacy && /^(total|rata[\s-]*rata|average|jumlah|csi)/i.test(rawNama || rawProj)) {
            totalSourceRows--;
            continue;
        }

        // Normalisasi proyek
        const project = normalizer.normalize(rawProj, rawCode);

        // Jika bukan includeCancelled dan proyek berasal dari AP (cancel), lewati
        if (isLegacy && !options.includeCancelled && /\bcancel\b/i.test(rawProj)) {
            continue;
        }

        // Parsing & pengayaan tanggal
        let dateInfo = parseFlexibleDate(
            getVal(colIdx.tanggal),
            getVal(colIdx.waktu),
            getVal(colIdx.tahun)
        );

        if (isLegacy && (!dateInfo || dateInfo.precision === 'year_only') && rawNama) {
            const enriched = legacyTimestampMap.get(`${rawNama.toLowerCase()}::${project.project_name.toLowerCase()}`)
                || legacyTimestampMap.get(`${rawNama.toLowerCase()}::*`);
            if (enriched) {
                dateInfo = enriched;
            }
        }

        if (!dateInfo) {
            errors.push({
                row: excelRowNum,
                reason: 'Tanggal survei / Tahun tidak valid atau kosong.',
            });
            continue;
        }

        // Kumpulkan skor dari seluruh kolom skor
        const rawScores = {};
        let hasInvalidScore = false;
        let invalidScoreDetail = '';

        for (const sc of scoreCols) {
            const cellVal = row[sc.idx];
            if (cellVal === '' || cellVal === null || cellVal === undefined) continue;
            const parsedVal = parseScore(cellVal);
            if (Number.isNaN(parsedVal)) {
                hasInvalidScore = true;
                invalidScoreDetail = `${sc.type === 'imp' ? 'Kpt' : 'Kps'}_${sc.code}="${cellVal}"`;
                break;
            }
            if (!rawScores[sc.code]) rawScores[sc.code] = { imp: null, sat: null };
            rawScores[sc.code][sc.type] = parsedVal;
        }

        if (hasInvalidScore) {
            errors.push({
                row: excelRowNum,
                reason: `Skor di luar rentang 1–5 (${invalidScoreDetail}).`,
            });
            continue;
        }

        const rowMeta = {
            dateInfo,
            kode_qr: cleanStr(getVal(colIdx.kode_qr)),
            project,
            nama_responden: rawNama || FALLBACK_TEXT.ANONYMOUS_RESPONDENT,
            instansi: cleanStr(getVal(colIdx.instansi)),
            bagian: cleanStr(getVal(colIdx.bagian)),
            jabatan: cleanStr(getVal(colIdx.jabatan)),
            kategori: cleanStr(getVal(colIdx.kategori)),
            alasan_rendah: cleanStr(getVal(colIdx.alasan_rendah)),
            saran: cleanStr(getVal(colIdx.saran)),
        };

        const emitted = buildSurveyRecordsFromRow(rowMeta, rawScores, excelRowNum, warnings, errors);
        emitted.forEach((rec) => {
            const dupKey = buildSurveyDuplicateKey(rec);
            if (existingKeys.has(dupKey) || seenInFile.has(dupKey)) {
                skippedDuplicates.push({
                    row: excelRowNum,
                    client_name: rec.client_name,
                    project_name: rec.project_name,
                    category_id: rec.category_id,
                });
            } else {
                seenInFile.add(dupKey);
                validRecords.push(rec);
            }
        });
    }

    const breakdown = {
        A: validRecords.filter((r) => r.category_id === 'A').length,
        B: validRecords.filter((r) => r.category_id === 'B').length,
        C: validRecords.filter((r) => r.category_id === 'C').length,
    };

    return {
        detection,
        totalSourceRows,
        validRecords,
        breakdown,
        skippedDuplicates,
        warnings,
        errors,
        knownProjects: normalizer.getAllKnownProjects(),
    };
}
