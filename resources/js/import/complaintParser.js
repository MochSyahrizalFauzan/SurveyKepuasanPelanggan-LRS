/**
 * KAWAN LRS — Parser & Validator Khusus Tab Import Keluhan
 * Mendukung 3 format otomatis:
 *  A. Template Resmi (sheet: "Import Keluhan", header Baris 1)
 *  B. File Rekap Multi-Sheet Lama LRS (HANYA membaca sheet 'Keluhan', 14 kolom)
 *  C. File Export Gabungan Sistem (HANYA membaca sheet 'Data Keluhan', round-trip compatible)
 */

import {
    COMPLAINT_HEADER_ALIASES,
    COMPLAINT_STATUS_MAP,
    FALLBACK_TEXT,
    STORAGE_KEYS,
    normalizeHeaderKey,
} from './config.js';
import { createProjectNormalizer } from './projectNormalizer.js';
import { parseFlexibleDate } from './surveyParser.js';
import { detectWorkbookFormat } from './workbookLoader.js';

function cleanStr(val) {
    if (val === null || val === undefined) return '';
    return String(val).trim();
}

export function normalizeComplaintType(raw, strict = false) {
    const val = cleanStr(raw).toLowerCase().replace(/[\s\-_]+/g, ' ');
    if (!val) return strict ? null : 'Teknis';
    if (val === 'non teknis' || val === 'nonteknis' || (!strict && (val.includes('non') || val.includes('admin') || val.includes('layanan') || val.includes('komunikasi')))) {
        return 'Non Teknis';
    }
    if (val === 'teknis' || !strict) {
        return 'Teknis';
    }
    return null;
}

export function normalizeComplaintStatus(raw, strict = false) {
    const val = cleanStr(raw).toLowerCase().replace(/[\s\-_]+/g, ' ');
    if (!val) {
        return strict ? null : COMPLAINT_STATUS_MAP.open;
    }
    if (COMPLAINT_STATUS_MAP[val]) {
        return COMPLAINT_STATUS_MAP[val];
    }
    if (val.includes('close') || val.includes('selesai') || val.includes('resolv')) {
        return COMPLAINT_STATUS_MAP.close;
    }
    if (val.includes('prog') || val.includes('proses')) {
        return COMPLAINT_STATUS_MAP['in progress'];
    }
    if (val === 'open' || val.includes('baru')) {
        return COMPLAINT_STATUS_MAP.open;
    }
    return strict ? null : COMPLAINT_STATUS_MAP.open;
}

export function normalizeComplaintUrgency(raw) {
    const val = cleanStr(raw).toLowerCase();
    if (!val) return 'Sedang';
    if (val.includes('kritis') || val.includes('critical')) return 'Kritis';
    if (val.includes('tinggi') || val.includes('high')) return 'Tinggi';
    if (val.includes('rendah') || val.includes('low')) return 'Rendah';
    if (val.includes('sedang') || val.includes('medium') || val.includes('normal')) return 'Sedang';
    return cleanStr(raw);
}

/**
 * Kunci duplikat keluhan: Nama_Proyek + Uraian_Keluhan + Tahun
 */
export function buildComplaintDuplicateKey(record) {
    const project = cleanStr(record.project_name).toLowerCase();
    const desc = cleanStr(record.description || record.title).toLowerCase().replace(/\s+/g, ' ');
    const dt = new Date(record.created_at || '');
    const year = Number.isNaN(dt.getTime()) ? '' : String(dt.getFullYear());
    return `${project}::${desc}::${year}`;
}

function getExistingComplaintDuplicateSet(existingComplaints = null) {
    let list = existingComplaints;
    if (!Array.isArray(list)) {
        list = [];
        if (typeof localStorage !== 'undefined') {
            try {
                const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLAINTS) || '[]');
                if (Array.isArray(parsed)) list = parsed;
            } catch (_) {
                list = [];
            }
        }
    }
    const set = new Set();
    list.forEach((c) => {
        if (c && typeof c === 'object') {
            set.add(buildComplaintDuplicateKey(c));
        }
    });
    return set;
}

/**
 * Parse workbook menjadi daftar record keluhan siap pratinjau & commit.
 * @param {object} XLSX
 * @param {object} workbook
 * @param {object} options { existingComplaints?: Array }
 */
export function parseComplaintWorkbook(XLSX, workbook, options = {}) {
    const detection = detectWorkbookFormat(workbook, 'complaint');
    const normalizer = createProjectNormalizer(XLSX, workbook, detection.monitoringSheet);
    const existingKeys = getExistingComplaintDuplicateSet(options.existingComplaints);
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
            breakdown: { Open: 0, 'In Progress': 0, Resolved: 0, OPEN: 0, 'IN PROGRESS': 0, CLOSE: 0 },
            skippedDuplicates: [],
            warnings: [],
            errors: [{ row: 0, reason: 'Tidak ditemukan sheet data keluhan ("Import Keluhan" / "Keluhan" / "Data Keluhan").' }],
        };
    }

    const ws = workbook.Sheets[detection.primarySheet];
    const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true });

    // Cari baris header (baris 0 atau baris pertama yang memuat Nama Proyek & Uraian Keluhan)
    let headerIdx = 0;
    for (let i = 0; i < Math.min(aoa.length, 20); i++) {
        const norm = (aoa[i] || []).map(normalizeHeaderKey);
        const hasProj = norm.some((h) => COMPLAINT_HEADER_ALIASES.nama_proyek.includes(h));
        const hasDesc = norm.some((h) => COMPLAINT_HEADER_ALIASES.uraian_keluhan.includes(h));
        if (hasProj && hasDesc) {
            headerIdx = i;
            break;
        }
    }

    const normHeaders = (aoa[headerIdx] || []).map(normalizeHeaderKey);
    const findCol = (aliases) => normHeaders.findIndex((h) => aliases.includes(h));

    const isLegacy = detection.format === 'legacy_lrs';
    const colIdx = {
        tanggal: findCol(COMPLAINT_HEADER_ALIASES.tanggal),
        waktu: findCol(COMPLAINT_HEADER_ALIASES.waktu),
        tahun: findCol(COMPLAINT_HEADER_ALIASES.tahun),
        kode_qr: findCol(COMPLAINT_HEADER_ALIASES.kode_qr),
        kode_proyek: findCol(COMPLAINT_HEADER_ALIASES.kode_proyek),
        nama_proyek: findCol(COMPLAINT_HEADER_ALIASES.nama_proyek),
        nama_pelapor: findCol(COMPLAINT_HEADER_ALIASES.nama_pelapor),
        instansi_pelapor: findCol(COMPLAINT_HEADER_ALIASES.instansi_pelapor),
        kontak_pelapor: findCol(COMPLAINT_HEADER_ALIASES.kontak_pelapor),
        jenis_keluhan: findCol(COMPLAINT_HEADER_ALIASES.jenis_keluhan),
        uraian_keluhan: findCol(COMPLAINT_HEADER_ALIASES.uraian_keluhan),
        urgensi: findCol(COMPLAINT_HEADER_ALIASES.urgensi),
        pimpinan_proyek: findCol(COMPLAINT_HEADER_ALIASES.pimpinan_proyek),
        site_manager: findCol(COMPLAINT_HEADER_ALIASES.site_manager),
        admin_proyek: findCol(COMPLAINT_HEADER_ALIASES.admin_proyek),
        analisa_penyebab: findCol(COMPLAINT_HEADER_ALIASES.analisa_penyebab),
        tindakan_koreksi: findCol(COMPLAINT_HEADER_ALIASES.tindakan_koreksi),
        tindakan_pencegahan: findCol(COMPLAINT_HEADER_ALIASES.tindakan_pencegahan),
        pic: findCol(COMPLAINT_HEADER_ALIASES.pic),
        status: findCol(COMPLAINT_HEADER_ALIASES.status),
    };

    for (let r = headerIdx + 1; r < aoa.length; r++) {
        const row = aoa[r] || [];
        const hasAnyContent = row.some((cell) => cleanStr(cell) !== '');
        if (!hasAnyContent) continue;

        const excelRowNum = r + 1;
        const getVal = (idx) => (idx !== -1 && idx < row.length ? row[idx] : '');

        const rawProj = cleanStr(getVal(colIdx.nama_proyek));
        const rawDesc = cleanStr(getVal(colIdx.uraian_keluhan));
        const rawDateCell = getVal(colIdx.tanggal);
        const rawJenis = cleanStr(getVal(colIdx.jenis_keluhan));
        const rawStatus = cleanStr(getVal(colIdx.status));

        // Abaikan baris nomor urut kosong pada file legacy tanpa proyek dan tanpa uraian
        if (isLegacy && !rawProj && !rawDesc) continue;

        totalSourceRows++;

        if (!rawProj) {
            errors.push({ row: excelRowNum, reason: 'Nama Proyek wajib diisi.' });
            continue;
        }
        if (!rawDesc) {
            errors.push({ row: excelRowNum, reason: 'Uraian Keluhan wajib diisi.' });
            continue;
        }

        const project = normalizer.normalize(rawProj, cleanStr(getVal(colIdx.kode_proyek)));

        let dateInfo = parseFlexibleDate(
            rawDateCell,
            getVal(colIdx.waktu),
            getVal(colIdx.tahun)
        );
        if (!dateInfo) {
            if (!isLegacy) {
                errors.push({
                    row: excelRowNum,
                    reason: 'Tanggal Keluhan wajib diisi dengan format valid (YYYY-MM-DD / Excel date).',
                });
                continue;
            }
            const fallbackYear = new Date().getFullYear();
            dateInfo = parseFlexibleDate(`${fallbackYear}-01-01`, '', String(fallbackYear));
            dateInfo.precision = 'year_only';
            warnings.push({
                row: excelRowNum,
                reason: `Tanggal/Tahun tidak ditemukan; digunakan default ${fallbackYear}-01-01.`,
            });
        }

        const jenis = normalizeComplaintType(rawJenis, !isLegacy);
        if (!jenis) {
            errors.push({
                row: excelRowNum,
                reason: rawJenis
                    ? `Jenis Keluhan tidak valid ("${rawJenis}"). Gunakan "Teknis" atau "Non Teknis".`
                    : 'Jenis Keluhan wajib diisi ("Teknis" atau "Non Teknis").',
            });
            continue;
        }

        const statusObj = normalizeComplaintStatus(rawStatus, !isLegacy);
        if (!statusObj) {
            errors.push({
                row: excelRowNum,
                reason: rawStatus
                    ? `Status Keluhan tidak valid ("${rawStatus}"). Gunakan "Open", "In Progress", atau "Resolved".`
                    : 'Status Keluhan wajib diisi ("Open", "In Progress", atau "Resolved").',
            });
            continue;
        }

        const urgency = normalizeComplaintUrgency(getVal(colIdx.urgensi));
        const reporterName = cleanStr(getVal(colIdx.nama_pelapor)) || FALLBACK_TEXT.ANONYMOUS_REPORTER;
        const reporterCompany = cleanStr(getVal(colIdx.instansi_pelapor));
        const reporterContact = cleanStr(getVal(colIdx.kontak_pelapor)) || '-';
        const pic = cleanStr(getVal(colIdx.pic));
        const rca = cleanStr(getVal(colIdx.analisa_penyebab));
        const capa = cleanStr(getVal(colIdx.tindakan_koreksi));
        const preventive = cleanStr(getVal(colIdx.tindakan_pencegahan));
        const pimpinanProyek = cleanStr(getVal(colIdx.pimpinan_proyek));
        const siteManager = cleanStr(getVal(colIdx.site_manager));
        const adminProyek = cleanStr(getVal(colIdx.admin_proyek));

        const shortTitle = rawDesc.length > 90 ? `${rawDesc.slice(0, 87)}...` : rawDesc;
        const ticketId = `TKT-${dateInfo.year}-IMP${String(excelRowNum).padStart(3, '0')}`;

        const record = {
            ticket_id: ticketId,
            reporter_name: reporterName,
            client_name: reporterName,
            reporter_company: reporterCompany,
            reporter_contact: reporterContact,
            qr_code: cleanStr(getVal(colIdx.kode_qr)),
            project_name: project.project_name,
            project_code: project.project_code,
            category: jenis,
            jenis_keluhan: jenis,
            title: shortTitle,
            subject: shortTitle,
            description: rawDesc,
            pimpinan_proyek: pimpinanProyek,
            site_manager: siteManager,
            admin_proyek: adminProyek,
            attachment_name: null,
            urgency,
            status: statusObj.internal,
            status_excel: statusObj.excel,
            sla_hours: 48,
            created_at: dateInfo.iso,
            date_precision: dateInfo.precision,
            in_progress_at: statusObj.internal !== 'Open' ? dateInfo.iso : null,
            resolved_at: statusObj.internal === 'Resolved' ? dateInfo.iso : null,
            pic,
            pic_name: pic,
            rca,
            root_cause: rca || null,
            capa,
            action_taken: capa || null,
            preventive_action: preventive,
            tindakan_pencegahan: preventive,
            is_read: true,
            timeline_notes: [
                {
                    timestamp: dateInfo.iso,
                    status: statusObj.internal,
                    pic_name: pic || null,
                    note: 'Data keluhan diimpor dari Excel.',
                },
            ],
            audit_trail: [
                {
                    timestamp: dateInfo.iso,
                    status: statusObj.internal,
                    note: `Diimpor dari sheet "${detection.primarySheet}" (baris ${excelRowNum}).`,
                },
            ],
        };

        const dupKey = buildComplaintDuplicateKey(record);
        if (existingKeys.has(dupKey) || seenInFile.has(dupKey)) {
            skippedDuplicates.push({
                row: excelRowNum,
                project_name: record.project_name,
                description: shortTitle,
                status_excel: statusObj.excel,
            });
        } else {
            seenInFile.add(dupKey);
            validRecords.push(record);
        }
    }

    const openCount = validRecords.filter((r) => r.status === 'Open').length;
    const progressCount = validRecords.filter((r) => r.status === 'In Progress').length;
    const resolvedCount = validRecords.filter((r) => r.status === 'Resolved').length;

    const breakdown = {
        Open: openCount,
        'In Progress': progressCount,
        Resolved: resolvedCount,
        OPEN: openCount,
        'IN PROGRESS': progressCount,
        CLOSE: resolvedCount,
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
