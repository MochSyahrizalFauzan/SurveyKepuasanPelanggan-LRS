/**
 * KAWAN LRS — Modular Survey Category Auto-Detector & Multi-Category Splitter
 * Memetakan skor mentah (termasuk D1-D4 -> B8-B11 & C6 -> C5 pada skema lama C1-C6),
 * mendeteksi kategori otomatis dari skor aktual (kolom Kategori opsional),
 * dan memecah 1 baris multi-kategori menjadi N record survei terpisah.
 */

import { ALL_INDICATOR_CODES, FALLBACK_TEXT, IMPORT_CATEGORIES } from './config.js';
import { cleanStr } from './surveySanitizer.js';

/**
 * Petakan skor mentah ke kode indikator sistem KAWAN LRS:
 * - D1..D4 -> B8..B11
 * - Jika file memakai skema Excel lama C1..C6 (hasLegacyC6 = true):
 *   C6 -> C5, dan kolom C5 lama ("dukungan teknis") dilewati secara bersih.
 * - Jika skema standar C1..C5: C1..C5 langsung dipetakan apa adanya.
 */
export function mapRawScoresToSystem(rawScores, { hasLegacyC6 = false } = {}) {
    const mapped = {};
    let usedDToB = false;
    let usedC6ToC5 = false;

    Object.entries(rawScores || {}).forEach(([origCode, pair]) => {
        if (!pair) return;

        let targetCode = origCode;
        if (/^D[1-4]$/.test(origCode)) {
            const num = parseInt(origCode.slice(1), 10);
            targetCode = `B${7 + num}`; // D1->B8, D2->B9, D3->B10, D4->B11
            if (Number.isInteger(pair.imp) || Number.isInteger(pair.sat)) {
                usedDToB = true;
            }
        } else if (hasLegacyC6 && origCode === 'C5') {
            // Lewati kolom C5 lama ("dukungan teknis") secara bersih
            return;
        } else if (hasLegacyC6 && origCode === 'C6') {
            targetCode = 'C5';
            if (Number.isInteger(pair.imp) || Number.isInteger(pair.sat)) {
                usedC6ToC5 = true;
            }
        }

        if (!ALL_INDICATOR_CODES.includes(targetCode)) return;

        if (!mapped[targetCode]) {
            mapped[targetCode] = { imp: null, sat: null };
        }
        if (Number.isInteger(pair.imp)) mapped[targetCode].imp = pair.imp;
        if (Number.isInteger(pair.sat)) mapped[targetCode].sat = pair.sat;
    });

    return { mapped, usedDToB, usedC6ToC5 };
}

/**
 * Deteksi kategori aktif otomatis dari kelompok indikator yang memiliki minimal 1 skor valid (1..5).
 * Kolom "Kategori" bersifat opsional; jika bertentangan dengan skor aktual, prioritaskan skor aktual.
 */
export function detectRowCategories(mapped, declaredKategoriRaw = '') {
    const activeCategories = [];

    ['A', 'B', 'C'].forEach((catCode) => {
        const hasAny = IMPORT_CATEGORIES[catCode].indicators.some((indCode) => {
            const pair = mapped[indCode];
            return pair && (Number.isInteger(pair.imp) || Number.isInteger(pair.sat));
        });
        if (hasAny) {
            activeCategories.push(catCode);
        }
    });

    const rawCat = cleanStr(declaredKategoriRaw).toUpperCase();
    const catMatch = rawCat.match(/^([ABC])(?:\b|[\s\-:.]|$)/);
    const declaredCat = catMatch ? catMatch[1] : '';

    const wasOverridden = Boolean(
        declaredCat
        && activeCategories.length > 0
        && (activeCategories.length > 1 || !activeCategories.includes(declaredCat))
    );

    const wasAutoDetected = activeCategories.length > 0 && !declaredCat;
    const wasSplit = activeCategories.length > 1;

    return {
        categories: activeCategories,
        declaredCat,
        wasAutoDetected,
        wasOverridden,
        wasSplit,
    };
}

/**
 * Parse catatan alasan skor rendah format "A1: alasan; B4: alasan" atau teks bebas.
 */
export function parseLowScoreReasonsMap(rawReasonText) {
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
 * Bangun daftar jawaban untuk 1 kategori:
 * - Pasangan lengkap (Kpt & Kps valid 1..5) masuk ke `answers` (dihitung di CSI).
 * - Pasangan parsial (hanya Kpt atau hanya Kps) disimpan ke `partialAnswers` agar tidak memblokir baris
 *   sekaligus tidak mendistorsi perhitungan CSI.
 * - Skor Kps < 4 tanpa alasan tertulis diberi catatan default historis.
 */
export function buildCategoryAnswers(catCode, mapped, reasonsMap, generalReasonText) {
    const catInfo = IMPORT_CATEGORIES[catCode];
    const answers = [];
    const partialAnswers = [];
    let defaultLowScoreReasonCount = 0;

    catInfo.indicators.forEach((indCode) => {
        const pair = mapped[indCode];
        if (!pair) return;

        const hasImp = Number.isInteger(pair.imp);
        const hasSat = Number.isInteger(pair.sat);
        if (!hasImp && !hasSat) return;

        if (hasImp && hasSat) {
            const ans = {
                question_id: indCode,
                category: catInfo.name,
                kepentingan: pair.imp,
                kepuasan: pair.sat,
            };

            if (pair.sat < 4) {
                const specificReason = reasonsMap[indCode]
                    || (Object.keys(reasonsMap).length === 0 ? generalReasonText : '');
                if (specificReason) {
                    ans.reason = specificReason;
                } else {
                    ans.reason = FALLBACK_TEXT.HISTORICAL_LOW_SCORE_REASON;
                    defaultLowScoreReasonCount++;
                }
            }

            answers.push(ans);
        } else {
            partialAnswers.push({
                question_id: indCode,
                category: catInfo.name,
                kepentingan: hasImp ? pair.imp : null,
                kepuasan: hasSat ? pair.sat : null,
            });
        }
    });

    return {
        answers,
        partialAnswers,
        defaultLowScoreReasonCount,
    };
}
