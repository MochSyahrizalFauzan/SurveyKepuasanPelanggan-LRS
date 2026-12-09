/**
 * KAWAN LRS — Normalizer Nama & Kode Proyek
 * Menyatukan variasi kapitalisasi (mis. 'WBS St. Simpang' vs 'WBS ST. SIMPANG')
 * dan melakukan lookup Kode Proyek otomatis dari sheet 'Monitoring Proyek' atau localStorage.
 */

import { FALLBACK_TEXT, STORAGE_KEYS, normalizeHeaderKey } from './config.js';

function cleanSpaces(str) {
    return String(str || '').trim().replace(/\s+/g, ' ');
}

function canonicalKey(name) {
    return cleanSpaces(name)
        .toLowerCase()
        .replace(/[.,/\\-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Pilih penulisan nama proyek yang paling rapi (utamakan Title/Mixed Case dibanding ALL CAPS).
 */
function pickBetterDisplayName(existing, candidate) {
    const a = cleanSpaces(existing);
    const b = cleanSpaces(candidate);
    if (!a) return b;
    if (!b) return a;
    const aAllUpper = a === a.toUpperCase() && a !== a.toLowerCase();
    const bAllUpper = b === b.toUpperCase() && b !== b.toLowerCase();
    if (aAllUpper && !bAllUpper) return b;
    return a;
}

/**
 * Bangun registry proyek dari localStorage ('lrs_projects_data') + sheet 'Monitoring Proyek' (jika ada).
 * @param {object|null} XLSX
 * @param {object|null} workbook
 * @param {string|null} monitoringSheetName
 */
export function createProjectNormalizer(XLSX = null, workbook = null, monitoringSheetName = null) {
    const byKey = new Map();
    const byCode = new Map();

    const register = (rawName, rawCode = '') => {
        const name = cleanSpaces(rawName);
        const code = cleanSpaces(rawCode);
        if (!name && !code) return;
        const key = canonicalKey(name);
        if (key) {
            const prev = byKey.get(key) || { name: '', code: '' };
            const merged = {
                name: pickBetterDisplayName(prev.name, name),
                code: prev.code || code,
            };
            byKey.set(key, merged);
            if (merged.code) {
                byCode.set(merged.code.toLowerCase(), merged);
            }
        } else if (code) {
            const prev = byCode.get(code.toLowerCase()) || { name: '', code };
            byCode.set(code.toLowerCase(), prev);
        }
    };

    // 1. Muat proyek eksisting dari localStorage (jika di browser)
    if (typeof localStorage !== 'undefined') {
        try {
            const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROJECTS) || '[]');
            if (Array.isArray(existing)) {
                existing.forEach((p) => register(p?.name, p?.code));
            }
        } catch (_) {
            // abaikan jika JSON rusak
        }
    }

    // 2. Muat dari sheet 'Monitoring Proyek' bila tersedia di workbook
    if (XLSX && workbook && monitoringSheetName && workbook.Sheets[monitoringSheetName]) {
        const rows = XLSX.utils.sheet_to_json(workbook.Sheets[monitoringSheetName], {
            header: 1,
            defval: '',
            raw: true,
        });
        let headerRowIdx = -1;
        let nameIdx = -1;
        let codeIdx = -1;

        for (let i = 0; i < Math.min(rows.length, 25); i++) {
            const row = rows[i] || [];
            const norm = row.map(normalizeHeaderKey);
            const nIdx = norm.findIndex((h) => h.includes('nama_proyek') || h === 'proyek' || h === 'project_name');
            const cIdx = norm.findIndex((h) => h.includes('kode_proyek') || h === 'kode' || h === 'project_code');
            if (nIdx !== -1) {
                headerRowIdx = i;
                nameIdx = nIdx;
                codeIdx = cIdx;
                break;
            }
        }

        if (headerRowIdx !== -1) {
            for (let r = headerRowIdx + 1; r < rows.length; r++) {
                const row = rows[r] || [];
                const pName = cleanSpaces(row[nameIdx]);
                const pCode = codeIdx !== -1 ? cleanSpaces(row[codeIdx]) : '';
                if (pName) {
                    register(pName, pCode);
                }
            }
        }
    }

    return {
        /**
         * Normalisasi nama dan kode proyek secara konsisten.
         */
        normalize(rawName, rawCode = '') {
            const name = cleanSpaces(rawName);
            const code = cleanSpaces(rawCode);

            if (!name && !code) {
                return {
                    project_name: FALLBACK_TEXT.GENERAL_PROJECT_NAME,
                    project_code: FALLBACK_TEXT.GENERAL_PROJECT_CODE,
                    is_general: true,
                };
            }

            if (
                code.toUpperCase() === 'GENERAL'
                || name.toLowerCase().includes('survei umum')
                || name.toLowerCase() === 'umum'
            ) {
                return {
                    project_name: name || FALLBACK_TEXT.GENERAL_PROJECT_NAME,
                    project_code: FALLBACK_TEXT.GENERAL_PROJECT_CODE,
                    is_general: true,
                };
            }

            const key = canonicalKey(name);
            let entry = key ? byKey.get(key) : null;
            if (!entry && code) {
                entry = byCode.get(code.toLowerCase()) || null;
            }

            if (entry) {
                entry.name = pickBetterDisplayName(entry.name, name);
                if (!entry.code && code) {
                    entry.code = code;
                    byCode.set(code.toLowerCase(), entry);
                }
                return {
                    project_name: entry.name || name,
                    project_code: entry.code || code || '',
                    is_general: false,
                };
            }

            register(name, code);
            const created = byKey.get(key);
            return {
                project_name: created?.name || name,
                project_code: created?.code || code || '',
                is_general: false,
            };
        },

        /**
         * Daftar seluruh proyek yang dikenali setelah normalisasi.
         */
        getAllKnownProjects() {
            return Array.from(byKey.values());
        },
    };
}
