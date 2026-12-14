/**
 * KAWAN LRS — Parser & Validator Cerdas Tab Import Survei
 * Menggunakan helper modular:
 *  - surveySanitizer.js (deteksi header dinamis, tanggal fleksibel, sanitasi skor, kolom ganda)
 *  - surveyCategoryDetector.js (pemetaan D1-D4->B8-B11 & C6->C5, auto-detect kategori, auto-split multi-kategori)
 *  - projectNormalizer.js (pencocokan nama proyek case-insensitive & Master Proyek)
 */

import {
    FALLBACK_TEXT,
    IMPORT_CATEGORIES,
    STORAGE_KEYS,
    normalizeHeaderKey,
} from './config.js';
import { createProjectNormalizer } from './projectNormalizer.js';
import {
    buildCategoryAnswers,
    detectRowCategories,
    mapRawScoresToSystem,
    parseLowScoreReasonsMap,
} from './surveyCategoryDetector.js';
import {
    cleanStr,
    createAdjustmentTracker,
    detectSurveyHeaderRow,
    isSummaryOrFormulaRow,
    parseFlexibleDate,
    parseScoreHeader,
    pickBestProjectName,
    pickBestRespondentName,
    resolveSurveyColumns,
    sanitizeScoreValue,
} from './surveySanitizer.js';
import { detectWorkbookFormat } from './workbookLoader.js';

// Re-export parseFlexibleDate agar modul lain (mis. complaintParser.js) tetap konsisten
export { parseFlexibleDate };

/**
 * Kunci deduplikasi per kombinasi (Responden + Proyek + Tanggal YYYY-MM-DD + Kategori)
 * agar record hasil pecahan multi-kategori tidak dianggap duplikat satu sama lain.
 */
export function buildSurveyDuplicateKey(record) {
    const name = cleanStr(record.client_name).toLowerCase();
    const project = cleanStr(record.project_name).toLowerCase();
    const cat = cleanStr(record.category_id).toUpperCase();
    const dateKey = cleanStr(record.submitted_at).slice(0, 10);
    return `${name}::${project}::${dateKey}::${cat}`;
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
 * Ekstrak lookup timestamp dari sheet proyek pada File Rekap Multi-Sheet Lama LRS
 * (Header dinamis di baris 1–35, Timestamp di kolom tanggal/kolom B).
 */
function extractLegacyProjectTimestamps(XLSX, workbook, projectSheets, normalizer) {
    const lookup = new Map();

    projectSheets.forEach((sheetName) => {
        const ws = workbook.Sheets[sheetName];
        if (!ws) return;
        const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });
        if (!rows.length) return;

        let headerIdx = -1;
        for (let i = 0; i < Math.min(rows.length, 40); i++) {
            const norm = (rows[i] || []).map(normalizeHeaderKey);
            const hasTimestamp = norm.some((h) => h.includes('timestamp') || h === 'tanggal' || h === 'tanggal_survei');
            const hasNama = norm.some((h) => h === 'nama' || h.includes('nama_responden'));
            if (hasTimestamp && hasNama) {
                headerIdx = i;
                break;
            }
        }
        if (headerIdx === -1) return;

        const headers = (rows[headerIdx] || []).map((h) => cleanStr(h));
        const normHeaders = headers.map(normalizeHeaderKey);

        // Tangani bug typo duplikat 'Kps C5' ke-2 -> 'Kps C6'
        let seenKpsC5 = false;
        for (let c = 0; c < headers.length; c++) {
            const parsed = parseScoreHeader(headers[c]);
            if (parsed && parsed.type === 'sat' && parsed.code === 'C5') {
                if (seenKpsC5) headers[c] = 'Kps C6';
                seenKpsC5 = true;
            }
        }

        const tsIdx = normHeaders.findIndex((h) => h.includes('timestamp') || h === 'tanggal' || h === 'tanggal_survei');
        const namaIdx = normHeaders.findIndex((h) => h === 'nama' || h.includes('nama_responden'));
        const projIdx = normHeaders.findIndex((h) => h === 'proyek' || h.includes('nama_proyek'));
        const sheetProjHint = cleanStr(sheetName.replace(/^tab\s+/i, ''));

        for (let r = headerIdx + 1; r < rows.length; r++) {
            const row = rows[r] || [];
            const tsRaw = tsIdx !== -1 ? row[tsIdx] : row[1];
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
 * Tentukan tanggal fallback dominan dari baris-baris yang punya tanggal/tahun di file yang sama,
 * atau default ke 1 Januari tahun berjalan bila seluruh file tanpa tanggal.
 */
function resolveDominantDateFallback(preparedRows) {
    const yearFreq = new Map();
    let bestYear = null;
    let bestCount = 0;

    preparedRows.forEach((item) => {
        if (item.dateInfo && Number.isInteger(item.dateInfo.year)) {
            const next = (yearFreq.get(item.dateInfo.year) || 0) + 1;
            yearFreq.set(item.dateInfo.year, next);
            if (next > bestCount) {
                bestCount = next;
                bestYear = item.dateInfo.year;
            }
        }
    });

    if (bestYear !== null) {
        return {
            dateInfo: parseFlexibleDate(`${bestYear}-01-01`),
            sourceLabel: `tahun dominan ${bestYear}`,
        };
    }

    const currentYear = new Date().getFullYear();
    return {
        dateInfo: parseFlexibleDate(`${currentYear}-01-01`),
        sourceLabel: `default ${currentYear}-01-01 (tahun berjalan)`,
    };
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
    const tracker = createAdjustmentTracker();

    const errors = [];
    const warnings = [];
    const validRecords = [];
    const skippedDuplicates = [];
    let totalSourceRows = 0;
    let splitRowCount = 0;

    if (!detection.primarySheet || !workbook.Sheets[detection.primarySheet]) {
        return {
            detection,
            totalSourceRows: 0,
            splitRowCount: 0,
            validRecords: [],
            breakdown: { A: 0, B: 0, C: 0 },
            skippedDuplicates: [],
            warnings: [],
            adjustments: [],
            errors: [{ row: 0, reason: 'Tidak ditemukan sheet data survei yang valid pada file.' }],
            knownProjects: normalizer.getAllKnownProjects(),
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

    // 1. Deteksi baris header secara dinamis (pindai baris 1–35)
    const headerIdx = detectSurveyHeaderRow(aoa);
    if (headerIdx > 0) {
        tracker.setSummary(
            'header_row_detected',
            `Baris header tabel terdeteksi otomatis di Baris ${headerIdx + 1} (baris tabulasi di atasnya dilewati)`,
            1,
            'info'
        );
    }

    // 2. Resolusi kolom metadata & skor
    const resolved = resolveSurveyColumns(aoa, headerIdx);
    const { colIdx, scoreCols, hasLegacyC6, usedUnnamedDateCol } = resolved;

    if (usedUnnamedDateCol) {
        tracker.setSummary(
            'date_unnamed_col',
            'Kolom tanggal tanpa header antara "No" dan "Nama" terdeteksi otomatis',
            1,
            'info'
        );
    }

    // 3. Pass 1: Kumpulkan kandidat baris & parse tanggal untuk menghitung tahun dominan file
    const preparedRows = [];
    const isLegacy = detection.format === 'legacy_lrs';

    for (let r = headerIdx + 1; r < aoa.length; r++) {
        const row = aoa[r] || [];
        const hasAnyContent = row.some((cell) => cleanStr(cell) !== '');
        if (!hasAnyContent) continue;

        const excelRowNum = r + 1;
        const getVal = (idx) => (idx !== -1 && idx < row.length ? row[idx] : '');

        const { name: resolvedName, isAnonymous } = pickBestRespondentName(row, colIdx.nama_responden_list);
        const rawProj = pickBestProjectName(row, colIdx.nama_proyek_list);
        const rawCode = cleanStr(getVal(colIdx.kode_proyek));

        // Lewati baris total / rata-rata / rumus Excel secara bersih
        if (isSummaryOrFormulaRow(row, isAnonymous ? '' : resolvedName, rawProj)) {
            continue;
        }

        // Jika proyek berasal dari AP (cancel) dan opsi tidak dicentang, lewati
        if (isLegacy && !options.includeCancelled && /\bcancel\b/i.test(rawProj)) {
            continue;
        }

        const project = normalizer.normalize(rawProj, rawCode);

        let dateInfo = parseFlexibleDate(
            getVal(colIdx.tanggal),
            getVal(colIdx.waktu),
            getVal(colIdx.tahun)
        );

        if (isLegacy && (!dateInfo || dateInfo.precision === 'year_only') && !isAnonymous) {
            const enriched = legacyTimestampMap.get(`${resolvedName.toLowerCase()}::${project.project_name.toLowerCase()}`)
                || legacyTimestampMap.get(`${resolvedName.toLowerCase()}::*`);
            if (enriched) {
                dateInfo = enriched;
            }
        }

        preparedRows.push({
            row,
            excelRowNum,
            resolvedName,
            isAnonymous,
            project,
            dateInfo,
        });
    }

    const dominantFallback = resolveDominantDateFallback(preparedRows);

    // 4. Pass 2: Sanitasi skor, deteksi kategori otomatis, & pemecahan multi-kategori
    let countDToB = 0;
    let countC6ToC5 = 0;
    let countAutoCat = 0;
    let countOverriddenCat = 0;
    let countDateFallback = 0;
    let countDateYearOnly = 0;
    let countScoreSanitized = 0;
    let countPartialPairs = 0;
    let countDefaultLowReason = 0;
    let countAnonymous = 0;
    const overrideDetails = [];
    const sanitizeDetails = [];
    const partialDetails = [];

    preparedRows.forEach((item) => {
        const { row, excelRowNum, resolvedName, isAnonymous, project } = item;
        const getVal = (idx) => (idx !== -1 && idx < row.length ? row[idx] : '');

        totalSourceRows++;

        // Sanitasi seluruh sel skor
        const rawScores = {};
        let hasAnyValidScore = false;

        scoreCols.forEach((sc) => {
            const cellVal = row[sc.idx];
            const res = sanitizeScoreValue(cellVal);

            if (res.status === 'clamped') {
                countScoreSanitized++;
                if (sanitizeDetails.length < 6) {
                    sanitizeDetails.push(`Baris ${excelRowNum}: ${sc.type === 'imp' ? 'Kpt' : 'Kps'} ${sc.code} "${res.raw}" → ${res.value}`);
                }
            } else if (res.status === 'ignored_zero') {
                countScoreSanitized++;
                if (sanitizeDetails.length < 6) {
                    sanitizeDetails.push(`Baris ${excelRowNum}: ${sc.type === 'imp' ? 'Kpt' : 'Kps'} ${sc.code} bernilai 0 diabaikan sebagai kosong`);
                }
            }

            if (res.value !== null) {
                hasAnyValidScore = true;
                if (!rawScores[sc.code]) rawScores[sc.code] = { imp: null, sat: null };
                rawScores[sc.code][sc.type] = res.value;
            }
        });

        // Tolak HANYA jika baris benar-benar tidak memiliki 1 pun skor indikator valid (1–5)
        if (!hasAnyValidScore) {
            errors.push({
                row: excelRowNum,
                reason: 'Baris tidak memiliki skor indikator valid (1–5) pada kategori A, B, maupun C.',
            });
            return;
        }

        // Pemetaan skor sistem (D1-D4 -> B8-B11, C6 -> C5 & abaikan C5 lama jika skema C1-C6)
        const { mapped, usedDToB, usedC6ToC5 } = mapRawScoresToSystem(rawScores, { hasLegacyC6 });
        if (usedDToB) countDToB++;
        if (usedC6ToC5) countC6ToC5++;

        // Deteksi kategori otomatis dari skor aktual (kolom Kategori opsional)
        const rawKategori = cleanStr(getVal(colIdx.kategori));
        const catResult = detectRowCategories(mapped, rawKategori);

        if (catResult.categories.length === 0) {
            errors.push({
                row: excelRowNum,
                reason: 'Baris tidak memiliki skor indikator valid (1–5) pada kategori A, B, maupun C.',
            });
            return;
        }

        if (catResult.wasAutoDetected) countAutoCat++;
        if (catResult.wasOverridden) {
            countOverriddenCat++;
            if (overrideDetails.length < 6) {
                overrideDetails.push(`Baris ${excelRowNum}: "${rawKategori}" disesuaikan menjadi ${catResult.categories.join(' + ')}`);
            }
        }
        if (catResult.wasSplit) splitRowCount++;

        // Normalisasi tanggal (gunakan fallback dominan file bila kosong)
        let dateInfo = item.dateInfo;
        if (!dateInfo) {
            dateInfo = dominantFallback.dateInfo;
            countDateFallback++;
        } else if (dateInfo.precision === 'year_only') {
            countDateYearOnly++;
        }

        if (isAnonymous) countAnonymous++;

        const instansi = cleanStr(getVal(colIdx.instansi));
        const bagian = cleanStr(getVal(colIdx.bagian));
        const jabatan = cleanStr(getVal(colIdx.jabatan));
        const personelPendamping = cleanStr(getVal(colIdx.personel_pendamping));
        const alasanRendah = cleanStr(getVal(colIdx.alasan_rendah));
        const saran = cleanStr(getVal(colIdx.saran));

        const reasonsMap = parseLowScoreReasonsMap(alasanRendah);
        const groupId = `GRP-${dateInfo.year}-${String(excelRowNum).padStart(4, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        const roleParts = [jabatan, bagian, instansi].filter(Boolean);
        const clientRole = roleParts.join(' · ') || 'Responden Survei';
        const dateCompact = dateInfo.iso.slice(0, 10).replace(/-/g, '');

        // Emit 1 record per kategori aktif (Auto-Split)
        catResult.categories.forEach((catCode) => {
            const catInfo = IMPORT_CATEGORIES[catCode];
            const { answers, partialAnswers, defaultLowScoreReasonCount } = buildCategoryAnswers(
                catCode,
                mapped,
                reasonsMap,
                alasanRendah
            );

            if (partialAnswers.length > 0) {
                countPartialPairs += partialAnswers.length;
                if (partialDetails.length < 6) {
                    const codes = partialAnswers.map((p) => p.question_id).join(', ');
                    partialDetails.push(`Baris ${excelRowNum} (Kat ${catCode}): pasangan parsial ${codes} tidak diikutkan di CSI`);
                }
            }

            if (defaultLowScoreReasonCount > 0) {
                countDefaultLowReason++;
            }

            const randSuffix = Math.floor(1000 + Math.random() * 9000);
            const record = {
                reference_no: `SRV-${dateCompact}-${catCode}${String(excelRowNum).padStart(3, '0')}-${randSuffix}`,
                respondent_id: `IMP-${dateCompact}-${String(excelRowNum).padStart(3, '0')}-${catCode}`,
                respondent_group_id: groupId,
                split_from_row: catResult.wasSplit ? excelRowNum : null,
                client_name: resolvedName,
                client_role: clientRole,
                client_company: instansi,
                client_department: bagian,
                client_position: jabatan,
                survey_source: project.is_general ? 'general' : 'contract',
                qr_code: cleanStr(getVal(colIdx.kode_qr)) || (project.is_general ? 'QR-GENERAL' : ''),
                project_code: project.project_code,
                project_name: project.project_name,
                category_id: catCode,
                category_name: catInfo.name,
                accompanying_personnel: personelPendamping || (project.is_general ? 'Layanan Umum LRS' : FALLBACK_TEXT.DEFAULT_PERSONNEL),
                personnel_wa_status: 'Terkirim',
                submitted_at: dateInfo.iso,
                date_precision: dateInfo.precision,
                attachment_name: null,
                general_notes: saran,
                is_read: true,
                answers,
                ...(partialAnswers.length > 0 ? { partial_answers: partialAnswers } : {}),
            };

            const dupKey = buildSurveyDuplicateKey(record);
            if (existingKeys.has(dupKey) || seenInFile.has(dupKey)) {
                skippedDuplicates.push({
                    row: excelRowNum,
                    client_name: record.client_name,
                    project_name: record.project_name,
                    category_id: record.category_id,
                });
            } else {
                seenInFile.add(dupKey);
                validRecords.push(record);
            }
        });
    });

    // 5. Susun ringkasan "Penyesuaian Otomatis Diterapkan"
    if (countDToB > 0) {
        tracker.setSummary('d_to_b_mapped', `${countDToB} baris dipetakan otomatis D1–D4 → B8–B11 (K3L)`, countDToB, 'info');
    }
    if (countC6ToC5 > 0) {
        tracker.setSummary('c6_to_c5_mapped', `${countC6ToC5} baris skema lama C1–C6 dipetakan C6 → C5 (C5 lama dilewati)`, countC6ToC5, 'info');
    }
    if (splitRowCount > 0) {
        tracker.setSummary('auto_split', `${splitRowCount} baris multi-kategori dipecah otomatis menjadi record terpisah per kategori`, splitRowCount, 'info');
    }
    if (countAutoCat > 0) {
        tracker.setSummary('category_auto_detected', `${countAutoCat} baris dideteksi kategorinya otomatis dari kolom skor Kpt/Kps`, countAutoCat, 'info');
    }
    if (countOverriddenCat > 0) {
        tracker.setSummary('category_overridden', `${countOverriddenCat} baris disesuaikan kategorinya mengikuti skor aktual`, countOverriddenCat, 'warning', overrideDetails);
    }
    if (countDateFallback > 0) {
        tracker.setSummary('date_fallback', `${countDateFallback} baris tanpa tanggal disesuaikan ke ${dominantFallback.sourceLabel}`, countDateFallback, 'warning');
    }
    if (countDateYearOnly > 0) {
        tracker.setSummary('date_year_only', `${countDateYearOnly} baris berformat tahun saja dinormalisasi menjadi tanggal 1 Januari`, countDateYearOnly, 'info');
    }
    if (countScoreSanitized > 0) {
        tracker.setSummary('score_sanitized', `${countScoreSanitized} nilai skor tidak standar (0 / di luar 1–5) disanitasi otomatis`, countScoreSanitized, 'warning', sanitizeDetails);
    }
    if (countPartialPairs > 0) {
        tracker.setSummary('partial_score_pair', `${countPartialPairs} indikator dengan pasangan Kpt/Kps tidak lengkap disimpan terpisah (hanya pasangan lengkap dihitung di CSI)`, countPartialPairs, 'warning', partialDetails);
    }
    if (countDefaultLowReason > 0) {
        tracker.setSummary('low_score_default_reason', `${countDefaultLowReason} record dengan skor < 4 tanpa alasan diisi catatan default "${FALLBACK_TEXT.HISTORICAL_LOW_SCORE_REASON}"`, countDefaultLowReason, 'info');
    }
    if (countAnonymous > 0) {
        tracker.setSummary('anonymous_name', `${countAnonymous} baris tanpa nama responden diisi otomatis "${FALLBACK_TEXT.ANONYMOUS_RESPONDENT}"`, countAnonymous, 'info');
    }

    const adjustments = tracker.toArray();

    // Pertahankan `warnings` untuk kompatibilitas mundur dengan komponen/pengguna lama
    adjustments
        .filter((a) => a.severity === 'warning')
        .forEach((a) => warnings.push({ row: 0, reason: a.label }));

    const breakdown = {
        A: validRecords.filter((r) => r.category_id === 'A').length,
        B: validRecords.filter((r) => r.category_id === 'B').length,
        C: validRecords.filter((r) => r.category_id === 'C').length,
    };

    return {
        detection,
        totalSourceRows,
        splitRowCount,
        validRecords,
        breakdown,
        skippedDuplicates,
        warnings,
        adjustments,
        errors,
        knownProjects: normalizer.getAllKnownProjects(),
    };
}
