import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSurveyTemplateWorkbook, buildComplaintTemplateWorkbook } from '../../resources/js/import/templateGenerator.js';
import { parseSurveyWorkbook, buildSurveyDuplicateKey } from '../../resources/js/import/surveyParser.js';
import { parseComplaintWorkbook } from '../../resources/js/import/complaintParser.js';
import { FALLBACK_TEXT } from '../../resources/js/import/config.js';
import { loadXlsx } from '../../resources/js/import/workbookLoader.js';

const XLSX = await loadXlsx();

function makeWorkbook(sheetName, aoa) {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), sheetName);
    return wb;
}

test('1. Auto-detect kategori tanpa kolom Kategori & saat kolom Kategori berisi teks non-A/B/C atau bertentangan', () => {
    const aoa = [
        ['Tanggal Survei', 'Nama Responden', 'Instansi', 'Proyek', 'Kategori', 'Kpt A1', 'Kps A1', 'Kpt B1', 'Kps B1'],
        // Kategori kosong -> deteksi otomatis A
        ['2025-05-10', 'Andi Pratama', 'PT KAI', 'WBS St. Simpang', '', 5, 5, '', ''],
        // Kategori berisi teks jabatan akibat pergeseran kolom -> deteksi otomatis B
        ['2025-05-11', 'Budi Santoso', 'PT KAI', 'WBS ST. SIMPANG', 'Manajer Operasi', '', '', 4, 4],
        // Kategori tertulis A tetapi skor aktual di B -> prioritaskan B & catat penyesuaian
        ['2025-05-12', 'Citra Dewi', 'PT MRT', 'Proyek PSD', 'A', '', '', 5, 4],
    ];

    const res = parseSurveyWorkbook(XLSX, makeWorkbook('Import Survei', aoa), { existingSurveys: [] });

    assert.equal(res.errors.length, 0);
    assert.equal(res.validRecords.length, 3);
    assert.equal(res.validRecords[0].category_id, 'A');
    assert.equal(res.validRecords[1].category_id, 'B');
    assert.equal(res.validRecords[2].category_id, 'B');
    // Case-insensitive project name unification ("WBS St. Simpang" vs "WBS ST. SIMPANG")
    assert.equal(res.validRecords[0].project_name, res.validRecords[1].project_name);
    assert.ok(res.adjustments.some((a) => a.code === 'category_auto_detected'));
    assert.ok(res.adjustments.some((a) => a.code === 'category_overridden'));
});

test('2. Auto-split baris multi-kategori (A + B + C) menjadi 3 record unik tanpa false duplicate', () => {
    const aoa = [
        [
            'Tanggal Survei', 'Nama Responden', 'Instansi', 'Proyek', 'Bagian', 'Jabatan', 'Saran / Masukan',
            'Kpt A1', 'Kps A1', 'Kpt B1', 'Kps B1', 'Kpt C1', 'Kps C1',
        ],
        [
            '2025-06-15', 'Rudi Hartono', 'PT KAI', 'Persinyalan Lintas Selatan', 'Sintelis', 'VP', 'Bagus sekali',
            5, 5, 4, 4, 5, 4,
        ],
    ];

    const res = parseSurveyWorkbook(XLSX, makeWorkbook('Import Survei', aoa), { existingSurveys: [] });

    assert.equal(res.errors.length, 0);
    assert.equal(res.totalSourceRows, 1);
    assert.equal(res.splitRowCount, 1);
    assert.equal(res.validRecords.length, 3);
    assert.deepEqual(res.breakdown, { A: 1, B: 1, C: 1 });
    assert.equal(res.skippedDuplicates.length, 0);

    const groupIds = new Set(res.validRecords.map((r) => r.respondent_group_id));
    assert.equal(groupIds.size, 1, 'Semua pecahan berbagi respondent_group_id yang sama');

    const refNos = new Set(res.validRecords.map((r) => r.reference_no));
    const dupKeys = new Set(res.validRecords.map((r) => buildSurveyDuplicateKey(r)));
    assert.equal(refNos.size, 3, 'Setiap record pecahan memiliki reference_no unik');
    assert.equal(dupKeys.size, 3, 'Setiap record pecahan memiliki kunci deduplikasi unik per kategori');

    res.validRecords.forEach((rec) => {
        assert.equal(rec.client_name, 'Rudi Hartono');
        assert.equal(rec.client_company, 'PT KAI');
        assert.equal(rec.general_notes, 'Bagus sekali');
        assert.equal(rec.answers.length, 1);
    });
});

test('3. Pemetaan skema Excel lama D1–D4 -> B8–B11 & C6 (serta duplikat Kps C5 kedua) -> C5 sambil melewati C5 lama', () => {
    const aoa = [
        [
            'Tanggal', 'Nama', 'Proyek',
            'Kpt B1', 'Kps B1', 'Kpt D1', 'Kps D1', 'Kpt D4', 'Kps D4',
            'Kpt C1', 'Kps C1', 'Kpt C5', 'Kps C5', 'Kpt C6', 'Kps C5', // Kps C5 kedua = typo Kps C6
        ],
        [
            '2025-07-01', 'Sari Melati', 'Tanjung Karang',
            5, 4, 5, 5, 4, 5,
            4, 4, 2, 2, 5, 4, // C5 lama (2/2) harus dilewati; C6 (5/4) dipetakan ke C5
        ],
    ];

    const res = parseSurveyWorkbook(XLSX, makeWorkbook('All', aoa), { existingSurveys: [] });

    assert.equal(res.errors.length, 0);
    assert.equal(res.validRecords.length, 2, 'Baris dipecah menjadi Kategori B dan Kategori C');

    const recB = res.validRecords.find((r) => r.category_id === 'B');
    const recC = res.validRecords.find((r) => r.category_id === 'C');

    assert.ok(recB);
    assert.deepEqual(
        recB.answers.map((a) => `${a.question_id}:${a.kepentingan}/${a.kepuasan}`),
        ['B1:5/4', 'B8:5/5', 'B11:4/5']
    );

    assert.ok(recC);
    assert.deepEqual(
        recC.answers.map((a) => `${a.question_id}:${a.kepentingan}/${a.kepuasan}`),
        ['C1:4/4', 'C5:5/4']
    );
    assert.ok(res.adjustments.some((a) => a.code === 'd_to_b_mapped'));
    assert.ok(res.adjustments.some((a) => a.code === 'c6_to_c5_mapped'));
});

test('4. Normalisasi tanggal campuran, tahun saja, tanggal kosong (fallback dominan), header dinamis baris 25 & kolom tanggal tanpa header', () => {
    const aoa = [];
    // 24 baris tabulasi / merged cells di atas tabel responden
    for (let i = 0; i < 24; i++) {
        aoa.push([`Ringkasan Tabulasi Baris ${i + 1}`, '', '', '']);
    }
    // Baris 25 (index 24): Header dinamis dengan kolom tanpa header antara No dan Nama, plus dual Nama & dual Proyek
    aoa.push(['No', '', 'Nama', 'Nama', 'Proyek', 'Proyek', 'Kpt A1', 'Kps A1']);
    aoa.push([1, 45677, '', 'Dian Sastro', 'Kontrak Panjang Pengadaan Persinyalan X', 'Tanjung Karang', 5, 5]); // Excel serial 2025-01-20
    aoa.push([2, '1/25/2025 14:30:00', 'Hendra', '', 'Proyek Panjang Y', 'Tanjung Karang', 4, 4]); // US M/D/YYYY
    aoa.push([3, '20/02/2025 09:15:00', 'Wulan', '', 'Tanjung Karang', 'Tanjung Karang', 5, 4]); // ID DD/MM/YYYY
    aoa.push([4, 2025, 'Bambang', '', 'Tanjung Karang', 'Tanjung Karang', 4, 5]); // Tahun saja -> 2025-01-01
    aoa.push([5, '', '', '', 'Tanjung Karang', 'Tanjung Karang', 5, 5]); // Tanggal kosong -> tahun dominan 2025; Nama kosong -> NN (Anonim)
    aoa.push(['Total', '', '', '', '', '', 4.6, 4.6]); // Baris rumus/total -> dilewati

    const res = parseSurveyWorkbook(XLSX, makeWorkbook('TanjungKarang', aoa), { existingSurveys: [] });

    assert.equal(res.errors.length, 0);
    assert.equal(res.validRecords.length, 5);
    assert.equal(res.validRecords[0].project_name, 'Tanjung Karang', 'Prioritaskan nama proyek ringkas');
    assert.equal(res.validRecords[0].client_name, 'Dian Sastro');
    assert.equal(res.validRecords[0].submitted_at.slice(0, 4), '2025');
    assert.equal(res.validRecords[3].submitted_at.slice(0, 10), '2025-01-01');
    assert.equal(res.validRecords[4].submitted_at.slice(0, 10), '2025-01-01');
    assert.equal(res.validRecords[4].client_name, FALLBACK_TEXT.ANONYMOUS_RESPONDENT);
    assert.ok(res.adjustments.some((a) => a.code === 'header_row_detected'));
    assert.ok(res.adjustments.some((a) => a.code === 'date_unnamed_col'));
    assert.ok(res.adjustments.some((a) => a.code === 'date_fallback'));
});

test('5. Pasangan skor parsial (Kpt tanpa Kps), sanitasi skor string/desimal/0, dan default alasan skor < 4', () => {
    const aoa = [
        ['Tanggal Survei', 'Nama Responden', 'Proyek', 'Kpt B1', 'Kps B1', 'Kpt B7', 'Kps B7', 'Kpt B2', 'Kps B2'],
        // B1 lengkap (" 5 " & "3,0" -> low score tanpa alasan), B7 parsial (Kpt=4, Kps kosong), B2 nilai 0 & "-" diabaikan
        ['2025-08-10', 'Fajar Nugraha', 'Interlocking Jawa', ' 5 ', '3,0', '4', '', 0, '-'],
        // Baris tanpa 1 pun skor valid -> masuk Error Validasi
        ['2025-08-11', 'Tanpa Skor', 'Interlocking Jawa', '-', 'N/A', 0, '', '', 'TJ'],
    ];

    const res = parseSurveyWorkbook(XLSX, makeWorkbook('Import Survei', aoa), { existingSurveys: [] });

    assert.equal(res.validRecords.length, 1);
    assert.equal(res.errors.length, 1, 'Hanya baris tanpa 1 pun skor valid yang menjadi Error Validasi');

    const rec = res.validRecords[0];
    assert.equal(rec.category_id, 'B');
    // Hanya pasangan lengkap (B1) yang masuk ke answers untuk CSI
    assert.equal(rec.answers.length, 1);
    assert.equal(rec.answers[0].question_id, 'B1');
    assert.equal(rec.answers[0].kepentingan, 5);
    assert.equal(rec.answers[0].kepuasan, 3);
    assert.equal(rec.answers[0].reason, FALLBACK_TEXT.HISTORICAL_LOW_SCORE_REASON);

    // Pasangan parsial (B7) disimpan terpisah di partial_answers
    assert.equal(rec.partial_answers.length, 1);
    assert.equal(rec.partial_answers[0].question_id, 'B7');
    assert.equal(rec.partial_answers[0].kepentingan, 4);
    assert.equal(rec.partial_answers[0].kepuasan, null);

    assert.ok(res.adjustments.some((a) => a.code === 'partial_score_pair'));
    assert.ok(res.adjustments.some((a) => a.code === 'low_score_default_reason'));
});

test('6. Template resmi Survei & Keluhan tetap lulus round-trip tanpa error', async () => {
    const { wb: srvWb } = await buildSurveyTemplateWorkbook();
    assert.equal(srvWb.SheetNames[0], 'Import Survei');
    const srvRes = parseSurveyWorkbook(XLSX, srvWb, { existingSurveys: [] });
    assert.equal(srvRes.errors.length, 0);
    assert.equal(srvRes.validRecords.length, 3);

    const { wb: cmpWb } = await buildComplaintTemplateWorkbook();
    assert.equal(cmpWb.SheetNames[0], 'Import Keluhan');
    const cmpRes = parseComplaintWorkbook(XLSX, cmpWb, { existingComplaints: [] });
    assert.equal(cmpRes.errors.length, 0);
    assert.equal(cmpRes.validRecords.length, 3);
});
