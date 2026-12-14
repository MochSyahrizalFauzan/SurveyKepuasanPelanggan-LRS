/**
 * KAWAN LRS — Lazy Loader SheetJS (xlsx) & Detektor Format Workbook
 * Library `xlsx` HANYA dimuat saat dipanggil (dynamic import) agar halaman publik tetap 0KB overhead.
 */

import {
    COMPLAINT_SHEET_NAMES,
    LEGACY_CANCEL_SHEETS,
    LEGACY_IGNORED_SHEETS,
    SURVEY_SHEET_NAMES,
} from './config.js';

let xlsxPromise = null;

/**
 * Muat SheetJS secara lazy dan cache hasilnya.
 * @returns {Promise<typeof import('xlsx')>}
 */
export async function loadXlsx() {
    if (!xlsxPromise) {
        xlsxPromise = import('xlsx').then((mod) => {
            const lib = mod?.default && mod.default.utils ? mod.default : mod;
            if (typeof window !== 'undefined' && !window.XLSX) {
                window.XLSX = lib;
            }
            return lib;
        });
    }
    return xlsxPromise;
}

/**
 * Baca file (File/Blob/ArrayBuffer/Uint8Array) menjadi workbook SheetJS.
 * @param {File|Blob|ArrayBuffer|Uint8Array} input
 */
export async function readWorkbookFromInput(input) {
    const XLSX = await loadXlsx();
    let buffer;
    if (input instanceof ArrayBuffer) {
        buffer = new Uint8Array(input);
    } else if (ArrayBuffer.isView(input)) {
        buffer = new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    } else if (input && typeof input.arrayBuffer === 'function') {
        buffer = new Uint8Array(await input.arrayBuffer());
    } else {
        throw new Error('Format input file tidak valid.');
    }

    const workbook = XLSX.read(buffer, {
        type: 'array',
        cellDates: false,
        raw: true,
    });

    return { XLSX, workbook };
}

function findSheetNameInsensitive(sheetNames, target) {
    const low = String(target || '').trim().toLowerCase();
    return sheetNames.find((name) => String(name || '').trim().toLowerCase() === low) || null;
}

/**
 * Deteksi format workbook untuk tab 'survey' atau 'complaint'.
 * @param {object} workbook SheetJS workbook
 * @param {'survey'|'complaint'} mode
 */
export function detectWorkbookFormat(workbook, mode = 'survey') {
    const sheetNames = Array.isArray(workbook?.SheetNames) ? workbook.SheetNames : [];
    const ignored = [];
    const cancelSheets = [];

    sheetNames.forEach((name) => {
        const low = String(name || '').trim().toLowerCase();
        if (LEGACY_CANCEL_SHEETS.includes(low)) {
            cancelSheets.push(name);
        } else if (LEGACY_IGNORED_SHEETS.includes(low)) {
            ignored.push(name);
        }
    });

    const monitoringSheet = findSheetNameInsensitive(sheetNames, SURVEY_SHEET_NAMES.MONITORING);

    if (mode === 'survey') {
        const templateSheet = findSheetNameInsensitive(sheetNames, SURVEY_SHEET_NAMES.TEMPLATE)
            || findSheetNameInsensitive(sheetNames, SURVEY_SHEET_NAMES.LEGACY_TEMPLATE);
        if (templateSheet) {
            return {
                format: 'template',
                primarySheet: templateSheet,
                monitoringSheet,
                projectSheets: [],
                ignoredSheets: sheetNames.filter((n) => n !== templateSheet),
                cancelSheets,
                sheetNames,
            };
        }

        const exportSheet = findSheetNameInsensitive(sheetNames, SURVEY_SHEET_NAMES.EXPORT);
        const summarySheet = findSheetNameInsensitive(sheetNames, 'Ringkasan & CSI');
        if (exportSheet && summarySheet) {
            return {
                format: 'system_export',
                primarySheet: exportSheet,
                monitoringSheet,
                projectSheets: [],
                ignoredSheets: sheetNames.filter((n) => n !== exportSheet),
                cancelSheets,
                sheetNames,
            };
        }

        const allSheet = findSheetNameInsensitive(sheetNames, SURVEY_SHEET_NAMES.LEGACY_ALL);
        if (allSheet) {
            const projectSheets = sheetNames.filter((name) => {
                const low = String(name || '').trim().toLowerCase();
                if (name === allSheet) return false;
                if (LEGACY_IGNORED_SHEETS.includes(low)) return false;
                if (LEGACY_CANCEL_SHEETS.includes(low)) return false;
                return true;
            });

            return {
                format: 'legacy_lrs',
                primarySheet: allSheet,
                monitoringSheet,
                projectSheets,
                ignoredSheets: ignored,
                cancelSheets,
                sheetNames,
            };
        }

        if (exportSheet) {
            return {
                format: 'system_export',
                primarySheet: exportSheet,
                monitoringSheet,
                projectSheets: [],
                ignoredSheets: sheetNames.filter((n) => n !== exportSheet),
                cancelSheets,
                sheetNames,
            };
        }

        return {
            format: 'generic',
            primarySheet: sheetNames[0] || null,
            monitoringSheet,
            projectSheets: [],
            ignoredSheets: sheetNames.slice(1),
            cancelSheets,
            sheetNames,
        };
    }

    // Mode: complaint
    const templateComplaint = findSheetNameInsensitive(sheetNames, COMPLAINT_SHEET_NAMES.TEMPLATE)
        || findSheetNameInsensitive(sheetNames, COMPLAINT_SHEET_NAMES.LEGACY_TEMPLATE);
    if (templateComplaint) {
        return {
            format: 'template',
            primarySheet: templateComplaint,
            monitoringSheet,
            projectSheets: [],
            ignoredSheets: sheetNames.filter((n) => n !== templateComplaint),
            cancelSheets,
            sheetNames,
        };
    }

    const exportComplaint = findSheetNameInsensitive(sheetNames, COMPLAINT_SHEET_NAMES.EXPORT);
    const summarySheet = findSheetNameInsensitive(sheetNames, 'Ringkasan & CSI');
    if (exportComplaint && summarySheet) {
        return {
            format: 'system_export',
            primarySheet: exportComplaint,
            monitoringSheet,
            projectSheets: [],
            ignoredSheets: sheetNames.filter((n) => n !== exportComplaint),
            cancelSheets,
            sheetNames,
        };
    }

    const legacyComplaint = findSheetNameInsensitive(sheetNames, COMPLAINT_SHEET_NAMES.LEGACY);
    if (legacyComplaint) {
        return {
            format: 'legacy_lrs',
            primarySheet: legacyComplaint,
            monitoringSheet,
            projectSheets: [],
            ignoredSheets: sheetNames.filter((n) => n !== legacyComplaint),
            cancelSheets,
            sheetNames,
        };
    }

    if (exportComplaint) {
        return {
            format: 'system_export',
            primarySheet: exportComplaint,
            monitoringSheet,
            projectSheets: [],
            ignoredSheets: sheetNames.filter((n) => n !== exportComplaint),
            cancelSheets,
            sheetNames,
        };
    }

    return {
        format: 'generic',
        primarySheet: sheetNames[0] || null,
        monitoringSheet,
        projectSheets: [],
        ignoredSheets: sheetNames.slice(1),
        cancelSheets,
        sheetNames,
    };
}
