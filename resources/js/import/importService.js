/**
 * KAWAN LRS — Import Service (Commit Batch Independen, Rollback, & Cross-Tab Sync)
 * Menjamin batch Survei (IMP-SRV-...) dan Keluhan (IMP-KLH-...) terisolasi 100%.
 */

import { IMPORT_UI_TEXT, STORAGE_KEYS } from './config.js';

function readJsonArray(key) {
    if (typeof localStorage === 'undefined') return [];
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
        return [];
    }
}

function writeJsonArray(key, arr) {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(arr));
}

function formatBatchTimestamp(date = new Date()) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

/**
 * Trigger pembaruan real-time pada Dashboard Admin & tab lain (cross-tab sync).
 */
export function triggerAdminDataRefresh() {
    if (typeof window === 'undefined') return;

    try {
        // 1. Sinkronkan dropdown tahun & proyek
        if (typeof window.syncAllPeriodYearDropdowns === 'function') {
            window.syncAllPeriodYearDropdowns();
        }
        // 2. Refresh Overview (Gauge, KPI, Grafik, SLA)
        if (typeof window.onFilterChange === 'function') {
            window.onFilterChange();
        }
        // 3. Refresh Rekap Responden & Keluhan
        if (typeof window.renderSurveysRecapTable === 'function') {
            window.renderSurveysRecapTable();
        }
        if (typeof window.renderComplaints === 'function') {
            window.renderComplaints();
        }
        // 4. Refresh CSI Matrix
        if (window.LrsCsiEngine && typeof window.LrsCsiEngine.refresh === 'function') {
            window.LrsCsiEngine.refresh();
        }
        // 5. Refresh Master Proyek & Notifikasi
        if (typeof window.renderProjectsTable === 'function') {
            window.renderProjectsTable();
        }
        if (typeof window.updateNotificationBadges === 'function') {
            window.updateNotificationBadges();
        }
        if (window.LrsNotificationCenter && typeof window.LrsNotificationCenter.refresh === 'function') {
            window.LrsNotificationCenter.refresh();
        }
        // 6. Dispatch custom event agar listener internal ikut bereaksi
        window.dispatchEvent(new CustomEvent('lrs:data-updated', { detail: { source: 'excel_import' } }));
    } catch (err) {
        console.warn('[KAWAN Import] Refresh UI warning:', err);
    }
}

/**
 * Upsert proyek baru yang ditemukan selama import ke lrs_projects_data agar muncul di dropdown filter proyek.
 */
function syncImportedProjects(records) {
    if (!Array.isArray(records) || records.length === 0) return;
    const projects = readJsonArray(STORAGE_KEYS.PROJECTS);
    const existingNames = new Set(projects.map((p) => String(p?.name || '').trim().toLowerCase()));
    let changed = false;

    records.forEach((rec) => {
        const name = String(rec?.project_name || '').trim();
        const code = String(rec?.project_code || '').trim();
        if (!name || code.toUpperCase() === 'GENERAL' || name.toLowerCase().includes('survei umum')) return;
        if (!existingNames.has(name.toLowerCase())) {
            existingNames.add(name.toLowerCase());
            projects.push({
                id: `proj-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                code: code || `PRJ-IMP-${projects.length + 1}`,
                name,
                client: rec.client_company || rec.reporter_company || 'Klien PT LRS',
                target_pic: 6,
                status: 'Aktif',
                source: 'excel_import',
            });
            changed = true;
        }
    });

    if (changed) {
        writeJsonArray(STORAGE_KEYS.PROJECTS, projects);
    }
}

/**
 * Commit batch import Survei atau Keluhan secara independen.
 * @param {object} params { type: 'survey'|'complaint', records: Array, mode: 'append'|'replace', filename: string, format: string }
 */
export function commitImportBatch({ type, records, mode = 'append', filename = '', format = 'generic' }) {
    if (type !== 'survey' && type !== 'complaint') {
        throw new Error('Tipe import harus "survey" atau "complaint".');
    }
    if (!Array.isArray(records) || records.length === 0) {
        throw new Error('Tidak ada data valid untuk diimpor.');
    }

    const storageKey = type === 'survey' ? STORAGE_KEYS.SURVEYS : STORAGE_KEYS.COMPLAINTS;
    const prefix = IMPORT_UI_TEXT.tabs[type].batchPrefix;
    const now = new Date();
    const importedAt = now.toISOString();
    const batchId = `${prefix}-${formatBatchTimestamp(now)}`;

    const existing = readJsonArray(storageKey);
    const taggedRecords = records.map((rec) => ({
        ...rec,
        source: 'excel_import',
        import_batch_id: batchId,
        imported_at: importedAt,
    }));

    const nextData = mode === 'replace' ? taggedRecords : [...taggedRecords, ...existing];
    writeJsonArray(storageKey, nextData);

    // Pastikan flag demo initialized aktif agar DemoSeeder tidak menimpa data import
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem('lrs_demo_initialized', 'true');
    }

    syncImportedProjects(taggedRecords);

    // Simpan riwayat batch (simpan snapshot jika mode === 'replace' agar rollback dapat memulihkan data sebelumnya)
    const batches = readJsonArray(STORAGE_KEYS.IMPORT_BATCHES);
    const batchMeta = {
        batch_id: batchId,
        type,
        mode,
        filename: filename || 'file.xlsx',
        format,
        count: taggedRecords.length,
        imported_at: importedAt,
        snapshot_before: mode === 'replace' ? existing : null,
    };
    batches.unshift(batchMeta);
    writeJsonArray(STORAGE_KEYS.IMPORT_BATCHES, batches);

    // Catat di Global Audit Log bila tersedia
    if (typeof window !== 'undefined' && window.LrsAuditLog && typeof window.LrsAuditLog.record === 'function') {
        window.LrsAuditLog.record({
            module: type === 'survey' ? 'Survei' : 'Keluhan',
            action: `Import Excel ${type === 'survey' ? 'Survei' : 'Keluhan'} (${mode === 'replace' ? 'Simulasi Ganti' : 'Tambah'})`,
            target_ref: batchId,
            reason: `${taggedRecords.length} record dari "${filename}" berhasil diimpor.`,
        });
    }

    triggerAdminDataRefresh();

    return {
        batch: batchMeta,
        totalStored: nextData.length,
    };
}

/**
 * Rollback 1-klik per batch secara independen.
 * Batch IMP-SRV-... HANYA memengaruhi lrs_survey_data; batch IMP-KLH-... HANYA memengaruhi lrs_complaint_data.
 * @param {string} batchId
 */
export function rollbackImportBatch(batchId) {
    const batches = readJsonArray(STORAGE_KEYS.IMPORT_BATCHES);
    const targetIdx = batches.findIndex((b) => b && b.batch_id === batchId);
    if (targetIdx === -1) {
        throw new Error(`Batch "${batchId}" tidak ditemukan.`);
    }

    const batch = batches[targetIdx];
    const storageKey = batch.type === 'survey' ? STORAGE_KEYS.SURVEYS : STORAGE_KEYS.COMPLAINTS;
    const current = readJsonArray(storageKey);

    let restored;
    let removedCount = 0;

    if (batch.mode === 'replace' && Array.isArray(batch.snapshot_before)) {
        removedCount = current.filter((r) => r && r.import_batch_id === batchId).length;
        restored = batch.snapshot_before;
    } else {
        restored = current.filter((r) => !r || r.import_batch_id !== batchId);
        removedCount = current.length - restored.length;
    }

    writeJsonArray(storageKey, restored);

    batches.splice(targetIdx, 1);
    writeJsonArray(STORAGE_KEYS.IMPORT_BATCHES, batches);

    if (typeof window !== 'undefined' && window.LrsAuditLog && typeof window.LrsAuditLog.record === 'function') {
        window.LrsAuditLog.record({
            module: batch.type === 'survey' ? 'Survei' : 'Keluhan',
            action: `Rollback Import Excel (${batch.type === 'survey' ? 'Survei' : 'Keluhan'})`,
            target_ref: batchId,
            reason: `Menghapus ${removedCount} record dari batch ${batchId}.`,
        });
    }

    triggerAdminDataRefresh();

    return {
        batchId,
        type: batch.type,
        removedCount,
        remainingCount: restored.length,
    };
}

/**
 * Ambil riwayat batch import (opsional filter berdasarkan type: 'survey' | 'complaint').
 */
export function getImportBatchHistory(type = null) {
    const batches = readJsonArray(STORAGE_KEYS.IMPORT_BATCHES);
    if (!type) return batches;
    return batches.filter((b) => b && b.type === type);
}
