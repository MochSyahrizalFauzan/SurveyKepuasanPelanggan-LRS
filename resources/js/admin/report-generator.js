/**
 * PT Len Railway Systems — Enterprise Report Generator (PDF A4 & Excel .xlsx via ExcelJS)
 * Mendukung Template A (Customer Satisfaction & Complaint Monitoring Report Per Proyek)
 * dan Template B (Resume Survei & Penanganan Keluhan Keseluruhan / Tahunan),
 * menggunakan kalkulasi terpusat window.LrsCsiEngine serta pencatatan Audit Log otomatis.
 */
(function () {
    'use strict';

    const SURVEY_KEY = 'lrs_survey_data';
    const COMPLAINT_KEY = 'lrs_complaint_data';
    const PROJECT_KEY = 'lrs_projects_data';
    const DEFAULT_TARGET_CSI = 80.0;
    const MIN_RESPONDENTS_PER_CATEGORY = 3;

    const MONTH_NAMES = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const MONTH_SHORT = [
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];
    const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

    const CSI_INTERPRETATION_SCALE = [
        { range: '86% – 100%', label: 'Sangat Memuaskan', min: 86, tier: 'excellent' },
        { range: '71% – 85,99%', label: 'Memuaskan', min: 71, tier: 'good' },
        { range: '51% – 70,99%', label: 'Kurang Memuaskan', min: 51, tier: 'fair' },
        { range: '26% – 50,99%', label: 'Tidak Memuaskan', min: 26, tier: 'poor' },
        { range: '0% – 25,99%', label: 'Sangat Tidak Memuaskan', min: 0, tier: 'bad' }
    ];

    const modalState = {
        reportType: 'annual',
        year: String(new Date().getFullYear()),
        monthFrom: 1,
        monthTo: 12,
        projectKey: 'GENERAL',
        projectYear: String(new Date().getFullYear()),
        projectMonthFrom: 1,
        projectMonthTo: 12,
        rawSurveyScope: 'all',
        rawSurveyCategory: 'all',
        rawSurveyYear: String(new Date().getFullYear()),
        rawSurveyMonthFrom: 1,
        rawSurveyMonthTo: 12,
        rawSurveyDateFrom: '',
        rawSurveyDateTo: '',
        rawComplaintStatus: 'all',
        rawComplaintCategory: 'all',
        rawComplaintSearch: '',
        rawComplaintYear: 'all',
        rawComplaintMonthFrom: 1,
        rawComplaintMonthTo: 12,
        rawComplaintDateFrom: '',
        rawComplaintDateTo: '',
        isOpen: false,
        lastPreviewHasData: false
    };

    function safeNum(val, fallback) {
        const n = Number(val);
        return (isNaN(n) || !isFinite(n)) ? (fallback ?? 0) : n;
    }

    function escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function readArray(key) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function isGeneralRecord(item) {
        if (!item || typeof item !== 'object') return false;
        return item.survey_source === 'general'
            || String(item.project_code || '').trim().toUpperCase() === 'GENERAL'
            || String(item.project_name || '').toLowerCase().includes('survei umum');
    }

    function parseYearMonth(dateInput) {
        if (!dateInput) return { year: '', month: 0 };
        const str = String(dateInput).trim();
        if (!str) return { year: '', month: 0 };
        const m = str.match(/^(\d{4})[-/](\d{1,2})/);
        if (m) {
            return { year: m[1], month: parseInt(m[2], 10) || 0 };
        }
        const dt = new Date(str);
        if (!Number.isNaN(dt.getTime())) {
            return { year: String(dt.getFullYear()), month: dt.getMonth() + 1 };
        }
        return { year: '', month: 0 };
    }

    function formatWibDateOnly(dateInput) {
        const dt = dateInput ? new Date(dateInput) : new Date();
        if (Number.isNaN(dt.getTime())) return String(dateInput || '-');
        try {
            return new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            }).format(dt);
        } catch (e) {
            return dt.toISOString().slice(0, 10);
        }
    }

    function formatWibDateTime(dateInput) {
        const dt = dateInput ? new Date(dateInput) : new Date();
        if (Number.isNaN(dt.getTime())) return String(dateInput || '-');
        try {
            return new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            }).format(dt) + ' WIB';
        } catch (e) {
            return dt.toISOString().slice(0, 16).replace('T', ' ') + ' WIB';
        }
    }

    function formatPctId(val, hasData) {
        if (!hasData) return 'NIHIL';
        return `${safeNum(val).toFixed(2).replace('.', ',')}%`;
    }

    function slugifyFilename(str) {
        return String(str || 'Proyek')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 50) || 'Proyek';
    }

    /**
     * Skala Interpretasi CSI Resmi PT Len Railway Systems.
     */
    function interpretCsiScore(csiPct, hasData) {
        if (!hasData) {
            return { label: 'NIHIL', upper: 'NIHIL', tier: 'nihil' };
        }
        const score = safeNum(csiPct);
        const match = CSI_INTERPRETATION_SCALE.find(item => score >= item.min)
            || CSI_INTERPRETATION_SCALE[CSI_INTERPRETATION_SCALE.length - 1];
        return {
            label: match.label,
            upper: match.label.toUpperCase(),
            tier: match.tier
        };
    }

    function matchesWithinRange(dateInput, year, monthFrom, monthTo) {
        if (typeof window.isWithinSelectedPeriod === 'function') {
            return window.isWithinSelectedPeriod(dateInput, year, monthFrom, monthTo);
        }
        const cleanYear = String(year || 'all').trim();
        if (!cleanYear || cleanYear === 'all') return true;
        if (!dateInput) return false;
        const d = new Date(dateInput);
        if (Number.isNaN(d.getTime())) return false;
        const targetYear = parseInt(cleanYear, 10);
        if (Number.isNaN(targetYear)) return true;
        const mFrom = Math.min(12, Math.max(1, parseInt(monthFrom, 10) || 1));
        const mTo = Math.min(12, Math.max(mFrom, parseInt(monthTo, 10) || 12));
        const start = new Date(targetYear, mFrom - 1, 1, 0, 0, 0, 0);
        const end = new Date(targetYear, mTo, 0, 23, 59, 59, 999);
        const ts = d.getTime();
        return ts >= start.getTime() && ts <= end.getTime();
    }

    function buildPeriodContext(year, monthFromOrLegacy, monthToArg) {
        const rawYear = String(year || 'all').trim();
        const isAllYears = rawYear === 'all' || rawYear === '';
        const targetYear = isAllYears ? 'all' : rawYear;

        let monthFrom = 1;
        let monthTo = 12;

        if (monthToArg !== undefined && monthToArg !== null && monthToArg !== '') {
            monthFrom = Math.min(12, Math.max(1, parseInt(monthFromOrLegacy, 10) || 1));
            monthTo = Math.min(12, Math.max(monthFrom, parseInt(monthToArg, 10) || 12));
        } else {
            const rawLegacy = String(monthFromOrLegacy || 'all').trim();
            if (rawLegacy !== 'all' && rawLegacy !== '') {
                const parsedM = Math.min(12, Math.max(1, parseInt(rawLegacy, 10) || 12));
                monthFrom = 1;
                monthTo = parsedM;
            }
        }

        const isFullYear = isAllYears || (monthFrom === 1 && monthTo === 12);
        const monthNum = monthTo;
        const fromName = MONTH_NAMES[monthFrom - 1];
        const toName = MONTH_NAMES[monthTo - 1];
        const romanMonth = ROMAN_MONTHS[monthTo - 1];

        let cumulativeLabel = 'Semua Tahun (Seluruh Periode)';
        let monthlyLabel = 'Semua Tahun';
        let periodSlug = 'Semua-Periode';

        if (!isAllYears) {
            if (monthFrom === 1 && monthTo === 12) {
                cumulativeLabel = `Januari – Desember ${targetYear} (Penuh)`;
                monthlyLabel = `Tahunan Penuh ${targetYear}`;
                periodSlug = `${targetYear}-Full`;
            } else if (monthFrom === monthTo) {
                cumulativeLabel = `${toName} ${targetYear}`;
                monthlyLabel = `${toName} ${targetYear}`;
                periodSlug = `${targetYear}-${MONTH_SHORT[monthTo - 1]}`;
            } else {
                cumulativeLabel = `${fromName} – ${toName} ${targetYear}`;
                monthlyLabel = `${toName} ${targetYear}`;
                periodSlug = `${targetYear}-${MONTH_SHORT[monthFrom - 1]}-${MONTH_SHORT[monthTo - 1]}`;
            }
        }

        return {
            year: targetYear,
            isAllYears,
            monthFilter: isFullYear ? 'all' : String(monthNum).padStart(2, '0'),
            monthFrom,
            monthTo,
            monthNum,
            isFullYear,
            romanMonth,
            periodSlug,
            monthlyLabel,
            cumulativeLabel,
            isInMonthlyPeriod(dateInput) {
                if (isAllYears) return true;
                return matchesWithinRange(dateInput, targetYear, monthTo, monthTo);
            },
            isInCumulativePeriod(dateInput) {
                if (isAllYears) return true;
                return matchesWithinRange(dateInput, targetYear, monthFrom, monthTo);
            }
        };
    }

    function getCategoriesMetadata() {
        const categories = (window.LrsCsiEngine && typeof window.LrsCsiEngine.getCategories === 'function')
            ? window.LrsCsiEngine.getCategories()
            : [];

        const validCodeToPhase = {};
        const k3lCodes = new Set();
        const indicatorTextMap = {};

        categories.forEach(cat => {
            const cCode = String(cat && cat.code ? cat.code : '').trim().toUpperCase();
            if (!cCode) return;
            (Array.isArray(cat.indicators) ? cat.indicators : []).forEach(ind => {
                const qCode = String(ind && ind.code ? ind.code : '').trim().toUpperCase();
                if (!qCode) return;
                validCodeToPhase[qCode] = cCode;
                indicatorTextMap[qCode] = ind.text || qCode;
                const text = String(ind.text || '');
                if (cCode === 'B' && (/\b(k3l|apd|hse|keselamatan)\b/i.test(text) || ['B8', 'B9', 'B10', 'B11'].includes(qCode))) {
                    k3lCodes.add(qCode);
                }
            });
        });

        if (k3lCodes.size === 0) {
            ['B8', 'B9', 'B10', 'B11'].forEach(c => k3lCodes.add(c));
        }

        return { categories, validCodeToPhase, k3lCodes, indicatorTextMap };
    }

    /**
     * Hitung CSI menggunakan engine terpusat csi-engine.js serta pecah menjadi
     * 4 kategori resmi laporan: Layanan & Dukungan (A), Saat Proyek (B non-K3L),
     * Pemeliharaan Proyek (C), dan sub-skor K3L (B8-B11/K3L).
     */
    function computeFourCategoryMetrics(surveysSubset) {
        const surveys = Array.isArray(surveysSubset) ? surveysSubset : [];
        const csi = (window.LrsCsiEngine && typeof window.LrsCsiEngine.compute === 'function')
            ? window.LrsCsiEngine.compute({ surveys, projectFilter: 'all', categoryFilter: 'all' })
            : { respondentCount: 0, hasData: false, rows: [], phaseStats: {}, totalSumI: 0, totalSumIxS: 0, avgI: 0, avgS: 0, csiTotal: 0 };

        const { validCodeToPhase, k3lCodes } = getCategoriesMetadata();

        const groups = {
            a: { key: 'a', label: 'a. Layanan & Dukungan', shortLabel: 'Layanan & Dukungan', sumI: 0, sumIxS: 0, ratedCount: 0, respondentCount: 0 },
            b: { key: 'b', label: 'b. Saat Proyek', shortLabel: 'Saat Proyek', sumI: 0, sumIxS: 0, ratedCount: 0, respondentCount: 0 },
            c: { key: 'c', label: 'c. Pemeliharaan Proyek', shortLabel: 'Pemeliharaan Proyek', sumI: 0, sumIxS: 0, ratedCount: 0, respondentCount: 0 },
            d: { key: 'd', label: 'd. K3L', shortLabel: 'K3L', sumI: 0, sumIxS: 0, ratedCount: 0, respondentCount: 0 }
        };

        (csi.rows || []).forEach(r => {
            if (!r || !r.hasRatings) return;
            let targetKey = 'b';
            if (r.categoryCode === 'A') targetKey = 'a';
            else if (r.categoryCode === 'C') targetKey = 'c';
            else if (r.categoryCode === 'B') targetKey = k3lCodes.has(r.code) ? 'd' : 'b';

            groups[targetKey].sumI = safeNum(groups[targetKey].sumI + safeNum(r.indexI));
            groups[targetKey].sumIxS = safeNum(groups[targetKey].sumIxS + safeNum(r.impSatisf));
            groups[targetKey].ratedCount++;
        });

        surveys.forEach(s => {
            if (!s || typeof s !== 'object') return;
            const touched = new Set();
            const answers = Array.isArray(s.answers) ? s.answers : [];
            answers.forEach(a => {
                const qId = String(a && a.question_id ? a.question_id : '').trim().toUpperCase();
                const phase = validCodeToPhase[qId] || (qId.charAt(0) || '');
                if (phase === 'A') touched.add('a');
                else if (phase === 'C') touched.add('c');
                else if (phase === 'B') {
                    if (k3lCodes.has(qId)) touched.add('d');
                    else touched.add('b');
                }
            });

            if (touched.size === 0) {
                const catId = String(s.category_id || '').trim().toUpperCase();
                if (catId === 'A') touched.add('a');
                else if (catId === 'B') touched.add('b');
                else if (catId === 'C') touched.add('c');
            }

            touched.forEach(k => {
                if (groups[k]) groups[k].respondentCount++;
            });
        });

        const categoryList = ['a', 'b', 'c', 'd'].map(k => {
            const g = groups[k];
            const hasRatings = g.ratedCount > 0 && g.sumI > 0;
            const csiPct = hasRatings ? safeNum(g.sumIxS / g.sumI) : 0;
            return {
                key: g.key,
                label: g.label,
                shortLabel: g.shortLabel,
                respondentCount: g.respondentCount,
                ratedCount: g.ratedCount,
                hasRatings,
                csiPct,
                interpretation: interpretCsiScore(csiPct, hasRatings)
            };
        });

        return {
            csi,
            categories: categoryList,
            byKey: {
                a: categoryList[0],
                b: categoryList[1],
                c: categoryList[2],
                d: categoryList[3]
            },
            totalRespondents: surveys.length,
            totalCsiPct: safeNum(csi.csiTotal),
            hasTotalData: Boolean(csi.hasData),
            totalInterpretation: interpretCsiScore(csi.csiTotal, Boolean(csi.hasData))
        };
    }

    function matchesProjectKey(record, projectKey, projectObj, isSurveyRecord) {
        const cleanKey = String(projectKey || '').trim();
        if (!cleanKey || cleanKey === 'all') return true;
        if (cleanKey === 'GENERAL') {
            return isGeneralRecord(record);
        }
        if (isSurveyRecord && isGeneralRecord(record)) return false;
        if (!isSurveyRecord && isGeneralRecord(record)) return false;

        const targetLower = cleanKey.toLowerCase();
        const codeLower = projectObj && projectObj.code ? String(projectObj.code).trim().toLowerCase() : '';
        const nameLower = projectObj && projectObj.name ? String(projectObj.name).trim().toLowerCase() : targetLower;

        const recName = String(record.project_name || '').trim().toLowerCase();
        const recCode = String(record.project_code || '').trim().toLowerCase();

        return recName === nameLower
            || recName === targetLower
            || (codeLower && recCode === codeLower)
            || recCode === targetLower;
    }

    function resolveProjectProfile(projectKey, masterProjects, matchedSurveys) {
        const cleanKey = String(projectKey || 'GENERAL').trim();
        if (cleanKey === 'GENERAL') {
            return {
                indexNo: 'GEN',
                key: 'GENERAL',
                code: 'GENERAL',
                name: 'Survei Umum (Non-Kontrak)',
                client: 'Responden Umum / Eksternal',
                pic: 'Layanan Umum LRS',
                status: 'Aktif'
            };
        }

        const keyLower = cleanKey.toLowerCase();
        const idx = masterProjects.findIndex(p =>
            p && (String(p.name || '').trim().toLowerCase() === keyLower
                || String(p.code || '').trim().toLowerCase() === keyLower)
        );
        const found = idx >= 0 ? masterProjects[idx] : null;

        const personnelSet = new Set();
        matchedSurveys.forEach(s => {
            const pName = String(s && s.accompanying_personnel ? s.accompanying_personnel : '').trim();
            if (pName) personnelSet.add(pName);
        });

        const indexNo = idx >= 0 ? String(idx + 1).padStart(3, '0') : '001';
        if (found) {
            return {
                indexNo,
                key: found.name || cleanKey,
                code: found.code || '-',
                name: found.name || cleanKey,
                client: found.client || 'Klien PT Len Railway Systems',
                pic: personnelSet.size > 0 ? Array.from(personnelSet).join(', ') : 'Tim Manajemen Proyek LRS',
                status: found.status || 'Aktif'
            };
        }

        const sample = matchedSurveys[0] || {};
        return {
            indexNo,
            key: cleanKey,
            code: sample.project_code || '-',
            name: sample.project_name || cleanKey,
            client: sample.client_role || sample.client_name || '-',
            pic: personnelSet.size > 0 ? Array.from(personnelSet).join(', ') : '-',
            status: 'Aktif'
        };
    }

    /**
     * Ekstrak Feedback/Masukan dari survei (Saran umum -> FYI, Alasan skor < 4 -> Perlu Tindak Lanjut),
     * terpisah dari Keluhan (lrs_complaint_data).
     */
    function extractFeedbackFromSurveys(surveysList, periodCtx) {
        const { indicatorTextMap } = getCategoriesMetadata();
        const items = [];

        surveysList.forEach(s => {
            if (!s || typeof s !== 'object') return;
            const dateStr = s.submitted_at || s.created_at || s.date || '';
            const isMonthly = periodCtx ? periodCtx.isInMonthlyPeriod(dateStr) : true;
            const periodLabel = isMonthly ? 'Bulan Ini' : 'Akumulasi';
            const projectName = isGeneralRecord(s) ? 'Survei Umum (Non-Kontrak)' : (s.project_name || '-');
            const catLabel = s.category_name || `Kategori ${s.category_id || '-'}`;

            const genText = String(s.general_feedback || s.suggestion || s.general_notes || '').trim();
            if (genText) {
                items.push({
                    dateRaw: dateStr,
                    dateFormatted: formatWibDateOnly(dateStr),
                    periodLabel,
                    isMonthly,
                    projectName,
                    category: catLabel,
                    summary: `${s.reference_no || 'SRV'}: ${genText}`,
                    status: 'FYI',
                    type: 'general'
                });
            }

            (Array.isArray(s.answers) ? s.answers : []).forEach(a => {
                if (!a || typeof a !== 'object') return;
                const sat = safeNum(a.kepuasan ?? a.satisfaction ?? a.sat, 0);
                if (sat >= 1 && sat < 4) {
                    const qCode = String(a.question_id || '').trim().toUpperCase();
                    const indText = indicatorTextMap[qCode] || a.indicator_text || qCode || '-';
                    const reasonText = String(a.reason || 'Skor rendah tanpa keterangan tertulis').trim();
                    items.push({
                        dateRaw: dateStr,
                        dateFormatted: formatWibDateOnly(dateStr),
                        periodLabel,
                        isMonthly,
                        projectName,
                        category: `${catLabel} (${qCode})`,
                        summary: `[${qCode}] ${indText} (Skor ${sat}/5): ${reasonText}`,
                        status: 'Perlu Tindak Lanjut',
                        type: 'low_score',
                        score: sat,
                        indicatorCode: qCode
                    });
                }
            });
        });

        items.sort((a, b) => new Date(b.dateRaw || 0).getTime() - new Date(a.dateRaw || 0).getTime());
        return items;
    }

    function mapComplaints(complaintsList, periodCtx) {
        const items = complaintsList.map(c => {
            const dateStr = c.created_at || c.submitted_at || c.date || '';
            const isMonthly = periodCtx ? periodCtx.isInMonthlyPeriod(dateStr) : true;
            const slaHours = safeNum(c.sla_hours, 24);
            let targetCloseStr = '-';
            const startMs = new Date(dateStr).getTime();
            if (!Number.isNaN(startMs) && startMs > 0) {
                targetCloseStr = formatWibDateOnly(new Date(startMs + slaHours * 3600000).toISOString());
            }

            return {
                ticketId: c.ticket_id || c.ticket_number || c.id || '-',
                dateRaw: dateStr,
                dateFormatted: formatWibDateOnly(dateStr),
                periodLabel: isMonthly ? 'Bulan Ini' : 'Akumulasi',
                isMonthly,
                projectName: isGeneralRecord(c) ? 'Survei Umum (Non-Kontrak)' : (c.project_name || '-'),
                category: c.category || '-',
                urgency: c.urgency || 'Sedang',
                status: c.status || 'Open',
                summary: c.title || c.subject || c.description || '-',
                correctivePlan: String(c.action_taken || c.capa || c.root_cause || c.rca || 'Dalam koordinasi tim terkait').trim(),
                preventivePlan: String(c.preventive_action || c.capa || 'Evaluasi & pengawasan prosedur mutu proyek').trim(),
                actionTaken: String(c.action_taken || c.capa || 'Menunggu verifikasi tindak lanjut').trim(),
                targetClose: targetCloseStr,
                pic: c.pic_name || c.pic || 'Belum Ditugaskan'
            };
        });

        items.sort((a, b) => new Date(b.dateRaw || 0).getTime() - new Date(a.dateRaw || 0).getTime());
        return items;
    }

    /**
     * =========================================================================
     * TEMPLATE A: BUILD DATASET RESUME PER PROYEK
     * =========================================================================
     */
    function buildProjectReportData(projectKey, year, monthFrom, monthTo) {
        const cleanKey = String(projectKey || 'GENERAL').trim();
        const periodCtx = buildPeriodContext(year, monthFrom, monthTo);
        const allSurveys = readArray(SURVEY_KEY);
        const allComplaints = readArray(COMPLAINT_KEY);
        const masterProjects = readArray(PROJECT_KEY);

        const matchedMaster = masterProjects.find(p =>
            p && (String(p.name || '').trim().toLowerCase() === cleanKey.toLowerCase()
                || String(p.code || '').trim().toLowerCase() === cleanKey.toLowerCase())
        );

        const projAllSurveys = allSurveys.filter(s => matchesProjectKey(s, cleanKey, matchedMaster, true));
        const projAllComplaints = allComplaints.filter(c => matchesProjectKey(c, cleanKey, matchedMaster, false));

        const monthlySurveys = projAllSurveys.filter(s => periodCtx.isInMonthlyPeriod(s.submitted_at || s.created_at || s.date));
        const cumulativeSurveys = projAllSurveys.filter(s => periodCtx.isInCumulativePeriod(s.submitted_at || s.created_at || s.date));

        const monthlyComplaintsRaw = projAllComplaints.filter(c => periodCtx.isInMonthlyPeriod(c.created_at || c.submitted_at || c.date));
        const cumulativeComplaintsRaw = projAllComplaints.filter(c => periodCtx.isInCumulativePeriod(c.created_at || c.submitted_at || c.date));

        const profile = resolveProjectProfile(cleanKey, masterProjects, cumulativeSurveys.length ? cumulativeSurveys : projAllSurveys);
        const monthlyMetrics = computeFourCategoryMetrics(monthlySurveys);
        const cumulativeMetrics = computeFourCategoryMetrics(cumulativeSurveys);

        const isMaintenanceNotStarted = (cumulativeMetrics.byKey.a.respondentCount > 0 || cumulativeMetrics.byKey.b.respondentCount > 0)
            && cumulativeMetrics.byKey.c.respondentCount === 0
            && !String(profile.status || '').toLowerCase().includes('pemeliharaan');

        const categoryRows = ['a', 'b', 'c', 'd'].map(k => {
            const mCat = monthlyMetrics.byKey[k];
            const cCat = cumulativeMetrics.byKey[k];
            const totalCount = cCat.respondentCount;
            const shortage = Math.max(0, MIN_RESPONDENTS_PER_CATEGORY - totalCount);
            const shortageNote = (k === 'c' && totalCount === 0 && isMaintenanceNotStarted)
                ? 'Belum Tahap Maintenance'
                : '';
            return {
                key: k,
                label: cCat.label,
                shortLabel: cCat.shortLabel,
                monthlyCount: mCat.respondentCount,
                cumulativeCount: cCat.respondentCount,
                totalCount,
                minRequired: MIN_RESPONDENTS_PER_CATEGORY,
                shortage,
                shortageNote,
                csiPct: cCat.csiPct,
                hasRatings: cCat.hasRatings,
                csiDisplay: formatPctId(cCat.csiPct, cCat.hasRatings),
                interpretation: cCat.interpretation
            };
        });

        const totalShortageSum = categoryRows.slice(0, 3).reduce((acc, r) => acc + r.shortage, 0);
        const totalRow = {
            label: 'TOTAL',
            monthlyCount: monthlySurveys.length,
            cumulativeCount: cumulativeSurveys.length,
            totalCount: cumulativeSurveys.length,
            minRequired: MIN_RESPONDENTS_PER_CATEGORY * 3,
            shortage: totalShortageSum,
            csiPct: cumulativeMetrics.totalCsiPct,
            hasRatings: cumulativeMetrics.hasTotalData,
            csiDisplay: formatPctId(cumulativeMetrics.totalCsiPct, cumulativeMetrics.hasTotalData),
            interpretation: cumulativeMetrics.totalInterpretation
        };

        const complaintDetails = mapComplaints(cumulativeComplaintsRaw, periodCtx);
        const feedbackDetails = extractFeedbackFromSurveys(cumulativeSurveys, periodCtx);

        const monthlyComplaints = complaintDetails.filter(c => c.isMonthly);
        const monthlyFeedback = feedbackDetails.filter(f => f.isMonthly);
        const monthlyComplaintsResolved = monthlyComplaints.filter(c => String(c.status).toLowerCase() === 'resolved').length;
        const cumulativeComplaintsResolved = complaintDetails.filter(c => String(c.status).toLowerCase() === 'resolved').length;
        const monthlyFeedbackLow = monthlyFeedback.filter(f => f.type === 'low_score').length;
        const cumulativeFeedbackLow = feedbackDetails.filter(f => f.type === 'low_score').length;

        const notes = [];
        const shortageCats = categoryRows.slice(0, 3).filter(r => r.shortage > 0);
        if (shortageCats.length > 0) {
            const desc = shortageCats.map(r => `${r.shortLabel} (kurang ${r.shortage}${r.shortageNote ? ` — ${r.shortageNote}` : ''})`).join('; ');
            notes.push(`Kuota minimal 3 responden per kategori belum terpenuhi pada: ${desc}. Tim terkait dimohon mengkoordinasikan pengiriman kuesioner.`);
        } else if (cumulativeSurveys.length > 0) {
            notes.push('Seluruh kategori utama (Layanan & Dukungan, Saat Proyek, Pemeliharaan) telah memenuhi kuota minimal 3 responden.');
        }

        const lowestCat = categoryRows.filter(r => r.hasRatings).sort((x, y) => x.csiPct - y.csiPct)[0];
        if (lowestCat) {
            notes.push(`Kategori dengan skor terendah adalah ${lowestCat.shortLabel} (${lowestCat.csiDisplay} — ${lowestCat.interpretation.label}), disarankan menjadi fokus evaluasi peningkatan mutu.`);
        }

        const openCount = complaintDetails.filter(c => String(c.status).toLowerCase() !== 'resolved').length;
        if (openCount > 0) {
            notes.push(`Terdapat ${openCount} tiket keluhan yang masih berstatus Open/In Progress dan memerlukan pemantauan penyelesaian CAPA.`);
        } else {
            notes.push('Tidak terdapat keluhan terbuka (Open/In Progress) pada cakupan periode proyek ini.');
        }

        const docNumber = `${profile.indexNo}/CSCM/GRCMS/${periodCtx.romanMonth}/${periodCtx.year}`;

        return {
            type: 'project',
            docNumber,
            title: 'CUSTOMER SATISFACTION & COMPLAINT MONITORING REPORT',
            subtitle: 'Periode Bulanan & Akumulasi',
            periodCtx,
            reportDateWib: formatWibDateTime(),
            preparedBy: 'Tim Sistem Manajemen',
            profile,
            hasAnyData: cumulativeSurveys.length > 0 || complaintDetails.length > 0,
            kpi: {
                csiScore: cumulativeMetrics.totalCsiPct,
                csiDisplay: formatPctId(cumulativeMetrics.totalCsiPct, cumulativeMetrics.hasTotalData),
                hasSurveyData: cumulativeMetrics.hasTotalData,
                interpretation: cumulativeMetrics.totalInterpretation,
                totalRespondents: cumulativeSurveys.length,
                lowScoreCount: cumulativeFeedbackLow,
                totalComplaints: complaintDetails.length,
                monthlyComplaintsCount: monthlyComplaints.length
            },
            categoryRows,
            totalRow,
            indicatorMatrixRows: cumulativeMetrics.csi.rows || [],
            csiAggregate: cumulativeMetrics.csi,
            monitoringSummary: {
                monthlyComplaintsCount: monthlyComplaints.length,
                monthlyComplaintsResolved,
                monthlyComplaintsStatus: monthlyComplaints.length === 0 ? 'NIHIL' : `${monthlyComplaintsResolved}/${monthlyComplaints.length} Selesai`,
                cumulativeComplaintsCount: complaintDetails.length,
                cumulativeComplaintsResolved,
                cumulativeComplaintsStatus: complaintDetails.length === 0 ? 'NIHIL' : `${cumulativeComplaintsResolved}/${complaintDetails.length} Selesai`,
                monthlyFeedbackCount: monthlyFeedback.length,
                monthlyFeedbackStatus: monthlyFeedback.length === 0 ? 'NIHIL' : (monthlyFeedbackLow > 0 ? `${monthlyFeedbackLow} Perlu TL` : 'FYI'),
                cumulativeFeedbackCount: feedbackDetails.length,
                cumulativeFeedbackStatus: feedbackDetails.length === 0 ? 'NIHIL' : (cumulativeFeedbackLow > 0 ? `${cumulativeFeedbackLow} Perlu TL` : 'FYI')
            },
            complaintDetails,
            feedbackDetails,
            notesAndRecommendations: notes
        };
    }

    /**
     * =========================================================================
     * TEMPLATE B: BUILD DATASET RESUME KESELURUHAN / TAHUNAN
     * =========================================================================
     */
    function buildAnnualReportData(year, monthFrom, monthTo) {
        const periodCtx = buildPeriodContext(year, monthFrom, monthTo);
        const allSurveys = readArray(SURVEY_KEY);
        const allComplaints = readArray(COMPLAINT_KEY);
        const masterProjects = readArray(PROJECT_KEY);

        const monthlySurveys = allSurveys.filter(s => periodCtx.isInMonthlyPeriod(s.submitted_at || s.created_at || s.date));
        const cumulativeSurveys = allSurveys.filter(s => periodCtx.isInCumulativePeriod(s.submitted_at || s.created_at || s.date));

        const monthlyComplaintsRaw = allComplaints.filter(c => periodCtx.isInMonthlyPeriod(c.created_at || c.submitted_at || c.date));
        const cumulativeComplaintsRaw = allComplaints.filter(c => periodCtx.isInCumulativePeriod(c.created_at || c.submitted_at || c.date));

        const monthlyMetrics = computeFourCategoryMetrics(monthlySurveys);
        const cumulativeMetrics = computeFourCategoryMetrics(cumulativeSurveys);

        // Seksi 1: Responden Yang Masuk Di Bulan Ini (proyek + kategori)
        const monthlyBreakdownMap = new Map();
        monthlySurveys.forEach(s => {
            const projName = isGeneralRecord(s) ? 'Survei Umum (Non-Kontrak)' : (s.project_name || 'Proyek Lainnya');
            const catLabel = s.category_name || `Kategori ${s.category_id || '-'}`;
            const mapKey = `${projName}::${catLabel}`;
            if (!monthlyBreakdownMap.has(mapKey)) {
                monthlyBreakdownMap.set(mapKey, { projectName: projName, categoryLabel: catLabel, count: 0 });
            }
            monthlyBreakdownMap.get(mapKey).count++;
        });
        const section1Respondents = Array.from(monthlyBreakdownMap.values()).map((row, idx) => ({
            no: idx + 1,
            projectName: row.projectName,
            categoryLabel: row.categoryLabel,
            count: row.count
        }));

        // Seksi 2: Update Nilai CSI (4 kategori + TOTAL)
        const section2CsiUpdates = ['a', 'b', 'c', 'd'].map(k => {
            const mCat = monthlyMetrics.byKey[k];
            const cCat = cumulativeMetrics.byKey[k];
            return {
                key: k,
                label: cCat.shortLabel,
                csiMonthly: mCat.csiPct,
                hasMonthly: mCat.hasRatings,
                monthlyDisplay: formatPctId(mCat.csiPct, mCat.hasRatings),
                csiCumulative: cCat.csiPct,
                hasCumulative: cCat.hasRatings,
                cumulativeDisplay: formatPctId(cCat.csiPct, cCat.hasRatings),
                interpretation: cCat.interpretation
            };
        });
        const section2Total = {
            label: 'TOTAL',
            csiMonthly: monthlyMetrics.totalCsiPct,
            hasMonthly: monthlyMetrics.hasTotalData,
            monthlyDisplay: formatPctId(monthlyMetrics.totalCsiPct, monthlyMetrics.hasTotalData),
            csiCumulative: cumulativeMetrics.totalCsiPct,
            hasCumulative: cumulativeMetrics.hasTotalData,
            cumulativeDisplay: formatPctId(cumulativeMetrics.totalCsiPct, cumulativeMetrics.hasTotalData),
            interpretation: cumulativeMetrics.totalInterpretation
        };

        // Seksi 3: Proyek Yang Masih Kekurangan Responden (kuota minimal 3 per kategori A, B, C)
        const contractProjects = new Map();
        masterProjects.forEach(p => {
            if (!p || !p.name) return;
            contractProjects.set(String(p.name).trim().toLowerCase(), { name: p.name, code: p.code || '-', obj: p });
        });
        cumulativeSurveys.forEach(s => {
            if (isGeneralRecord(s)) return;
            const pName = String(s.project_name || '').trim();
            if (!pName) return;
            const key = pName.toLowerCase();
            if (!contractProjects.has(key)) {
                contractProjects.set(key, { name: pName, code: s.project_code || '-', obj: null });
            }
        });

        const section3Shortages = [];
        const projectComparisons = [];
        Array.from(contractProjects.values()).forEach((proj, idx) => {
            const pSurveys = cumulativeSurveys.filter(s => matchesProjectKey(s, proj.name, proj.obj, true));
            const pComplaints = cumulativeComplaintsRaw.filter(c => matchesProjectKey(c, proj.name, proj.obj, false));
            const pMetrics = computeFourCategoryMetrics(pSurveys);

            const shortageA = Math.max(0, MIN_RESPONDENTS_PER_CATEGORY - pMetrics.byKey.a.respondentCount);
            const shortageB = Math.max(0, MIN_RESPONDENTS_PER_CATEGORY - pMetrics.byKey.b.respondentCount);
            const shortageC = Math.max(0, MIN_RESPONDENTS_PER_CATEGORY - pMetrics.byKey.c.respondentCount);

            section3Shortages.push({
                no: idx + 1,
                projectName: proj.name,
                shortageA,
                shortageB,
                shortageC
            });

            projectComparisons.push({
                projectName: proj.name,
                contractCode: proj.code,
                respondentCount: pSurveys.length,
                csiPct: pMetrics.totalCsiPct,
                hasSurveyData: pMetrics.hasTotalData,
                csiDisplay: formatPctId(pMetrics.totalCsiPct, pMetrics.hasTotalData),
                interpretation: pMetrics.totalInterpretation.label,
                complaintCount: pComplaints.length
            });
        });

        // Seksi 4 & 5: Keluhan & Feedback Bulan Ini
        const section4MonthlyComplaints = mapComplaints(monthlyComplaintsRaw, periodCtx);
        const section5MonthlyFeedback = extractFeedbackFromSurveys(monthlySurveys, periodCtx);
        const allCumulativeFeedback = extractFeedbackFromSurveys(cumulativeSurveys, periodCtx);

        // Seksi 6: Keluhan Yang Belum Close (Open / In Progress dalam periode akumulasi/keseluruhan tahun)
        const section6OpenComplaints = mapComplaints(cumulativeComplaintsRaw, periodCtx)
            .filter(c => String(c.status).toLowerCase() !== 'resolved')
            .map((c, idx) => ({
                no: idx + 1,
                ticketId: c.ticketId,
                dateFormatted: c.dateFormatted,
                projectName: c.projectName,
                category: c.category,
                complaint: c.summary,
                correctivePlan: c.correctivePlan,
                preventivePlan: c.preventivePlan,
                targetClose: c.targetClose,
                status: c.status
            }));

        const projectsWithShortage = section3Shortages.filter(p => p.shortageA > 0 || p.shortageB > 0 || p.shortageC > 0).length;
        const autoNotes = [
            `Pada periode ${periodCtx.monthlyLabel}, tercatat ${monthlySurveys.length} responden survei baru (akumulasi ${periodCtx.cumulativeLabel}: ${cumulativeSurveys.length} responden).`,
            projectsWithShortage > 0
                ? `Sebanyak ${projectsWithShortage} dari ${section3Shortages.length} proyek aktif masih belum memenuhi kuota minimal 3 responden per kategori dan memerlukan tindak lanjut tim Sales, Proyek, dan Maintenance.`
                : (section3Shortages.length > 0
                    ? `Seluruh ${section3Shortages.length} proyek aktif telah memenuhi kuota minimal 3 responden per kategori.`
                    : 'Belum terdapat daftar proyek kontrak yang terdaftar.'),
            section6OpenComplaints.length > 0
                ? `Masih terdapat ${section6OpenComplaints.length} tiket keluhan pelanggan berstatus Open/In Progress yang dipantau penyelesaiannya sesuai target SLA.`
                : 'Seluruh keluhan pelanggan pada periode ini telah berstatus Resolved (NIHIL keluhan terbuka).'
        ];

        const topPriorities = (cumulativeMetrics.csi.rows || [])
            .filter(r => r && r.hasRatings)
            .slice()
            .sort((a, b) => (safeNum(a.gap) - safeNum(b.gap)) || (safeNum(a.indexS) - safeNum(b.indexS)))
            .slice(0, 5);

        return {
            type: 'annual',
            docNumber: `001/RSM/GRCMS/${periodCtx.romanMonth}/${periodCtx.year}`,
            title: 'RESUME SURVEI KEPUASAN PELANGGAN & PENANGANAN KELUHAN PELANGGAN',
            subtitle: 'Periode Bulan Ini & Update Akumulasi',
            periodCtx,
            reportDateWib: formatWibDateTime(),
            preparedBy: 'Tim Sistem Manajemen',
            hasAnyData: cumulativeSurveys.length > 0 || cumulativeComplaintsRaw.length > 0,
            kpi: {
                monthlyRespondents: monthlySurveys.length,
                cumulativeRespondents: cumulativeSurveys.length,
                csiMonthly: monthlyMetrics.totalCsiPct,
                hasMonthlySurveyData: monthlyMetrics.hasTotalData,
                csiMonthlyDisplay: formatPctId(monthlyMetrics.totalCsiPct, monthlyMetrics.hasTotalData),
                interpretationMonthly: monthlyMetrics.totalInterpretation,
                csiScore: cumulativeMetrics.totalCsiPct,
                hasSurveyData: cumulativeMetrics.hasTotalData,
                csiDisplay: formatPctId(cumulativeMetrics.totalCsiPct, cumulativeMetrics.hasTotalData),
                interpretation: cumulativeMetrics.totalInterpretation,
                lowScoreCount: allCumulativeFeedback.filter(f => f.type === 'low_score').length,
                totalComplaints: cumulativeComplaintsRaw.length
            },
            section1Respondents,
            totalMonthlyRespondents: monthlySurveys.length,
            section2CsiUpdates,
            section2Total,
            section3Shortages,
            section4MonthlyComplaints,
            section5MonthlyFeedback,
            section6OpenComplaints,
            projectComparisons,
            topPriorities,
            autoNotes
        };
    }

    /**
     * =========================================================================
     * HTML PRINT ENGINE (PDF SIAP CETAK A4)
     * =========================================================================
     */
    function getCommonPrintCss() {
        return `
            @page { size: A4 portrait; margin: 10mm 12mm; }
            * {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                box-sizing: border-box;
            }
            body {
                font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
                color: #1e293b;
                font-size: 9pt;
                line-height: 1.4;
                margin: 0;
                padding: 0;
                background: #ffffff;
            }
            .corp-header {
                background: #003B73;
                color: #ffffff;
                padding: 12px 16px;
                border-radius: 6px 6px 0 0;
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                gap: 12px;
            }
            .corp-accent {
                height: 4px;
                background: linear-gradient(90deg, #f59e0b 0%, #38bdf8 55%, #d32f2f 100%);
                margin-bottom: 10px;
            }
            .corp-name { font-size: 9.5pt; font-weight: 800; letter-spacing: 0.6px; color: #bae6fd; text-transform: uppercase; }
            .doc-title { font-size: 12pt; font-weight: 900; margin-top: 3px; color: #ffffff; line-height: 1.25; }
            .doc-sub { font-size: 8.5pt; color: #e2e8f0; margin-top: 2px; font-style: italic; }
            .doc-no-box { text-align: right; font-size: 8.5pt; white-space: nowrap; }
            .doc-no-val { font-family: Consolas, monospace; font-weight: 700; font-size: 9.5pt; color: #fde68a; }
            .meta-grid {
                width: 100%;
                border-collapse: collapse;
                table-layout: fixed;
                margin-bottom: 12px;
                font-size: 8.5pt;
            }
            .meta-grid th, .meta-grid td {
                border: 1px solid #cbd5e1;
                padding: 4px 7px;
                word-wrap: break-word;
                overflow-wrap: break-word;
            }
            .meta-grid th { background: #f1f5f9; color: #334155; font-weight: 700; width: 18%; text-align: left; }
            .meta-grid td { background: #ffffff; color: #0f172a; width: 32%; }
            .section { margin-bottom: 12px; break-inside: avoid; }
            .section-allow-break { margin-bottom: 12px; }
            .section-title {
                background: #eff6ff;
                border-left: 4px solid #003B73;
                color: #003B73;
                font-size: 9.5pt;
                font-weight: 800;
                padding: 4px 8px;
                margin: 0 0 6px 0;
                text-transform: uppercase;
                letter-spacing: 0.3px;
            }
            table.data-table {
                width: 100%;
                border-collapse: collapse;
                table-layout: fixed;
                font-size: 8.3pt;
            }
            table.data-table th, table.data-table td {
                border: 1px solid #cbd5e1;
                padding: 4.5px 6px;
                vertical-align: middle;
                word-wrap: break-word;
                overflow-wrap: break-word;
            }
            table.data-table thead th {
                background: #003B73;
                color: #ffffff;
                font-weight: 700;
                text-align: center;
                font-size: 8pt;
            }
            table.data-table thead tr.sub-head th {
                background: #1e40af;
                font-size: 7.7pt;
            }
            table.data-table tbody tr:nth-child(even) { background: #f8fafc; }
            table.data-table tr.total-row td {
                background: #e2e8f0 !important;
                font-weight: 800;
                color: #0f172a;
            }
            .left { text-align: left !important; }
            .center { text-align: center !important; }
            .num { text-align: right !important; font-variant-numeric: tabular-nums; }
            .mono { font-family: Consolas, monospace; font-size: 8pt; }
            .muted { color: #64748b; }
            .bold { font-weight: 700; }
            .badge {
                display: inline-block;
                padding: 1.5px 6px;
                border-radius: 999px;
                font-size: 7.5pt;
                font-weight: 800;
                border: 1px solid #cbd5e1;
            }
            .badge-excellent, .badge-good { background: #dcfce7; color: #166534; border-color: #86efac; }
            .badge-fair { background: #fef3c7; color: #92400e; border-color: #fcd34d; }
            .badge-poor, .badge-bad, .badge-warn { background: #ffe4e6; color: #be123c; border-color: #fda4af; }
            .badge-nihil, .badge-neutral { background: #f1f5f9; color: #475569; border-color: #cbd5e1; }
            .cell-warn { background: #fff1f2 !important; color: #be123c; font-weight: 800; }
            .cell-ok { background: #ecfdf5 !important; color: #047857; font-weight: 700; }
            .accum-grid { display: grid; grid-template-columns: 1.1fr 0.9fr 1.2fr; gap: 8px; margin-top: 8px; break-inside: avoid; }
            .card-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px; background: #f8fafc; }
            .card-box-title { font-size: 8pt; font-weight: 800; color: #003B73; text-transform: uppercase; margin-bottom: 4px; }
            .score-hero { border: 2px solid #003B73; border-radius: 6px; padding: 8px; text-align: center; background: #ffffff; display: flex; flex-direction: column; justify-content: center; align-items: center; }
            .score-hero-val { font-size: 20pt; font-weight: 900; color: #003B73; line-height: 1.1; margin: 4px 0; }
            .kpi-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; break-inside: avoid; }
            .kpi-card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 10px; background: #f8fafc; }
            .kpi-card-navy { background: #003B73; color: #ffffff; border-color: #003B73; }
            .kpi-card-label { font-size: 7.5pt; font-weight: 700; text-transform: uppercase; opacity: 0.85; }
            .kpi-card-val { font-size: 14pt; font-weight: 900; margin: 2px 0; }
            .kpi-card-sub { font-size: 7.8pt; opacity: 0.9; }
            .two-col-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; break-inside: avoid; }
            .status-banner { padding: 6px 10px; border-radius: 5px; font-size: 8.3pt; font-weight: 700; margin-bottom: 6px; border: 1px solid #a7f3d0; background: #ecfdf5; color: #065f46; }
            .notes-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 7px 10px; background: #f8fafc; font-size: 8.3pt; break-inside: avoid; }
            .notes-box ul, .notes-box ol { margin: 4px 0 0 16px; padding: 0; }
            .footnote { font-size: 7.8pt; color: #475569; margin-top: 4px; font-style: italic; }
            .sig-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 14px; break-inside: avoid; }
            .sig-box { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px; text-align: center; font-size: 8.3pt; }
            .sig-space { height: 40px; }
            .sig-line { border-top: 1px solid #94a3b8; padding-top: 3px; font-weight: 700; color: #0f172a; }
            .page-break { page-break-before: always; }
        `;
    }

    function buildProjectPdfHtml(data) {
        const p = data.profile;
        const catRowsHtml = data.categoryRows.map(r => {
            const shortageDisplay = r.shortageNote
                ? `${r.shortage} (${escapeHtml(r.shortageNote)})`
                : String(r.shortage);
            const shortageCls = r.shortage > 0 ? 'cell-warn' : 'cell-ok';
            return `
                <tr>
                    <td class="left bold">${escapeHtml(r.label)}</td>
                    <td class="center">${r.monthlyCount}</td>
                    <td class="center">${r.cumulativeCount}</td>
                    <td class="center bold">${r.totalCount}</td>
                    <td class="center">${r.minRequired}</td>
                    <td class="center ${shortageCls}">${shortageDisplay}</td>
                    <td class="num bold">${escapeHtml(r.csiDisplay)}</td>
                </tr>
            `;
        }).join('');

        const interpRowsHtml = CSI_INTERPRETATION_SCALE.map(it => `
            <tr>
                <td class="center bold">${escapeHtml(it.range)}</td>
                <td class="left">${escapeHtml(it.label)}</td>
            </tr>
        `).join('');

        const ms = data.monitoringSummary;
        const monthlyBannerHtml = ms.monthlyComplaintsCount === 0
            ? `<div class="status-banner">KELUHAN PELANGGAN: NIHIL — Tidak ada keluhan pada periode berjalan (${escapeHtml(data.periodCtx.monthlyLabel)}).</div>`
            : '';

        const complaintDetailHtml = data.complaintDetails.length > 0
            ? data.complaintDetails.map(c => `
                <tr>
                    <td class="center">${escapeHtml(c.dateFormatted)}</td>
                    <td class="center">${escapeHtml(c.periodLabel)}</td>
                    <td class="left">${escapeHtml(c.category)}</td>
                    <td class="left"><strong>${escapeHtml(c.ticketId)}</strong>: ${escapeHtml(c.summary)}</td>
                    <td class="left">${escapeHtml(c.actionTaken)}</td>
                    <td class="center"><span class="badge ${String(c.status).toLowerCase() === 'resolved' ? 'badge-good' : 'badge-warn'}">${escapeHtml(c.status)}</span></td>
                </tr>
            `).join('')
            : '<tr><td colspan="6" class="center muted bold">NIHIL — Tidak ada catatan keluhan pelanggan pada periode ini.</td></tr>';

        const feedbackDetailHtml = data.feedbackDetails.length > 0
            ? data.feedbackDetails.map(f => `
                <tr>
                    <td class="center">${escapeHtml(f.dateFormatted)}</td>
                    <td class="center">${escapeHtml(f.periodLabel)}</td>
                    <td class="left">${escapeHtml(f.category)}</td>
                    <td class="left">${escapeHtml(f.summary)}</td>
                    <td class="center"><span class="badge ${f.status === 'FYI' ? 'badge-neutral' : 'badge-fair'}">${escapeHtml(f.status)}</span></td>
                </tr>
            `).join('')
            : '<tr><td colspan="5" class="center muted bold">NIHIL — Tidak ada feedback atau masukan tertulis pada periode ini.</td></tr>';

        const matrixRowsHtml = data.indicatorMatrixRows.map(r => `
            <tr>
                <td class="center">${r.no}</td>
                <td class="center mono bold">${escapeHtml(r.code)}</td>
                <td class="left">${escapeHtml(r.text)}</td>
                <td class="num">${r.hasRatings ? r.indexI.toFixed(2) : '-'}</td>
                <td class="num">${r.hasRatings ? r.indexS.toFixed(2) : '-'}</td>
                <td class="num ${r.gap < 0 ? 'cell-warn' : ''}">${r.hasRatings ? (r.gap >= 0 ? '+' : '') + r.gap.toFixed(2) : '-'}</td>
                <td class="num">${r.hasRatings ? r.impSatisf.toFixed(2) : '-'}</td>
            </tr>
        `).join('');

        return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(data.title)} — ${escapeHtml(p.name)}</title>
<style>${getCommonPrintCss()}</style>
</head>
<body>
    <div class="corp-header">
        <div>
            <div class="corp-name">PT Len Railway Systems</div>
            <div class="doc-title">${escapeHtml(data.title)}</div>
            <div class="doc-sub">${escapeHtml(data.subtitle)}</div>
        </div>
        <div class="doc-no-box">
            <div>No. Dokumen:</div>
            <div class="doc-no-val">${escapeHtml(data.docNumber)}</div>
            <div>ISO 9001 · FRM-QOP-06-02</div>
        </div>
    </div>
    <div class="corp-accent"></div>

    <table class="meta-grid">
        <tbody>
            <tr>
                <th>Kode / No. Kontrak</th><td class="mono bold">${escapeHtml(p.code)}</td>
                <th>Periode Bulanan</th><td>${escapeHtml(data.periodCtx.monthlyLabel)}</td>
            </tr>
            <tr>
                <th>Nama Proyek</th><td class="bold">${escapeHtml(p.name)}</td>
                <th>Periode Akumulasi</th><td>${escapeHtml(data.periodCtx.cumulativeLabel)}</td>
            </tr>
            <tr>
                <th>Pimpinan Proyek / PIC</th><td>${escapeHtml(p.pic)}</td>
                <th>Tanggal Laporan (WIB)</th><td>${escapeHtml(data.reportDateWib)}</td>
            </tr>
            <tr>
                <th>Klien / Instansi</th><td>${escapeHtml(p.client)}</td>
                <th>Disusun Oleh</th><td>${escapeHtml(data.preparedBy)}</td>
            </tr>
        </tbody>
    </table>

    <div class="section">
        <div class="section-title">Bagian 1 — Customer Satisfaction Index (CSI)</div>
        <table class="data-table">
            <colgroup>
                <col style="width:24%">
                <col style="width:11%">
                <col style="width:12%">
                <col style="width:11%">
                <col style="width:12%">
                <col style="width:18%">
                <col style="width:12%">
            </colgroup>
            <thead>
                <tr>
                    <th rowspan="2" class="left">Kategori</th>
                    <th colspan="3">JUMLAH RESPONDEN</th>
                    <th colspan="2">KUOTA MINIMAL (3)</th>
                    <th rowspan="2">CSI (%)</th>
                </tr>
                <tr class="sub-head">
                    <th>Bulan Ini</th>
                    <th>Akumulasi (s/d Bln Ini)</th>
                    <th>Total Responden</th>
                    <th>Minimal Disyaratkan (3)</th>
                    <th>Kekurangan / Selisih</th>
                </tr>
            </thead>
            <tbody>
                ${catRowsHtml}
                <tr class="total-row">
                    <td class="left">TOTAL</td>
                    <td class="center">${data.totalRow.monthlyCount}</td>
                    <td class="center">${data.totalRow.cumulativeCount}</td>
                    <td class="center">${data.totalRow.totalCount}</td>
                    <td class="center">${data.totalRow.minRequired}</td>
                    <td class="center">${data.totalRow.shortage}</td>
                    <td class="num">${escapeHtml(data.totalRow.csiDisplay)}</td>
                </tr>
            </tbody>
        </table>

        <div class="accum-grid">
            <div class="card-box">
                <div class="card-box-title">Metode Perhitungan</div>
                <div style="font-size:8pt; color:#334155;">
                    Penilaian menggunakan skala 1–5 untuk Tingkat Kepentingan (I) &amp; Tingkat Kepuasan (S) pada setiap indikator:<br>
                    <strong>CSI (%) = &Sigma;(I &times; S) / &Sigma;(I)</strong><br>
                    Sub-skor <em>K3L</em> diekstrak dari indikator K3L/APD (B8–B11) tanpa mengubah bobot CSI total.
                </div>
            </div>
            <div class="score-hero">
                <div class="card-box-title">Akumulasi CSI Proyek</div>
                <div class="score-hero-val">${escapeHtml(data.kpi.csiDisplay)}</div>
                <span class="badge badge-${escapeHtml(data.kpi.interpretation.tier)}">${escapeHtml(data.kpi.interpretation.upper)}</span>
            </div>
            <div class="card-box">
                <div class="card-box-title">Interpretasi CSI PT LRS</div>
                <table class="data-table" style="font-size:7.6pt;">
                    <tbody>${interpRowsHtml}</tbody>
                </table>
            </div>
        </div>
    </div>

    <div class="section-allow-break">
        <div class="section-title">Bagian 2 — Customer Complaint Monitoring</div>
        ${monthlyBannerHtml}
        <table class="data-table" style="margin-bottom:8px;">
            <thead>
                <tr>
                    <th rowspan="2" class="left" style="width:26%">Jenis Catatan</th>
                    <th colspan="2">Periode Bulanan (${escapeHtml(data.periodCtx.monthlyLabel)})</th>
                    <th colspan="2">Periode Akumulasi (${escapeHtml(data.periodCtx.cumulativeLabel)})</th>
                </tr>
                <tr class="sub-head">
                    <th>Jumlah</th>
                    <th>Status Penyelesaian</th>
                    <th>Jumlah</th>
                    <th>Status Penyelesaian</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="left bold">Keluhan</td>
                    <td class="center">${ms.monthlyComplaintsCount}</td>
                    <td class="center">${escapeHtml(ms.monthlyComplaintsStatus)}</td>
                    <td class="center bold">${ms.cumulativeComplaintsCount}</td>
                    <td class="center">${escapeHtml(ms.cumulativeComplaintsStatus)}</td>
                </tr>
                <tr>
                    <td class="left bold">Feedback / Masukan</td>
                    <td class="center">${ms.monthlyFeedbackCount}</td>
                    <td class="center">${escapeHtml(ms.monthlyFeedbackStatus)}</td>
                    <td class="center bold">${ms.cumulativeFeedbackCount}</td>
                    <td class="center">${escapeHtml(ms.cumulativeFeedbackStatus)}</td>
                </tr>
                <tr class="total-row">
                    <td class="left">TOTAL</td>
                    <td class="center">${ms.monthlyComplaintsCount + ms.monthlyFeedbackCount}</td>
                    <td class="center">${ms.monthlyComplaintsCount + ms.monthlyFeedbackCount === 0 ? 'NIHIL' : 'Tercatat'}</td>
                    <td class="center">${ms.cumulativeComplaintsCount + ms.cumulativeFeedbackCount}</td>
                    <td class="center">${ms.cumulativeComplaintsCount + ms.cumulativeFeedbackCount === 0 ? 'NIHIL' : 'Tercatat'}</td>
                </tr>
            </tbody>
        </table>

        <table class="data-table" style="margin-bottom:8px;">
            <colgroup>
                <col style="width:12%"><col style="width:11%"><col style="width:15%"><col style="width:27%"><col style="width:23%"><col style="width:12%">
            </colgroup>
            <thead>
                <tr><th colspan="6" class="left" style="background:#1e3a5f;">Detail Keluhan Pelanggan</th></tr>
                <tr class="sub-head"><th>Tanggal</th><th>Periode</th><th>Kategori</th><th>Ringkasan Keluhan</th><th>Tindak Lanjut</th><th>Status</th></tr>
            </thead>
            <tbody>${complaintDetailHtml}</tbody>
        </table>

        <table class="data-table">
            <colgroup>
                <col style="width:12%"><col style="width:11%"><col style="width:20%"><col style="width:42%"><col style="width:15%">
            </colgroup>
            <thead>
                <tr><th colspan="5" class="left" style="background:#1e3a5f;">Detail Feedback / Masukan Survei</th></tr>
                <tr class="sub-head"><th>Tanggal</th><th>Periode</th><th>Kategori</th><th>Ringkasan Feedback</th><th>Status</th></tr>
            </thead>
            <tbody>${feedbackDetailHtml}</tbody>
        </table>
    </div>

    <div class="notes-box">
        <strong>Catatan &amp; Rekomendasi Otomatis:</strong>
        <ul>${data.notesAndRecommendations.map(n => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
    </div>

    <div class="sig-grid">
        <div class="sig-box">
            <div><strong>Disusun Oleh</strong></div>
            <div class="muted">${escapeHtml(data.preparedBy)}</div>
            <div class="sig-space"></div>
            <div class="sig-line">( ____________________ )</div>
        </div>
        <div class="sig-box">
            <div><strong>Diperiksa Oleh</strong></div>
            <div class="muted">QA / PIC Proyek</div>
            <div class="sig-space"></div>
            <div class="sig-line">( ____________________ )</div>
        </div>
        <div class="sig-box">
            <div><strong>Disetujui Oleh</strong></div>
            <div class="muted">Manajemen PT Len Railway Systems</div>
            <div class="sig-space"></div>
            <div class="sig-line">( ____________________ )</div>
        </div>
    </div>

    <div class="page-break"></div>
    <div class="section-title">Lampiran — Matriks CSI Detail Indikator (A1–C5) · ${escapeHtml(p.name)}</div>
    <table class="data-table">
        <colgroup>
            <col style="width:6%"><col style="width:8%"><col style="width:46%"><col style="width:10%"><col style="width:10%"><col style="width:10%"><col style="width:10%">
        </colgroup>
        <thead>
            <tr>
                <th>No</th>
                <th>Kode</th>
                <th class="left">Atribut / Indikator Penilaian</th>
                <th>Indeks (I)</th>
                <th>Indeks (S)</th>
                <th>GAP</th>
                <th>I &times; S</th>
            </tr>
        </thead>
        <tbody>${matrixRowsHtml}</tbody>
    </table>
</body>
</html>`;
    }

    function buildAnnualPdfHtml(data) {
        const s1Html = data.section1Respondents.length > 0
            ? data.section1Respondents.map(r => `
                <tr>
                    <td class="center">${r.no}</td>
                    <td class="left bold">${escapeHtml(r.projectName)}</td>
                    <td class="left">${escapeHtml(r.categoryLabel)}</td>
                    <td class="center bold">${r.count}</td>
                </tr>
            `).join('')
            : '<tr><td colspan="4" class="center muted bold">NIHIL — Belum ada responden masuk di bulan ini.</td></tr>';

        const s2Html = data.section2CsiUpdates.map(r => `
            <tr>
                <td class="left bold">${escapeHtml(r.label)}</td>
                <td class="num">${escapeHtml(r.monthlyDisplay)}</td>
                <td class="num bold">${escapeHtml(r.cumulativeDisplay)}</td>
                <td class="center"><span class="badge badge-${escapeHtml(r.interpretation.tier)}">${escapeHtml(r.interpretation.label)}</span></td>
            </tr>
        `).join('');

        const s3Html = data.section3Shortages.length > 0
            ? data.section3Shortages.map(r => `
                <tr>
                    <td class="center">${r.no}</td>
                    <td class="left bold">${escapeHtml(r.projectName)}</td>
                    <td class="center ${r.shortageA > 0 ? 'cell-warn' : 'cell-ok'}">${r.shortageA}</td>
                    <td class="center ${r.shortageB > 0 ? 'cell-warn' : 'cell-ok'}">${r.shortageB}</td>
                    <td class="center ${r.shortageC > 0 ? 'cell-warn' : 'cell-ok'}">${r.shortageC}</td>
                </tr>
            `).join('')
            : '<tr><td colspan="5" class="center muted">Tidak ada proyek terdaftar.</td></tr>';

        const s4Html = data.section4MonthlyComplaints.length > 0
            ? data.section4MonthlyComplaints.map(c => `
                <tr>
                    <td class="center">${escapeHtml(c.dateFormatted)}</td>
                    <td class="left bold">${escapeHtml(c.projectName)}</td>
                    <td class="left">${escapeHtml(c.summary)}</td>
                    <td class="center">${escapeHtml(c.category)}</td>
                </tr>
            `).join('')
            : '<tr><td colspan="4" class="center muted bold">NIHIL</td></tr>';

        const s5Html = data.section5MonthlyFeedback.length > 0
            ? data.section5MonthlyFeedback.map(f => `
                <tr>
                    <td class="center">${escapeHtml(f.dateFormatted)}</td>
                    <td class="left bold">${escapeHtml(f.projectName)}</td>
                    <td class="left">${escapeHtml(f.summary)}</td>
                    <td class="center">${escapeHtml(f.category)}</td>
                </tr>
            `).join('')
            : '<tr><td colspan="4" class="center muted bold">NIHIL</td></tr>';

        const s6Html = data.section6OpenComplaints.length > 0
            ? data.section6OpenComplaints.map(c => `
                <tr>
                    <td class="center">${c.no}</td>
                    <td class="center">${escapeHtml(c.dateFormatted)}</td>
                    <td class="left bold">${escapeHtml(c.projectName)}</td>
                    <td class="center">${escapeHtml(c.category)}</td>
                    <td class="left"><strong>${escapeHtml(c.ticketId)}</strong>: ${escapeHtml(c.complaint)}</td>
                    <td class="left">${escapeHtml(c.correctivePlan)}</td>
                    <td class="left">${escapeHtml(c.preventivePlan)}</td>
                    <td class="center">${escapeHtml(c.targetClose)}</td>
                    <td class="center"><span class="badge badge-warn">${escapeHtml(c.status)}</span></td>
                </tr>
            `).join('')
            : '<tr><td colspan="9" class="center muted bold">NIHIL — Seluruh tiket keluhan telah selesai (Resolved).</td></tr>';

        return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(data.title)} — ${escapeHtml(data.periodCtx.monthlyLabel)}</title>
<style>${getCommonPrintCss()}</style>
</head>
<body>
    <div class="corp-header">
        <div>
            <div class="corp-name">PT Len Railway Systems</div>
            <div class="doc-title">${escapeHtml(data.title)}</div>
            <div class="doc-sub">${escapeHtml(data.subtitle)}</div>
        </div>
        <div class="doc-no-box">
            <div>No. Dokumen:</div>
            <div class="doc-no-val">${escapeHtml(data.docNumber)}</div>
            <div>ISO 9001 · RTM Executive Summary</div>
        </div>
    </div>
    <div class="corp-accent"></div>

    <table class="meta-grid">
        <tbody>
            <tr>
                <th>Periode Bulan Ini</th><td class="bold">${escapeHtml(data.periodCtx.monthlyLabel)}</td>
                <th>Dipersiapkan Oleh</th><td>${escapeHtml(data.preparedBy)}</td>
            </tr>
            <tr>
                <th>Periode Akumulasi</th><td class="bold">${escapeHtml(data.periodCtx.cumulativeLabel)}</td>
                <th>Tanggal Laporan (WIB)</th><td>${escapeHtml(data.reportDateWib)}</td>
            </tr>
        </tbody>
    </table>

    <div class="kpi-strip">
        <div class="kpi-card">
            <div class="kpi-card-label">Total Responden</div>
            <div class="kpi-card-val">${data.kpi.monthlyRespondents} <span style="font-size:9pt;color:#64748b;font-weight:700;">(Akum: ${data.kpi.cumulativeRespondents})</span></div>
            <div class="kpi-card-sub">Bulan ini vs Akumulasi</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-card-label">CSI Total Periode Bulan Ini</div>
            <div class="kpi-card-val">${escapeHtml(data.kpi.csiMonthlyDisplay)}</div>
            <div class="kpi-card-sub">Status: <strong>${escapeHtml(data.kpi.interpretationMonthly.upper)}</strong></div>
        </div>
        <div class="kpi-card kpi-card-navy">
            <div class="kpi-card-label">CSI Total Akumulasi</div>
            <div class="kpi-card-val">${escapeHtml(data.kpi.csiDisplay)}</div>
            <div class="kpi-card-sub">Interpretasi: <strong>${escapeHtml(data.kpi.interpretation.upper)}</strong></div>
        </div>
    </div>

    <div class="section">
        <div class="section-title">1. Responden Yang Masuk Di Bulan Ini (${escapeHtml(data.periodCtx.monthlyLabel)})</div>
        <table class="data-table">
            <colgroup><col style="width:7%"><col style="width:45%"><col style="width:32%"><col style="width:16%"></colgroup>
            <thead>
                <tr><th>No</th><th class="left">Nama Proyek</th><th class="left">Kategori</th><th>Jumlah Responden</th></tr>
            </thead>
            <tbody>
                ${s1Html}
                <tr class="total-row">
                    <td colspan="3" class="left">TOTAL RESPONDEN BULAN INI</td>
                    <td class="center">${data.totalMonthlyRespondents}</td>
                </tr>
            </tbody>
        </table>
    </div>

    <div class="section">
        <div class="section-title">2. Update Nilai CSI</div>
        <table class="data-table">
            <colgroup><col style="width:34%"><col style="width:20%"><col style="width:20%"><col style="width:26%"></colgroup>
            <thead>
                <tr><th class="left">Kategori</th><th>CSI Bulan Ini (%)</th><th>CSI Akumulasi (%)</th><th>Interpretasi</th></tr>
            </thead>
            <tbody>
                ${s2Html}
                <tr class="total-row">
                    <td class="left">TOTAL</td>
                    <td class="num">${escapeHtml(data.section2Total.monthlyDisplay)}</td>
                    <td class="num">${escapeHtml(data.section2Total.cumulativeDisplay)}</td>
                    <td class="center"><span class="badge badge-${escapeHtml(data.section2Total.interpretation.tier)}">${escapeHtml(data.section2Total.interpretation.label)}</span></td>
                </tr>
            </tbody>
        </table>
    </div>

    <div class="section">
        <div class="section-title">3. Proyek Yang Masih Kekurangan Responden</div>
        <table class="data-table">
            <colgroup><col style="width:7%"><col style="width:42%"><col style="width:17%"><col style="width:17%"><col style="width:17%"></colgroup>
            <thead>
                <tr>
                    <th rowspan="2">No</th>
                    <th rowspan="2" class="left">Nama Proyek</th>
                    <th colspan="3">KEKURANGAN RESPONDEN DARI KATEGORI</th>
                </tr>
                <tr class="sub-head">
                    <th>L&amp;D (Tim Sales)</th>
                    <th>Saat Proyek (Tim Proyek)</th>
                    <th>Pemeliharaan (Tim Maintenance)</th>
                </tr>
            </thead>
            <tbody>${s3Html}</tbody>
        </table>
        <div class="footnote">Minimal 3 responden untuk setiap kategori pada setiap proyek. Mohon bantuan tim terkait untuk mengajak pelanggan mengisi survei.</div>
    </div>

    <div class="two-col-grid section">
        <div>
            <div class="section-title">4. Keluhan Bulan Ini</div>
            <table class="data-table">
                <colgroup><col style="width:20%"><col style="width:25%"><col style="width:35%"><col style="width:20%"></colgroup>
                <thead><tr><th>Tanggal</th><th>Proyek</th><th>Keluhan</th><th>Kategori</th></tr></thead>
                <tbody>${s4Html}</tbody>
            </table>
            <div class="footnote">Total bulan ini: <strong>${data.section4MonthlyComplaints.length === 0 ? 'NIHIL' : data.section4MonthlyComplaints.length}</strong></div>
        </div>
        <div>
            <div class="section-title">5. Feedback Bulan Ini</div>
            <table class="data-table">
                <colgroup><col style="width:20%"><col style="width:25%"><col style="width:35%"><col style="width:20%"></colgroup>
                <thead><tr><th>Tanggal</th><th>Proyek</th><th>Feedback</th><th>Kategori</th></tr></thead>
                <tbody>${s5Html}</tbody>
            </table>
            <div class="footnote">Total bulan ini: <strong>${data.section5MonthlyFeedback.length === 0 ? 'NIHIL' : data.section5MonthlyFeedback.length}</strong></div>
        </div>
    </div>

    <div class="section-allow-break">
        <div class="section-title">6. Keluhan Yang Belum Close (Open / In Progress)</div>
        <table class="data-table">
            <colgroup>
                <col style="width:5%"><col style="width:10%"><col style="width:14%"><col style="width:10%"><col style="width:17%"><col style="width:15%"><col style="width:13%"><col style="width:9%"><col style="width:7%">
            </colgroup>
            <thead>
                <tr>
                    <th>No</th><th>Tgl Keluhan</th><th>Proyek</th><th>Kategori</th><th>Keluhan</th>
                    <th>Rencana Perbaikan</th><th>Rencana Pencegahan</th><th>Target Close</th><th>Status</th>
                </tr>
            </thead>
            <tbody>${s6Html}</tbody>
        </table>
    </div>

    <div class="notes-box">
        <strong>Keterangan Otomatis:</strong>
        <ol>${data.autoNotes.map(n => `<li>${escapeHtml(n)}</li>`).join('')}</ol>
    </div>

    <div class="sig-grid">
        <div class="sig-box">
            <div><strong>Disusun Oleh</strong></div>
            <div class="muted">${escapeHtml(data.preparedBy)}</div>
            <div class="sig-space"></div>
            <div class="sig-line">( ____________________ )</div>
        </div>
        <div class="sig-box">
            <div><strong>Diperiksa Oleh</strong></div>
            <div class="muted">Quality Assurance / MR</div>
            <div class="sig-space"></div>
            <div class="sig-line">( ____________________ )</div>
        </div>
        <div class="sig-box">
            <div><strong>Disetujui Oleh</strong></div>
            <div class="muted">Manajemen PT Len Railway Systems</div>
            <div class="sig-space"></div>
            <div class="sig-line">( ____________________ )</div>
        </div>
    </div>
</body>
</html>`;
    }

    /**
     * =========================================================================
     * EXCELJS WORKBOOK BUILDERS (.xlsx TERFORMAT RESMI)
     * =========================================================================
     */
    const XL_BORDER_THIN = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
    };

    function styleExcelBanner(ws, lastColLetter, title, subtitle) {
        ws.mergeCells(`A1:${lastColLetter}1`);
        const r1 = ws.getCell('A1');
        r1.value = `PT LEN RAILWAY SYSTEMS — ${title}`;
        r1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF003B73' } };
        r1.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FFFFFFFF' } };
        r1.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
        ws.getRow(1).height = 28;

        ws.mergeCells(`A2:${lastColLetter}2`);
        const r2 = ws.getCell('A2');
        r2.value = subtitle;
        r2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFF6FF' } };
        r2.font = { name: 'Calibri', size: 10, italic: true, bold: true, color: { argb: 'FF003B73' } };
        r2.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
        ws.getRow(2).height = 20;
    }

    function styleExcelSectionBar(ws, rowIdx, lastColLetter, label) {
        ws.mergeCells(`A${rowIdx}:${lastColLetter}${rowIdx}`);
        const cell = ws.getCell(`A${rowIdx}`);
        cell.value = label;
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDBEAFE' } };
        cell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF003B73' } };
        cell.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 };
        cell.border = XL_BORDER_THIN;
        ws.getRow(rowIdx).height = 22;
    }

    function applyExcelRowStyle(row, colCount, opts) {
        const o = opts || {};
        for (let c = 1; c <= colCount; c++) {
            const cell = row.getCell(c);
            cell.border = XL_BORDER_THIN;
            if (o.isHeader) {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: o.subHeader ? 'FF1E40AF' : 'FF003B73' } };
                cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
                cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
            } else if (o.isTotal) {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E8F0' } };
                cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F172A' } };
                cell.alignment = { vertical: 'middle', wrapText: true };
            } else {
                if (o.zebra) {
                    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
                }
                cell.font = { name: 'Calibri', size: 10, color: { argb: 'FF1E293B' } };
                cell.alignment = { vertical: 'middle', wrapText: true };
            }
        }
    }

    function setTierFill(cell, tier) {
        if (tier === 'excellent' || tier === 'good' || tier === 'ok') {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } };
            cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF166534' } };
        } else if (tier === 'fair') {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
            cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF92400E' } };
        } else if (tier === 'poor' || tier === 'bad' || tier === 'warn') {
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE4E6' } };
            cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFBE123C' } };
        }
    }

    function appendExcelSignatureBlock(ws, startRow, totalCols, preparedBy) {
        const spans = (totalCols === 9)
            ? [['A', 'C', 1], ['D', 'F', 4], ['G', 'I', 7]]
            : [['A', 'B', 1], ['C', 'E', 3], ['F', 'G', 6]];
        const colCount = totalCols === 9 ? 9 : 7;

        const labels = [
            { title: 'Disusun Oleh', sub: preparedBy || 'Tim Sistem Manajemen' },
            { title: 'Diperiksa Oleh', sub: 'Quality Assurance / MR' },
            { title: 'Disetujui Oleh', sub: 'Manajemen PT Len Railway Systems' }
        ];

        const titleRow = ws.getRow(startRow);
        const subRow = ws.getRow(startRow + 1);
        const spaceRow = ws.getRow(startRow + 2);
        const lineRow = ws.getRow(startRow + 3);

        titleRow.height = 20;
        subRow.height = 18;
        spaceRow.height = 34;
        lineRow.height = 20;

        spans.forEach(([sCol, eCol, startIdx], i) => {
            ws.mergeCells(`${sCol}${startRow}:${eCol}${startRow}`);
            ws.mergeCells(`${sCol}${startRow + 1}:${eCol}${startRow + 1}`);
            ws.mergeCells(`${sCol}${startRow + 2}:${eCol}${startRow + 2}`);
            ws.mergeCells(`${sCol}${startRow + 3}:${eCol}${startRow + 3}`);

            const tCell = titleRow.getCell(startIdx);
            tCell.value = labels[i].title;
            tCell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF003B73' } };
            tCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
            tCell.alignment = { horizontal: 'center', vertical: 'middle' };

            const sCell = subRow.getCell(startIdx);
            sCell.value = labels[i].sub;
            sCell.font = { name: 'Calibri', size: 9, italic: true, color: { argb: 'FF475569' } };
            sCell.alignment = { horizontal: 'center', vertical: 'middle' };

            const lCell = lineRow.getCell(startIdx);
            lCell.value = '( ______________________ )';
            lCell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF0F172A' } };
            lCell.alignment = { horizontal: 'center', vertical: 'middle' };
        });

        [titleRow, subRow, spaceRow, lineRow].forEach(row => {
            for (let c = 1; c <= colCount; c++) {
                row.getCell(c).border = XL_BORDER_THIN;
            }
        });
    }

    function buildProjectExcelWorkbook(ExcelJS, data) {
        const wb = new ExcelJS.Workbook();
        wb.creator = 'PT Len Railway Systems — Portal Mutu';
        wb.created = new Date();

        // SHEET 1: RESUME PROYEK
        const ws = wb.addWorksheet('Resume Proyek', {
            pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
        });
        ws.columns = [
            { width: 28 }, { width: 16 }, { width: 18 }, { width: 16 },
            { width: 18 }, { width: 24 }, { width: 16 }
        ];

        styleExcelBanner(ws, 'G', data.title, `${data.subtitle} | No. Dokumen: ${data.docNumber}`);

        const p = data.profile;
        const metaRows = [
            ['Kode / No. Kontrak', p.code, '', 'Periode Bulanan', data.periodCtx.monthlyLabel, '', ''],
            ['Nama Proyek', p.name, '', 'Periode Akumulasi', data.periodCtx.cumulativeLabel, '', ''],
            ['Pimpinan Proyek / PIC', p.pic, '', 'Tanggal Laporan (WIB)', data.reportDateWib, '', ''],
            ['Klien / Instansi', p.client, '', 'Disusun Oleh', data.preparedBy, '', '']
        ];
        let rIdx = 4;
        metaRows.forEach(mr => {
            const row = ws.getRow(rIdx);
            row.getCell(1).value = mr[0];
            ws.mergeCells(`B${rIdx}:C${rIdx}`);
            row.getCell(2).value = mr[1];
            row.getCell(4).value = mr[3];
            ws.mergeCells(`E${rIdx}:G${rIdx}`);
            row.getCell(5).value = mr[4];
            applyExcelRowStyle(row, 7, {});
            row.getCell(1).font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF334155' } };
            row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
            row.getCell(4).font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF334155' } };
            row.getCell(4).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
            rIdx++;
        });

        rIdx++;
        styleExcelSectionBar(ws, rIdx++, 'G', 'BAGIAN 1 — CUSTOMER SATISFACTION INDEX (CSI)');
        const hGroupRowIdx = rIdx++;
        const hSubRowIdx = rIdx++;
        const hGroupRow = ws.getRow(hGroupRowIdx);
        const hSubRow = ws.getRow(hSubRowIdx);
        hGroupRow.getCell(1).value = 'Kategori';
        hGroupRow.getCell(2).value = 'JUMLAH RESPONDEN';
        hGroupRow.getCell(5).value = 'KUOTA MINIMAL (3)';
        hGroupRow.getCell(7).value = 'CSI (%)';
        hSubRow.getCell(2).value = 'Bulan Ini';
        hSubRow.getCell(3).value = 'Akumulasi (s/d Bln Ini)';
        hSubRow.getCell(4).value = 'Total Responden';
        hSubRow.getCell(5).value = 'Minimal Disyaratkan (3)';
        hSubRow.getCell(6).value = 'Kekurangan / Selisih';
        applyExcelRowStyle(hGroupRow, 7, { isHeader: true });
        applyExcelRowStyle(hSubRow, 7, { isHeader: true, subHeader: true });
        ws.mergeCells(`A${hGroupRowIdx}:A${hSubRowIdx}`);
        ws.mergeCells(`B${hGroupRowIdx}:D${hGroupRowIdx}`);
        ws.mergeCells(`E${hGroupRowIdx}:F${hGroupRowIdx}`);
        ws.mergeCells(`G${hGroupRowIdx}:G${hSubRowIdx}`);
        hGroupRow.height = 22;
        hSubRow.height = 24;

        data.categoryRows.forEach((cat, idx) => {
            const row = ws.getRow(rIdx++);
            row.getCell(1).value = cat.label;
            row.getCell(2).value = cat.monthlyCount;
            row.getCell(3).value = cat.cumulativeCount;
            row.getCell(4).value = cat.totalCount;
            row.getCell(5).value = cat.minRequired;
            row.getCell(6).value = cat.shortageNote ? `${cat.shortage} (${cat.shortageNote})` : cat.shortage;
            if (cat.hasRatings) {
                row.getCell(7).value = cat.csiPct / 100;
                row.getCell(7).numFmt = '0.00%';
            } else {
                row.getCell(7).value = 'NIHIL';
            }
            applyExcelRowStyle(row, 7, { zebra: idx % 2 === 1 });
            [2, 3, 4, 5, 6].forEach(c => { row.getCell(c).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; });
            row.getCell(7).alignment = { horizontal: 'right', vertical: 'middle' };
            setTierFill(row.getCell(6), cat.shortage > 0 ? 'warn' : 'ok');
        });

        const totRow = ws.getRow(rIdx++);
        totRow.getCell(1).value = 'TOTAL';
        totRow.getCell(2).value = data.totalRow.monthlyCount;
        totRow.getCell(3).value = data.totalRow.cumulativeCount;
        totRow.getCell(4).value = data.totalRow.totalCount;
        totRow.getCell(5).value = data.totalRow.minRequired;
        totRow.getCell(6).value = data.totalRow.shortage;
        if (data.totalRow.hasRatings) {
            totRow.getCell(7).value = data.totalRow.csiPct / 100;
            totRow.getCell(7).numFmt = '0.00%';
        } else {
            totRow.getCell(7).value = 'NIHIL';
        }
        applyExcelRowStyle(totRow, 7, { isTotal: true });
        [2, 3, 4, 5, 6].forEach(c => { totRow.getCell(c).alignment = { horizontal: 'center', vertical: 'middle' }; });
        totRow.getCell(7).alignment = { horizontal: 'right', vertical: 'middle' };

        rIdx++;
        // Blok 3 Kolom: Metode Perhitungan (A:B), Skor Akumulasi CSI (C:D), Tabel Interpretasi 5-Tingkat (E:G)
        const accStart = rIdx;
        const accHeadRow = ws.getRow(accStart);
        ws.mergeCells(`A${accStart}:B${accStart}`);
        ws.mergeCells(`C${accStart}:D${accStart}`);
        ws.mergeCells(`E${accStart}:G${accStart}`);
        accHeadRow.getCell(1).value = 'METODE PERHITUNGAN CSI';
        accHeadRow.getCell(3).value = 'AKUMULASI CSI PROYEK';
        accHeadRow.getCell(5).value = 'INTERPRETASI CSI PT LRS';
        applyExcelRowStyle(accHeadRow, 7, { isHeader: true, subHeader: true });
        accHeadRow.height = 22;

        // Isi baris 1-5 untuk tabel interpretasi di E:G, dan merge A:B serta C:D sepanjang 5 baris
        const interpRowsCount = CSI_INTERPRETATION_SCALE.length;
        for (let idx = 0; idx < interpRowsCount; idx++) {
            const tier = CSI_INTERPRETATION_SCALE[idx];
            const row = ws.getRow(accStart + 1 + idx);
            ws.mergeCells(`E${accStart + 1 + idx}:F${accStart + 1 + idx}`);
            row.getCell(5).value = tier.range;
            row.getCell(7).value = tier.label;
            applyExcelRowStyle(row, 7, { zebra: idx % 2 === 1 });
            row.getCell(5).alignment = { horizontal: 'center', vertical: 'middle' };
            row.getCell(7).alignment = { horizontal: 'center', vertical: 'middle' };
            if (tier.label.toUpperCase() === data.kpi.interpretation.upper) {
                setTierFill(row.getCell(5), tier.tier);
                setTierFill(row.getCell(7), tier.tier);
            }
            row.height = 20;
        }

        const accEnd = accStart + interpRowsCount;
        ws.mergeCells(`A${accStart + 1}:B${accEnd}`);
        const methodCell = ws.getCell(`A${accStart + 1}`);
        methodCell.value = 'Skala 1–5 untuk Tingkat Kepentingan (I) & Tingkat Kepuasan (S).\nRumus: CSI (%) = Σ(I × S) / Σ(I).\nSub-skor K3L diekstrak dari indikator K3L/APD (B8–B11) tanpa mengubah bobot CSI total.';
        methodCell.alignment = { horizontal: 'left', vertical: 'middle', wrapText: true };
        methodCell.font = { name: 'Calibri', size: 9.5, color: { argb: 'FF334155' } };

        ws.mergeCells(`C${accStart + 1}:D${accEnd - 1}`);
        const scoreCell = ws.getCell(`C${accStart + 1}`);
        if (data.kpi.hasSurveyData) {
            scoreCell.value = data.kpi.csiScore / 100;
            scoreCell.numFmt = '0.00%';
        } else {
            scoreCell.value = 'NIHIL';
        }
        scoreCell.alignment = { horizontal: 'center', vertical: 'middle' };
        scoreCell.font = { name: 'Calibri', size: 18, bold: true, color: { argb: 'FF003B73' } };

        ws.mergeCells(`C${accEnd}:D${accEnd}`);
        const badgeCell = ws.getCell(`C${accEnd}`);
        badgeCell.value = data.kpi.interpretation.upper;
        badgeCell.alignment = { horizontal: 'center', vertical: 'middle' };
        setTierFill(badgeCell, data.kpi.interpretation.tier);

        rIdx = accEnd + 1;

        rIdx++;
        styleExcelSectionBar(ws, rIdx++, 'G', 'BAGIAN 2 — CUSTOMER COMPLAINT MONITORING');
        const ms = data.monitoringSummary;
        const sumH = ws.getRow(rIdx++);
        sumH.values = ['Jenis Catatan', 'Bulan Ini (Jumlah)', 'Bulan Ini (Status)', 'Akumulasi (Jumlah)', 'Akumulasi (Status)', 'Keterangan', ''];
        ws.mergeCells(`F${rIdx - 1}:G${rIdx - 1}`);
        applyExcelRowStyle(sumH, 7, { isHeader: true });

        [
            ['Keluhan', ms.monthlyComplaintsCount, ms.monthlyComplaintsStatus, ms.cumulativeComplaintsCount, ms.cumulativeComplaintsStatus, ms.monthlyComplaintsCount === 0 ? 'KELUHAN PELANGGAN: NIHIL pada bulan ini' : 'Tercatat pada periode berjalan'],
            ['Feedback / Masukan', ms.monthlyFeedbackCount, ms.monthlyFeedbackStatus, ms.cumulativeFeedbackCount, ms.cumulativeFeedbackStatus, 'Saran umum (FYI) & alasan skor < 4']
        ].forEach((sr, idx) => {
            const row = ws.getRow(rIdx++);
            ws.mergeCells(`F${rIdx - 1}:G${rIdx - 1}`);
            row.getCell(1).value = sr[0];
            row.getCell(2).value = sr[1];
            row.getCell(3).value = sr[2];
            row.getCell(4).value = sr[3];
            row.getCell(5).value = sr[4];
            row.getCell(6).value = sr[5];
            applyExcelRowStyle(row, 7, { zebra: idx % 2 === 1 });
            [2, 3, 4, 5].forEach(c => { row.getCell(c).alignment = { horizontal: 'center', vertical: 'middle' }; });
        });

        rIdx++;
        const cdH = ws.getRow(rIdx++);
        cdH.values = ['Tanggal', 'Periode', 'Kategori', 'Ringkasan Keluhan', 'Tindak Lanjut', 'Status', ''];
        ws.mergeCells(`F${rIdx - 1}:G${rIdx - 1}`);
        applyExcelRowStyle(cdH, 7, { isHeader: true, subHeader: true });

        if (data.complaintDetails.length === 0) {
            const emptyR = ws.getRow(rIdx++);
            ws.mergeCells(`A${rIdx - 1}:G${rIdx - 1}`);
            emptyR.getCell(1).value = 'NIHIL — Tidak ada keluhan pelanggan pada periode ini.';
            applyExcelRowStyle(emptyR, 7, {});
            emptyR.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
        } else {
            data.complaintDetails.forEach((c, idx) => {
                const row = ws.getRow(rIdx++);
                ws.mergeCells(`F${rIdx - 1}:G${rIdx - 1}`);
                row.getCell(1).value = c.dateFormatted;
                row.getCell(2).value = c.periodLabel;
                row.getCell(3).value = c.category;
                row.getCell(4).value = `${c.ticketId}: ${c.summary}`;
                row.getCell(5).value = c.actionTaken;
                row.getCell(6).value = c.status;
                applyExcelRowStyle(row, 7, { zebra: idx % 2 === 1 });
                setTierFill(row.getCell(6), String(c.status).toLowerCase() === 'resolved' ? 'good' : 'warn');
            });
        }

        rIdx++;
        const fbH = ws.getRow(rIdx++);
        fbH.values = ['Tanggal', 'Periode', 'Kategori', 'Ringkasan Feedback / Masukan', '', 'Status', ''];
        ws.mergeCells(`D${rIdx - 1}:E${rIdx - 1}`);
        ws.mergeCells(`F${rIdx - 1}:G${rIdx - 1}`);
        applyExcelRowStyle(fbH, 7, { isHeader: true, subHeader: true });

        if (data.feedbackDetails.length === 0) {
            const emptyR = ws.getRow(rIdx++);
            ws.mergeCells(`A${rIdx - 1}:G${rIdx - 1}`);
            emptyR.getCell(1).value = 'NIHIL — Tidak ada feedback atau masukan tertulis.';
            applyExcelRowStyle(emptyR, 7, {});
            emptyR.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
        } else {
            data.feedbackDetails.forEach((f, idx) => {
                const row = ws.getRow(rIdx++);
                ws.mergeCells(`D${rIdx - 1}:E${rIdx - 1}`);
                ws.mergeCells(`F${rIdx - 1}:G${rIdx - 1}`);
                row.getCell(1).value = f.dateFormatted;
                row.getCell(2).value = f.periodLabel;
                row.getCell(3).value = f.category;
                row.getCell(4).value = f.summary;
                row.getCell(6).value = f.status;
                applyExcelRowStyle(row, 7, { zebra: idx % 2 === 1 });
                setTierFill(row.getCell(6), f.status === 'FYI' ? 'ok' : 'fair');
            });
        }

        rIdx++;
        styleExcelSectionBar(ws, rIdx++, 'G', 'CATATAN & REKOMENDASI OTOMATIS');
        data.notesAndRecommendations.forEach(note => {
            const row = ws.getRow(rIdx++);
            ws.mergeCells(`A${rIdx - 1}:G${rIdx - 1}`);
            row.getCell(1).value = `• ${note}`;
            applyExcelRowStyle(row, 7, {});
        });

        appendExcelSignatureBlock(ws, rIdx + 1, 7, data.preparedBy);

        // SHEET 2: MATRIKS CSI DETAIL INDIKATOR (A1-C5)
        const ws2 = wb.addWorksheet('Matriks CSI (A1-C5)', {
            pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
        });
        ws2.columns = [
            { width: 6 }, { width: 8 }, { width: 22 }, { width: 42 },
            { width: 11 }, { width: 11 }, { width: 11 }, { width: 12 }
        ];
        styleExcelBanner(ws2, 'H', `LAMPIRAN MATRIKS CSI DETAIL — ${p.name}`, `Periode: ${data.periodCtx.cumulativeLabel} | Total Responden: ${data.kpi.totalRespondents}`);

        const mh = ws2.getRow(4);
        mh.values = ['No', 'Kode', 'Fasa', 'Atribut / Indikator', 'Indeks (I)', 'Indeks (S)', 'GAP (S-I)', 'I x S'];
        applyExcelRowStyle(mh, 8, { isHeader: true });

        let mIdx = 5;
        data.indicatorMatrixRows.forEach((r, idx) => {
            const row = ws2.getRow(mIdx++);
            row.getCell(1).value = r.no;
            row.getCell(2).value = r.code;
            row.getCell(3).value = `Fasa ${r.categoryCode} · ${r.categoryName}`;
            row.getCell(4).value = r.text;
            row.getCell(5).value = r.hasRatings ? Number(r.indexI.toFixed(2)) : 0;
            row.getCell(6).value = r.hasRatings ? Number(r.indexS.toFixed(2)) : 0;
            row.getCell(7).value = r.hasRatings ? Number(r.gap.toFixed(2)) : 0;
            row.getCell(8).value = r.hasRatings ? Number(r.impSatisf.toFixed(2)) : 0;
            applyExcelRowStyle(row, 8, { zebra: idx % 2 === 1 });
            [1, 2].forEach(c => { row.getCell(c).alignment = { horizontal: 'center', vertical: 'middle' }; });
            [5, 6, 7, 8].forEach(c => {
                row.getCell(c).alignment = { horizontal: 'right', vertical: 'middle' };
                row.getCell(c).numFmt = '0.00';
            });
            if (r.hasRatings && r.gap < 0) setTierFill(row.getCell(7), 'warn');
        });

        return wb;
    }

    function buildAnnualExcelWorkbook(ExcelJS, data) {
        const wb = new ExcelJS.Workbook();
        wb.creator = 'PT Len Railway Systems — Portal Mutu';
        wb.created = new Date();

        const ws = wb.addWorksheet('Resume Tahunan', {
            pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
        });
        ws.columns = [
            { width: 6 }, { width: 22 }, { width: 28 }, { width: 16 },
            { width: 22 }, { width: 18 }, { width: 18 }, { width: 14 }, { width: 14 }
        ];

        styleExcelBanner(ws, 'I', data.title, `${data.subtitle} | No. Dokumen: ${data.docNumber}`);

        const m1 = ws.getRow(4);
        m1.getCell(1).value = 'Periode Bulan Ini';
        ws.mergeCells('A4:B4');
        m1.getCell(3).value = data.periodCtx.monthlyLabel;
        ws.mergeCells('C4:E4');
        m1.getCell(6).value = 'Dipersiapkan Oleh';
        m1.getCell(7).value = data.preparedBy;
        ws.mergeCells('G4:I4');
        applyExcelRowStyle(m1, 9, {});

        const m2 = ws.getRow(5);
        m2.getCell(1).value = 'Periode Akumulasi';
        ws.mergeCells('A5:B5');
        m2.getCell(3).value = data.periodCtx.cumulativeLabel;
        ws.mergeCells('C5:E5');
        m2.getCell(6).value = 'Tanggal Laporan (WIB)';
        m2.getCell(7).value = data.reportDateWib;
        ws.mergeCells('G5:I5');
        applyExcelRowStyle(m2, 9, {});

        const kpiRow = ws.getRow(6);
        ws.mergeCells('A6:C6');
        ws.mergeCells('D6:F6');
        ws.mergeCells('G6:I6');
        kpiRow.getCell(1).value = `Responden Bulan Ini: ${data.kpi.monthlyRespondents} (Akumulasi: ${data.kpi.cumulativeRespondents})`;
        kpiRow.getCell(4).value = `CSI Bulan Ini: ${data.kpi.csiMonthlyDisplay} (${data.kpi.interpretationMonthly.upper})`;
        kpiRow.getCell(7).value = `CSI Akumulasi: ${data.kpi.csiDisplay} (${data.kpi.interpretation.upper})`;
        applyExcelRowStyle(kpiRow, 9, {});
        setTierFill(kpiRow.getCell(7), data.kpi.interpretation.tier);
        kpiRow.height = 24;

        let rIdx = 8;
        // Seksi 1
        styleExcelSectionBar(ws, rIdx++, 'I', `1. RESPONDEN YANG MASUK DI BULAN INI (${data.periodCtx.monthlyLabel})`);
        const s1h = ws.getRow(rIdx++);
        ws.mergeCells(`B${rIdx - 1}:D${rIdx - 1}`);
        ws.mergeCells(`E${rIdx - 1}:G${rIdx - 1}`);
        ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
        s1h.getCell(1).value = 'No';
        s1h.getCell(2).value = 'Nama Proyek';
        s1h.getCell(5).value = 'Kategori';
        s1h.getCell(8).value = 'Jumlah Responden';
        applyExcelRowStyle(s1h, 9, { isHeader: true });

        if (data.section1Respondents.length === 0) {
            const empty = ws.getRow(rIdx++);
            ws.mergeCells(`A${rIdx - 1}:I${rIdx - 1}`);
            empty.getCell(1).value = 'NIHIL — Belum ada responden masuk di bulan ini.';
            applyExcelRowStyle(empty, 9, {});
            empty.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
        } else {
            data.section1Respondents.forEach((item, idx) => {
                const row = ws.getRow(rIdx++);
                ws.mergeCells(`B${rIdx - 1}:D${rIdx - 1}`);
                ws.mergeCells(`E${rIdx - 1}:G${rIdx - 1}`);
                ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
                row.getCell(1).value = item.no;
                row.getCell(2).value = item.projectName;
                row.getCell(5).value = item.categoryLabel;
                row.getCell(8).value = item.count;
                applyExcelRowStyle(row, 9, { zebra: idx % 2 === 1 });
                row.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
                row.getCell(8).alignment = { horizontal: 'center', vertical: 'middle' };
            });
        }
        const s1tot = ws.getRow(rIdx++);
        ws.mergeCells(`A${rIdx - 1}:G${rIdx - 1}`);
        ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
        s1tot.getCell(1).value = 'TOTAL RESPONDEN BULAN INI';
        s1tot.getCell(8).value = data.totalMonthlyRespondents;
        applyExcelRowStyle(s1tot, 9, { isTotal: true });
        s1tot.getCell(8).alignment = { horizontal: 'center', vertical: 'middle' };

        rIdx++;
        // Seksi 2
        styleExcelSectionBar(ws, rIdx++, 'I', '2. UPDATE NILAI CSI');
        const s2h = ws.getRow(rIdx++);
        ws.mergeCells(`A${rIdx - 1}:C${rIdx - 1}`);
        ws.mergeCells(`D${rIdx - 1}:E${rIdx - 1}`);
        ws.mergeCells(`F${rIdx - 1}:G${rIdx - 1}`);
        ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
        s2h.getCell(1).value = 'Kategori';
        s2h.getCell(4).value = 'CSI Bulan Ini (%)';
        s2h.getCell(6).value = 'CSI Akumulasi (%)';
        s2h.getCell(8).value = 'Interpretasi';
        applyExcelRowStyle(s2h, 9, { isHeader: true });

        data.section2CsiUpdates.concat([data.section2Total]).forEach((cat, idx, arr) => {
            const isTot = idx === arr.length - 1;
            const row = ws.getRow(rIdx++);
            ws.mergeCells(`A${rIdx - 1}:C${rIdx - 1}`);
            ws.mergeCells(`D${rIdx - 1}:E${rIdx - 1}`);
            ws.mergeCells(`F${rIdx - 1}:G${rIdx - 1}`);
            ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
            row.getCell(1).value = cat.label;
            if (cat.hasMonthly) {
                row.getCell(4).value = cat.csiMonthly / 100;
                row.getCell(4).numFmt = '0.00%';
            } else {
                row.getCell(4).value = 'NIHIL';
            }
            if (cat.hasCumulative) {
                row.getCell(6).value = cat.csiCumulative / 100;
                row.getCell(6).numFmt = '0.00%';
            } else {
                row.getCell(6).value = 'NIHIL';
            }
            row.getCell(8).value = cat.interpretation.label;
            applyExcelRowStyle(row, 9, { isTotal: isTot, zebra: !isTot && idx % 2 === 1 });
            row.getCell(4).alignment = { horizontal: 'right', vertical: 'middle' };
            row.getCell(6).alignment = { horizontal: 'right', vertical: 'middle' };
            row.getCell(8).alignment = { horizontal: 'center', vertical: 'middle' };
            setTierFill(row.getCell(8), cat.interpretation.tier);
        });

        rIdx++;
        // Seksi 3
        styleExcelSectionBar(ws, rIdx++, 'I', '3. PROYEK YANG MASIH KEKURANGAN RESPONDEN (MIN. 3 PER KATEGORI)');
        const s3h = ws.getRow(rIdx++);
        ws.mergeCells(`B${rIdx - 1}:C${rIdx - 1}`);
        ws.mergeCells(`D${rIdx - 1}:E${rIdx - 1}`);
        ws.mergeCells(`F${rIdx - 1}:G${rIdx - 1}`);
        ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
        s3h.getCell(1).value = 'No';
        s3h.getCell(2).value = 'Nama Proyek';
        s3h.getCell(4).value = 'L&D (Tim Sales)';
        s3h.getCell(6).value = 'Saat Proyek (Tim Proyek)';
        s3h.getCell(8).value = 'Pemeliharaan (Tim Maintenance)';
        applyExcelRowStyle(s3h, 9, { isHeader: true });

        data.section3Shortages.forEach((pr, idx) => {
            const row = ws.getRow(rIdx++);
            ws.mergeCells(`B${rIdx - 1}:C${rIdx - 1}`);
            ws.mergeCells(`D${rIdx - 1}:E${rIdx - 1}`);
            ws.mergeCells(`F${rIdx - 1}:G${rIdx - 1}`);
            ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
            row.getCell(1).value = pr.no;
            row.getCell(2).value = pr.projectName;
            row.getCell(4).value = pr.shortageA;
            row.getCell(6).value = pr.shortageB;
            row.getCell(8).value = pr.shortageC;
            applyExcelRowStyle(row, 9, { zebra: idx % 2 === 1 });
            [1, 4, 6, 8].forEach(c => { row.getCell(c).alignment = { horizontal: 'center', vertical: 'middle' }; });
            setTierFill(row.getCell(4), pr.shortageA > 0 ? 'warn' : 'ok');
            setTierFill(row.getCell(6), pr.shortageB > 0 ? 'warn' : 'ok');
            setTierFill(row.getCell(8), pr.shortageC > 0 ? 'warn' : 'ok');
        });

        rIdx++;
        // Seksi 4 & 5 (Tabel Terpisah Rapi)
        styleExcelSectionBar(ws, rIdx++, 'I', `4. KELUHAN BULAN INI (Total: ${data.section4MonthlyComplaints.length === 0 ? 'NIHIL' : data.section4MonthlyComplaints.length})`);
        const s4h = ws.getRow(rIdx++);
        ws.mergeCells(`B${rIdx - 1}:C${rIdx - 1}`);
        ws.mergeCells(`D${rIdx - 1}:G${rIdx - 1}`);
        ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
        s4h.getCell(1).value = 'Tgl';
        s4h.getCell(2).value = 'Proyek';
        s4h.getCell(4).value = 'Keluhan';
        s4h.getCell(8).value = 'Kategori';
        applyExcelRowStyle(s4h, 9, { isHeader: true });

        if (data.section4MonthlyComplaints.length === 0) {
            const empty = ws.getRow(rIdx++);
            ws.mergeCells(`A${rIdx - 1}:I${rIdx - 1}`);
            empty.getCell(1).value = 'NIHIL';
            applyExcelRowStyle(empty, 9, {});
            empty.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
        } else {
            data.section4MonthlyComplaints.forEach((c, idx) => {
                const row = ws.getRow(rIdx++);
                ws.mergeCells(`B${rIdx - 1}:C${rIdx - 1}`);
                ws.mergeCells(`D${rIdx - 1}:G${rIdx - 1}`);
                ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
                row.getCell(1).value = c.dateFormatted;
                row.getCell(2).value = c.projectName;
                row.getCell(4).value = `${c.ticketId}: ${c.summary}`;
                row.getCell(8).value = c.category;
                applyExcelRowStyle(row, 9, { zebra: idx % 2 === 1 });
            });
        }

        rIdx++;
        styleExcelSectionBar(ws, rIdx++, 'I', `5. FEEDBACK BULAN INI (Total: ${data.section5MonthlyFeedback.length === 0 ? 'NIHIL' : data.section5MonthlyFeedback.length})`);
        const s5h = ws.getRow(rIdx++);
        ws.mergeCells(`B${rIdx - 1}:C${rIdx - 1}`);
        ws.mergeCells(`D${rIdx - 1}:G${rIdx - 1}`);
        ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
        s5h.getCell(1).value = 'Tgl';
        s5h.getCell(2).value = 'Proyek';
        s5h.getCell(4).value = 'Feedback / Masukan';
        s5h.getCell(8).value = 'Kategori';
        applyExcelRowStyle(s5h, 9, { isHeader: true });

        if (data.section5MonthlyFeedback.length === 0) {
            const empty = ws.getRow(rIdx++);
            ws.mergeCells(`A${rIdx - 1}:I${rIdx - 1}`);
            empty.getCell(1).value = 'NIHIL';
            applyExcelRowStyle(empty, 9, {});
            empty.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
        } else {
            data.section5MonthlyFeedback.forEach((f, idx) => {
                const row = ws.getRow(rIdx++);
                ws.mergeCells(`B${rIdx - 1}:C${rIdx - 1}`);
                ws.mergeCells(`D${rIdx - 1}:G${rIdx - 1}`);
                ws.mergeCells(`H${rIdx - 1}:I${rIdx - 1}`);
                row.getCell(1).value = f.dateFormatted;
                row.getCell(2).value = f.projectName;
                row.getCell(4).value = f.summary;
                row.getCell(8).value = f.category;
                applyExcelRowStyle(row, 9, { zebra: idx % 2 === 1 });
            });
        }

        rIdx++;
        // Seksi 6
        styleExcelSectionBar(ws, rIdx++, 'I', '6. KELUHAN YANG BELUM CLOSE (OPEN / IN PROGRESS)');
        const s6h = ws.getRow(rIdx++);
        s6h.values = ['No', 'Tgl Keluhan', 'Proyek', 'Kategori', 'Keluhan', 'Rencana Perbaikan', 'Rencana Pencegahan', 'Target Close', 'Status'];
        applyExcelRowStyle(s6h, 9, { isHeader: true });

        if (data.section6OpenComplaints.length === 0) {
            const empty = ws.getRow(rIdx++);
            ws.mergeCells(`A${rIdx - 1}:I${rIdx - 1}`);
            empty.getCell(1).value = 'NIHIL — Seluruh keluhan telah berstatus Resolved.';
            applyExcelRowStyle(empty, 9, {});
            empty.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
        } else {
            data.section6OpenComplaints.forEach((c, idx) => {
                const row = ws.getRow(rIdx++);
                row.getCell(1).value = c.no;
                row.getCell(2).value = c.dateFormatted;
                row.getCell(3).value = c.projectName;
                row.getCell(4).value = c.category;
                row.getCell(5).value = `${c.ticketId}: ${c.complaint}`;
                row.getCell(6).value = c.correctivePlan;
                row.getCell(7).value = c.preventivePlan;
                row.getCell(8).value = c.targetClose;
                row.getCell(9).value = c.status;
                applyExcelRowStyle(row, 9, { zebra: idx % 2 === 1 });
                setTierFill(row.getCell(9), 'warn');
            });
        }

        rIdx++;
        styleExcelSectionBar(ws, rIdx++, 'I', 'KETERANGAN OTOMATIS');
        data.autoNotes.forEach((note, idx) => {
            const row = ws.getRow(rIdx++);
            ws.mergeCells(`A${rIdx - 1}:I${rIdx - 1}`);
            row.getCell(1).value = `${idx + 1}. ${note}`;
            applyExcelRowStyle(row, 9, {});
        });

        appendExcelSignatureBlock(ws, rIdx + 1, 9, data.preparedBy);

        // SHEET 2: KOMPARASI PROYEK & TOP PRIORITAS
        const ws2 = wb.addWorksheet('Komparasi Proyek', {
            pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
        });
        ws2.columns = [{ width: 34 }, { width: 20 }, { width: 14 }, { width: 14 }, { width: 22 }, { width: 14 }];
        styleExcelBanner(ws2, 'F', `KOMPARASI PROYEK & PRIORITAS PERBAIKAN (${data.periodCtx.cumulativeLabel})`, `No. Dokumen: ${data.docNumber}`);
        const ph = ws2.getRow(4);
        ph.values = ['Nama Proyek', 'No. Kontrak', 'Responden', 'Skor CSI (%)', 'Interpretasi', 'Keluhan'];
        applyExcelRowStyle(ph, 6, { isHeader: true });

        let pIdx = 5;
        data.projectComparisons.forEach((pr, idx) => {
            const row = ws2.getRow(pIdx++);
            row.getCell(1).value = pr.projectName;
            row.getCell(2).value = pr.contractCode;
            row.getCell(3).value = pr.respondentCount;
            if (pr.hasSurveyData) {
                row.getCell(4).value = pr.csiPct / 100;
                row.getCell(4).numFmt = '0.00%';
            } else {
                row.getCell(4).value = 'NIHIL';
            }
            row.getCell(5).value = pr.interpretation;
            row.getCell(6).value = pr.complaintCount;
            applyExcelRowStyle(row, 6, { zebra: idx % 2 === 1 });
        });

        return wb;
    }

    /**
     * Fallback CSV regional Indonesia (delimiter ';' + baris pertama 'sep=;') bila ExcelJS gagal dimuat.
     */
    function buildFallbackSemicolonCsv(data) {
        const lines = ['sep=;'];
        const add = (cols) => lines.push(cols.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';'));

        add(['PT LEN RAILWAY SYSTEMS', data.title]);
        add(['No. Dokumen', data.docNumber, 'Periode Bulanan', data.periodCtx.monthlyLabel, 'Akumulasi', data.periodCtx.cumulativeLabel]);
        add([]);

        if (data.type === 'project') {
            add(['Kategori', 'Responden Bulan Ini', 'Responden Akumulasi', 'Total Responden', 'Minimal', 'Kekurangan', 'CSI (%)']);
            data.categoryRows.forEach(r => add([r.label, r.monthlyCount, r.cumulativeCount, r.totalCount, r.minRequired, r.shortage, r.csiDisplay]));
            add(['TOTAL', data.totalRow.monthlyCount, data.totalRow.cumulativeCount, data.totalRow.totalCount, data.totalRow.minRequired, data.totalRow.shortage, data.totalRow.csiDisplay]);
        } else {
            add(['Kategori', 'CSI Bulan Ini (%)', 'CSI Akumulasi (%)', 'Interpretasi']);
            data.section2CsiUpdates.forEach(r => add([r.label, r.monthlyDisplay, r.cumulativeDisplay, r.interpretation.label]));
            add(['TOTAL', data.section2Total.monthlyDisplay, data.section2Total.cumulativeDisplay, data.section2Total.interpretation.label]);
        }

        return '\uFEFF' + lines.join('\n');
    }

    function recordExportAudit(dataset, formatLabel) {
        if (!window.LrsAuditLog || typeof window.LrsAuditLog.record !== 'function') return;
        const isAnnual = dataset.type === 'annual';
        const actionName = isAnnual
            ? `Unduh Resume Keseluruhan (${formatLabel})`
            : `Unduh Resume Proyek (${formatLabel})`;
        const targetRef = isAnnual
            ? `${dataset.periodCtx.year}-${dataset.periodCtx.monthFilter}`
            : (dataset.profile.code && dataset.profile.code !== '-' ? dataset.profile.code : dataset.profile.name);
        const reason = isAnnual
            ? `Ekspor ${dataset.docNumber} periode ${dataset.periodCtx.cumulativeLabel} (${dataset.kpi.cumulativeRespondents} responden, CSI ${dataset.kpi.csiDisplay})`
            : `Ekspor ${dataset.docNumber} proyek "${dataset.profile.name}" periode ${dataset.periodCtx.cumulativeLabel} (CSI ${dataset.kpi.csiDisplay})`;

        window.LrsAuditLog.record({
            module: 'Ekspor',
            action: actionName,
            target_ref: targetRef,
            reason
        });
    }

    function matchesExactDateRange(dateInput, dateFrom, dateTo) {
        if (typeof window.isWithinDateRange === 'function') {
            return window.isWithinDateRange(dateInput, dateFrom, dateTo);
        }
        const f = String(dateFrom || '').trim();
        const t = String(dateTo || '').trim();
        if (!f && !t) return true;
        if (!dateInput) return false;
        const d = new Date(dateInput);
        if (Number.isNaN(d.getTime())) return false;
        const ts = d.getTime();
        if (f) {
            const p = f.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            const s = p ? new Date(Number(p[1]), Number(p[2]) - 1, Number(p[3]), 0, 0, 0, 0) : new Date(f);
            if (!Number.isNaN(s.getTime()) && ts < s.getTime()) return false;
        }
        if (t) {
            const p = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            const e = p ? new Date(Number(p[1]), Number(p[2]) - 1, Number(p[3]), 23, 59, 59, 999) : new Date(t);
            if (!Number.isNaN(e.getTime()) && ts > e.getTime()) return false;
        }
        return true;
    }

    function buildDateRangeMeta(dateFrom, dateTo) {
        const f = String(dateFrom || '').trim();
        const t = String(dateTo || '').trim();
        if (!f && !t) {
            return { hasDateFilter: false, label: 'Semua Tanggal', slug: '' };
        }
        if (f && t) {
            return {
                hasDateFilter: true,
                label: `${f} s/d ${t}`,
                slug: `${f.replace(/-/g, '')}-${t.replace(/-/g, '')}`
            };
        }
        if (f) {
            return {
                hasDateFilter: true,
                label: `Mulai ${f}`,
                slug: `Mulai-${f.replace(/-/g, '')}`
            };
        }
        return {
            hasDateFilter: true,
            label: `Hingga ${t}`,
            slug: `Hingga-${t.replace(/-/g, '')}`
        };
    }

    function buildRawSurveyReportData(params) {
        const p = (params && typeof params === 'object') ? params : {};
        const scope = String(p.scope || modalState.rawSurveyScope || 'all').trim();
        const categoryFilter = String(p.category || modalState.rawSurveyCategory || 'all').trim();
        const year = p.year !== undefined ? p.year : modalState.rawSurveyYear;
        const monthFrom = p.monthFrom !== undefined ? p.monthFrom : modalState.rawSurveyMonthFrom;
        const monthTo = p.monthTo !== undefined ? p.monthTo : modalState.rawSurveyMonthTo;
        const dateFrom = p.dateFrom !== undefined ? p.dateFrom : modalState.rawSurveyDateFrom;
        const dateTo = p.dateTo !== undefined ? p.dateTo : modalState.rawSurveyDateTo;

        const periodCtx = buildPeriodContext(year, monthFrom, monthTo);
        const dateMeta = buildDateRangeMeta(dateFrom, dateTo);
        const allSurveys = readArray(SURVEY_KEY);
        const masterProjects = readArray(PROJECT_KEY);
        const matchedMaster = (scope !== 'all' && scope !== 'GENERAL')
            ? masterProjects.find(pr => pr && (String(pr.name || '').trim().toLowerCase() === scope.toLowerCase() || String(pr.code || '').trim().toLowerCase() === scope.toLowerCase()))
            : null;

        const filteredSurveys = allSurveys.filter(s => {
            if (!s || typeof s !== 'object') return false;
            if (scope === 'GENERAL' && !isGeneralRecord(s)) return false;
            if (scope !== 'all' && scope !== 'GENERAL' && !matchesProjectKey(s, scope, matchedMaster, true)) return false;
            if (categoryFilter !== 'all' && String(s.category_id || '').toUpperCase() !== categoryFilter.toUpperCase()) return false;
            const dStr = s.submitted_at || s.created_at || s.date || '';
            if (!periodCtx.isInCumulativePeriod(dStr)) return false;
            if (!matchesExactDateRange(dStr, dateFrom, dateTo)) return false;
            return true;
        }).sort((a, b) => new Date(b.submitted_at || 0).getTime() - new Date(a.submitted_at || 0).getTime());

        const { indicatorTextMap } = getCategoriesMetadata();
        let totalActual = 0;
        let totalPossible = 0;
        let lowScoreCount = 0;
        const answerRows = [];

        const surveyRows = filteredSurveys.map((s, idx) => {
            const answers = Array.isArray(s.answers) ? s.answers : [];
            let sumImp = 0;
            let sumSat = 0;
            let cnt = 0;
            const lowReasons = [];

            answers.forEach(a => {
                if (!a || typeof a !== 'object') return;
                const imp = parseInt(a.kepentingan, 10) || 0;
                const sat = parseInt(a.kepuasan, 10) || 0;
                const qId = String(a.question_id || '').trim().toUpperCase();
                if (sat > 0) {
                    sumImp += imp;
                    sumSat += sat;
                    cnt++;
                    totalActual += sat;
                    totalPossible += 5;
                    if (sat < 4) {
                        lowScoreCount++;
                        const reason = String(a.reason || 'Tanpa keterangan').trim();
                        lowReasons.push(`[${qId || '-'} Skor ${sat}] ${reason}`);
                    }
                }
                answerRows.push({
                    referenceNo: s.reference_no || '-',
                    submittedAt: formatWibDateTime(s.submitted_at || s.created_at || s.date),
                    projectName: isGeneralRecord(s) ? 'Survei Umum (Non-Kontrak)' : (s.project_name || '-'),
                    clientName: s.client_name || s.respondent_id || '-',
                    questionId: qId || '-',
                    categoryName: a.category || s.category_name || '-',
                    questionText: indicatorTextMap[qId] || a.pertanyaan || a.indicator_text || qId || '-',
                    kepentingan: imp || '-',
                    kepuasan: sat || '-',
                    reason: sat > 0 && sat < 4 ? String(a.reason || 'Tanpa keterangan').trim() : '-'
                });
            });

            const avgImp = cnt > 0 ? (sumImp / cnt).toFixed(2) : '-';
            const avgSat = cnt > 0 ? (sumSat / cnt).toFixed(2) : '-';
            const satPct = cnt > 0 ? ((sumSat / (cnt * 5)) * 100).toFixed(1) : '0.0';

            return {
                no: idx + 1,
                referenceNo: s.reference_no || '-',
                submittedAt: formatWibDateTime(s.submitted_at || s.created_at || s.date),
                submittedAtShort: formatWibDateOnly(s.submitted_at || s.created_at || s.date),
                respondentId: s.respondent_id || '-',
                clientName: s.client_name || s.respondent_id || '-',
                clientRole: s.client_role || '-',
                sourceLabel: isGeneralRecord(s) ? 'Survei Umum' : 'Proyek Kontrak',
                projectCode: s.project_code || '-',
                projectName: isGeneralRecord(s) ? 'Survei Umum (Non-Kontrak)' : (s.project_name || '-'),
                category: s.category_name || `Kategori ${s.category_id || '-'}`,
                personnel: s.accompanying_personnel || '-',
                waStatus: s.personnel_wa_status || '-',
                avgImp,
                avgSat,
                satPct,
                lowCount: lowReasons.length,
                lowReasons: lowReasons.length > 0 ? lowReasons.join('; ') : '-',
                attachment: s.attachment_name || '-',
                notes: s.general_notes || s.suggestion || '-'
            };
        });

        const csiScore = totalPossible > 0 ? Math.round(((totalActual / totalPossible) * 100) * 10) / 10 : 0;
        const hasSurveyData = filteredSurveys.length > 0 && totalPossible > 0;
        const interpretation = interpretCsiScore(csiScore, hasSurveyData);

        const scopeLabel = scope === 'all'
            ? 'Tahunan / Keseluruhan (Semua Proyek)'
            : (scope === 'GENERAL' ? 'Survei Umum (Non-Kontrak)' : scope);
        const scopeSlug = scope === 'all'
            ? 'Tahunan-Semua-Proyek'
            : (scope === 'GENERAL' ? 'Survei-Umum' : slugifyFilename(scope).replace(/_/g, '-'));
        const periodSlug = dateMeta.hasDateFilter ? dateMeta.slug : periodCtx.periodSlug;

        return {
            type: 'raw_survey',
            reportDateWib: formatWibDateTime(),
            periodCtx,
            periodLabel: periodCtx.cumulativeLabel,
            periodSlug,
            dateRangeLabel: dateMeta.label,
            scopeLabel,
            scopeSlug,
            categoryLabel: categoryFilter === 'all' ? 'Semua Kategori (A, B, C)' : `Kategori ${categoryFilter}`,
            surveys: filteredSurveys,
            surveyRows,
            answerRows,
            hasAnyData: filteredSurveys.length > 0,
            kpi: {
                csiScore,
                csiDisplay: formatPctId(csiScore, hasSurveyData),
                hasSurveyData,
                interpretation,
                totalRespondents: filteredSurveys.length,
                lowScoreCount,
                totalAnswers: answerRows.length
            }
        };
    }

    function buildRawComplaintReportData(params) {
        const p = (params && typeof params === 'object') ? params : {};
        const statusFilter = String(p.status !== undefined ? p.status : modalState.rawComplaintStatus || 'all').trim();
        const categoryFilter = String(p.category !== undefined ? p.category : modalState.rawComplaintCategory || 'all').trim();
        const searchQuery = String(p.search !== undefined ? p.search : modalState.rawComplaintSearch || '').trim();
        const year = p.year !== undefined ? p.year : modalState.rawComplaintYear;
        const monthFrom = p.monthFrom !== undefined ? p.monthFrom : modalState.rawComplaintMonthFrom;
        const monthTo = p.monthTo !== undefined ? p.monthTo : modalState.rawComplaintMonthTo;
        const dateFrom = p.dateFrom !== undefined ? p.dateFrom : modalState.rawComplaintDateFrom;
        const dateTo = p.dateTo !== undefined ? p.dateTo : modalState.rawComplaintDateTo;

        const periodCtx = buildPeriodContext(year, monthFrom, monthTo);
        const dateMeta = buildDateRangeMeta(dateFrom, dateTo);
        const allComplaints = readArray(COMPLAINT_KEY);
        const q = searchQuery.toLowerCase();

        const filtered = allComplaints.filter(c => {
            if (!c || typeof c !== 'object') return false;
            if (statusFilter !== 'all' && String(c.status || '').toLowerCase() !== statusFilter.toLowerCase()) return false;
            if (categoryFilter !== 'all' && !String(c.category || '').toLowerCase().includes(categoryFilter.toLowerCase())) return false;
            if (q) {
                const target = `${c.ticket_id || ''} ${c.reporter_name || c.client_name || ''} ${c.project_name || ''} ${c.title || c.subject || ''} ${c.description || ''}`.toLowerCase();
                if (!target.includes(q)) return false;
            }
            const dStr = c.created_at || c.submitted_at || c.date || '';
            if (!periodCtx.isInCumulativePeriod(dStr)) return false;
            if (!matchesExactDateRange(dStr, dateFrom, dateTo)) return false;
            return true;
        }).sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());

        let openCount = 0;
        let inProgressCount = 0;
        let resolvedCount = 0;
        let onTimeCount = 0;

        const rows = filtered.map((c, idx) => {
            const st = String(c.status || 'Open');
            const stLower = st.toLowerCase();
            if (stLower === 'resolved') resolvedCount++;
            else if (stLower === 'in progress') inProgressCount++;
            else openCount++;

            const slaHours = safeNum(c.sla_hours, 24);
            const createdMs = new Date(c.created_at || 0).getTime();
            const endMs = stLower === 'resolved' && c.resolved_at ? new Date(c.resolved_at).getTime() : Date.now();
            const elapsedHours = createdMs > 0 ? (endMs - createdMs) / (1000 * 3600) : 0;
            const isOnTime = elapsedHours <= slaHours;
            if (stLower === 'resolved' && isOnTime) onTimeCount++;

            let slaStatus = 'Tepat Waktu';
            if (stLower === 'resolved') {
                slaStatus = isOnTime ? 'Selesai Tepat Waktu' : 'Selesai Melewati SLA';
            } else if (!isOnTime) {
                slaStatus = 'Melewati Batas SLA';
            } else if (slaHours - elapsedHours <= 4) {
                slaStatus = 'Mendekati Batas SLA';
            }

            return {
                no: idx + 1,
                ticketId: c.ticket_id || c.ticket_number || c.id || '-',
                createdAt: formatWibDateTime(c.created_at || c.submitted_at || c.date),
                createdAtShort: formatWibDateOnly(c.created_at || c.submitted_at || c.date),
                inProgressAt: c.in_progress_at ? formatWibDateTime(c.in_progress_at) : '-',
                resolvedAt: c.resolved_at ? formatWibDateTime(c.resolved_at) : '-',
                projectCode: c.project_code || '-',
                projectName: isGeneralRecord(c) ? 'Survei Umum (Non-Kontrak)' : (c.project_name || '-'),
                reporterName: c.reporter_name || c.client_name || '-',
                reporterContact: c.reporter_contact || '-',
                category: c.category || '-',
                urgency: c.urgency || 'Sedang',
                status: st,
                slaHours,
                slaStatus,
                title: c.title || c.subject || c.description || '-',
                description: c.description || '-',
                pic: c.pic_name || c.pic || 'Belum Ditugaskan',
                rca: c.rca || c.root_cause || '-',
                capa: c.capa || c.action_taken || '-',
                attachment: c.attachment_name || '-'
            };
        });

        const slaPct = filtered.length > 0 ? Math.round((onTimeCount / filtered.length) * 100) : 100;
        const periodSlug = dateMeta.hasDateFilter ? dateMeta.slug : periodCtx.periodSlug;

        return {
            type: 'raw_complaint',
            reportDateWib: formatWibDateTime(),
            periodCtx,
            periodLabel: periodCtx.cumulativeLabel,
            periodSlug,
            dateRangeLabel: dateMeta.label,
            statusLabel: statusFilter === 'all' ? 'Semua Status' : statusFilter,
            categoryLabel: categoryFilter === 'all' ? 'Semua Kategori' : categoryFilter,
            searchQuery: searchQuery || '-',
            rows,
            hasAnyData: rows.length > 0,
            kpi: {
                csiDisplay: rows.length > 0 ? `${slaPct}%` : 'NIHIL',
                hasSurveyData: rows.length > 0,
                interpretation: {
                    label: rows.length === 0 ? 'Data Kosong' : (slaPct >= 80 ? 'SLA Baik' : 'Perlu Perhatian'),
                    tier: slaPct >= 80 ? 'good' : 'fair'
                },
                totalCount: rows.length,
                openCount,
                inProgressCount,
                resolvedCount,
                activeCount: openCount + inProgressCount
            }
        };
    }

    function resolveReportDataset(type, params) {
        const p = (params && typeof params === 'object') ? params : {};
        if (type === 'raw_survey') {
            return buildRawSurveyReportData(p);
        }
        if (type === 'raw_complaint') {
            return buildRawComplaintReportData(p);
        }
        return type === 'project'
            ? buildProjectReportData(
                p.projectKey || modalState.projectKey,
                p.year || p.yearFilter || modalState.projectYear,
                p.monthFrom !== undefined ? p.monthFrom : (p.month !== undefined ? p.month : modalState.projectMonthFrom),
                p.monthTo !== undefined ? p.monthTo : (p.month !== undefined ? undefined : modalState.projectMonthTo)
            )
            : buildAnnualReportData(
                p.year || modalState.year,
                p.monthFrom !== undefined ? p.monthFrom : (p.month !== undefined ? p.month : modalState.monthFrom),
                p.monthTo !== undefined ? p.monthTo : (p.month !== undefined ? undefined : modalState.monthTo)
            );
    }

    function exportPdfReport(type, params) {
        const dataset = resolveReportDataset(type, params);
        if (!dataset.hasAnyData) {
            if (typeof window.showAdminToast === 'function') {
                window.showAdminToast('Tidak ada data pada periode terpilih untuk diunduh.');
            }
            return false;
        }

        if (window.LrsReportExporter && typeof window.LrsReportExporter.exportModalReportPdf === 'function') {
            const pdfFilename = window.LrsReportExporter.exportModalReportPdf(dataset);
            if (pdfFilename) {
                recordExportAudit(dataset, 'PDF (.pdf)');
                if (typeof window.showAdminToast === 'function') {
                    window.showAdminToast(`Dokumen PDF ${pdfFilename} berhasil diunduh.`);
                }
                return true;
            }
        }

        const htmlDoc = dataset.type === 'project'
            ? buildProjectPdfHtml(dataset)
            : buildAnnualPdfHtml(dataset);

        const oldFrame = document.getElementById('print-iframe-lrs');
        if (oldFrame && oldFrame.parentElement) oldFrame.remove();

        const iframe = document.createElement('iframe');
        iframe.id = 'print-iframe-lrs';
        iframe.setAttribute('aria-hidden', 'true');
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        document.body.appendChild(iframe);

        const doc = iframe.contentWindow && iframe.contentWindow.document;
        if (doc) {
            doc.open();
            doc.write(htmlDoc);
            doc.close();
            setTimeout(() => {
                try {
                    iframe.contentWindow.focus();
                    iframe.contentWindow.print();
                } catch (e) {
                    console.error('[LrsReportGenerator] Gagal mencetak PDF:', e);
                }
            }, 180);
        }

        recordExportAudit(dataset, 'PDF');
        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast(`Laporan ${dataset.docNumber} siap dicetak / disimpan sebagai PDF A4.`);
        }
        return true;
    }

    function triggerDownloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => {
            try { URL.revokeObjectURL(url); } catch (_) {}
        }, 1500);
    }

    async function exportExcelReport(type, params) {
        const dataset = resolveReportDataset(type, params);
        if (!dataset.hasAnyData) {
            if (typeof window.showAdminToast === 'function') {
                window.showAdminToast('Tidak ada data pada periode terpilih untuk diunduh.');
            }
            return false;
        }

        const periodSlug = dataset.periodCtx.periodSlug
            || (dataset.periodCtx.isFullYear
                ? `${dataset.periodCtx.year}-Full`
                : `${dataset.periodCtx.year}-${dataset.periodCtx.monthFilter}`);
        const baseName = dataset.type === 'annual'
            ? `Resume-Keseluruhan-PTLRS-${periodSlug}`
            : `Resume-Proyek-${slugifyFilename(dataset.profile.name).replace(/_/g, '-')}-PTLRS-${periodSlug}`;

        const ExcelJS = window.ExcelJS;
        if (ExcelJS && typeof ExcelJS.Workbook === 'function') {
            try {
                const wb = dataset.type === 'project'
                    ? buildProjectExcelWorkbook(ExcelJS, dataset)
                    : buildAnnualExcelWorkbook(ExcelJS, dataset);
                const buffer = await wb.xlsx.writeBuffer();
                const blob = new Blob([buffer], {
                    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                });
                const filename = `${baseName}.xlsx`;
                triggerDownloadBlob(blob, filename);
                recordExportAudit(dataset, 'Excel (.xlsx)');
                if (typeof window.showAdminToast === 'function') {
                    window.showAdminToast(`Workbook ${filename} berhasil diunduh.`);
                }
                return { format: 'xlsx', filename, buffer };
            } catch (err) {
                console.error('[LrsReportGenerator] Gagal menyusun ExcelJS, beralih ke fallback XLSX/CSV:', err);
            }
        }

        const csvContent = buildFallbackSemicolonCsv(dataset);
        const fallbackFilename = `${baseName}.csv`;
        const csvBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        triggerDownloadBlob(csvBlob, fallbackFilename);
        recordExportAudit(dataset, 'CSV Fallback');
        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast(`File ${fallbackFilename} (Excel delimiter ;) berhasil diunduh.`);
        }
        return { format: 'csv', filename: fallbackFilename, csvContent };
    }

    function getAvailableYears() {
        const yearSet = new Set([String(new Date().getFullYear()), '2026', '2025']);
        readArray(SURVEY_KEY).forEach(s => {
            const ym = parseYearMonth(s && (s.submitted_at || s.created_at || s.date));
            if (ym.year) yearSet.add(ym.year);
        });
        readArray(COMPLAINT_KEY).forEach(c => {
            const ym = parseYearMonth(c && (c.created_at || c.submitted_at || c.date));
            if (ym.year) yearSet.add(ym.year);
        });
        return Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
    }

    function getAvailableProjects() {
        const masterProjects = readArray(PROJECT_KEY);
        const seen = new Set();
        const list = [];

        masterProjects.forEach(p => {
            const name = String(p && p.name ? p.name : '').trim();
            if (!name || seen.has(name.toLowerCase())) return;
            seen.add(name.toLowerCase());
            list.push({
                key: name,
                code: p.code || '-',
                label: p.code ? `${name} (${p.code})` : name
            });
        });

        readArray(SURVEY_KEY).concat(readArray(COMPLAINT_KEY)).forEach(rec => {
            if (!rec || isGeneralRecord(rec)) return;
            const name = String(rec.project_name || '').trim();
            if (!name || seen.has(name.toLowerCase())) return;
            seen.add(name.toLowerCase());
            list.push({ key: name, code: rec.project_code || '-', label: name });
        });

        list.push({ key: 'GENERAL', code: 'GENERAL', label: 'Survei Umum (Non-Kontrak)' });
        return list;
    }

    function buildRangeMonthOptionsHtml() {
        return MONTH_NAMES.map((name, idx) => `<option value="${idx + 1}">${name}</option>`).join('');
    }

    function getScopeElementMap(scope) {
        if (scope === 'project') {
            return {
                yearId: 'report-project-year',
                fromId: 'report-project-month',
                toId: 'report-project-month-to',
                dateFromId: null,
                dateToId: null
            };
        }
        if (scope === 'raw_survey') {
            return {
                yearId: 'report-raw-survey-year',
                fromId: 'report-raw-survey-month',
                toId: 'report-raw-survey-month-to',
                dateFromId: 'report-raw-survey-date-from',
                dateToId: 'report-raw-survey-date-to'
            };
        }
        if (scope === 'raw_complaint') {
            return {
                yearId: 'report-raw-complaint-year',
                fromId: 'report-raw-complaint-month',
                toId: 'report-raw-complaint-month-to',
                dateFromId: 'report-raw-complaint-date-from',
                dateToId: 'report-raw-complaint-date-to'
            };
        }
        return {
            yearId: 'report-annual-year',
            fromId: 'report-annual-month',
            toId: 'report-annual-month-to',
            dateFromId: null,
            dateToId: null
        };
    }

    function syncModalRangeControls(scope, changedField) {
        const ids = getScopeElementMap(scope);
        const yearEl = document.getElementById(ids.yearId);
        const fromEl = document.getElementById(ids.fromId);
        const toEl = document.getElementById(ids.toId);
        const dateFromEl = ids.dateFromId ? document.getElementById(ids.dateFromId) : null;
        const dateToEl = ids.dateToId ? document.getElementById(ids.dateToId) : null;

        const year = yearEl ? String(yearEl.value || 'all') : 'all';
        let mFrom = Math.min(12, Math.max(1, parseInt(fromEl?.value || '1', 10) || 1));
        let mTo = Math.min(12, Math.max(1, parseInt(toEl?.value || '12', 10) || 12));

        if (year === 'all') {
            if (fromEl) fromEl.disabled = true;
            if (toEl) toEl.disabled = true;
        } else {
            if (fromEl) fromEl.disabled = false;
            if (toEl) toEl.disabled = false;
            if (mFrom > mTo) {
                if (changedField === 'to') {
                    mFrom = mTo;
                    if (fromEl) fromEl.value = String(mFrom);
                } else {
                    mTo = mFrom;
                    if (toEl) toEl.value = String(mTo);
                }
            }
        }

        let dateFrom = dateFromEl ? String(dateFromEl.value || '').trim() : '';
        let dateTo = dateToEl ? String(dateToEl.value || '').trim() : '';
        if (dateFrom && dateTo && dateFrom > dateTo) {
            if (changedField === 'dateTo') {
                dateFrom = dateTo;
                if (dateFromEl) dateFromEl.value = dateFrom;
            } else {
                dateTo = dateFrom;
                if (dateToEl) dateToEl.value = dateTo;
            }
        }

        if (scope === 'project') {
            modalState.projectYear = year;
            modalState.projectMonthFrom = mFrom;
            modalState.projectMonthTo = mTo;
        } else if (scope === 'raw_survey') {
            modalState.rawSurveyYear = year;
            modalState.rawSurveyMonthFrom = mFrom;
            modalState.rawSurveyMonthTo = mTo;
            modalState.rawSurveyDateFrom = dateFrom;
            modalState.rawSurveyDateTo = dateTo;
        } else if (scope === 'raw_complaint') {
            modalState.rawComplaintYear = year;
            modalState.rawComplaintMonthFrom = mFrom;
            modalState.rawComplaintMonthTo = mTo;
            modalState.rawComplaintDateFrom = dateFrom;
            modalState.rawComplaintDateTo = dateTo;
        } else {
            modalState.year = year;
            modalState.monthFrom = mFrom;
            modalState.monthTo = mTo;
        }
    }

    function syncOptions() {
        const years = getAvailableYears();
        const projects = getAvailableProjects();
        const yearOptsHtml = '<option value="all">Semua Tahun</option>'
            + years.map(y => `<option value="${escapeHtml(y)}">Tahun ${escapeHtml(y)}</option>`).join('');
        const monthOptsHtml = buildRangeMonthOptionsHtml();

        const annualYearEl = document.getElementById('report-annual-year');
        const annualMonthEl = document.getElementById('report-annual-month');
        const annualMonthToEl = document.getElementById('report-annual-month-to');
        const projEl = document.getElementById('report-project-select');
        const projYearEl = document.getElementById('report-project-year');
        const projMonthEl = document.getElementById('report-project-month');
        const projMonthToEl = document.getElementById('report-project-month-to');

        const rawSurveyScopeEl = document.getElementById('report-raw-survey-scope');
        const rawSurveyYearEl = document.getElementById('report-raw-survey-year');
        const rawSurveyMonthEl = document.getElementById('report-raw-survey-month');
        const rawSurveyMonthToEl = document.getElementById('report-raw-survey-month-to');

        const rawCompYearEl = document.getElementById('report-raw-complaint-year');
        const rawCompMonthEl = document.getElementById('report-raw-complaint-month');
        const rawCompMonthToEl = document.getElementById('report-raw-complaint-month-to');

        if (annualYearEl) {
            const prev = annualYearEl.value || modalState.year;
            annualYearEl.innerHTML = yearOptsHtml;
            annualYearEl.value = (prev === 'all' || years.includes(prev)) ? prev : years[0];
            modalState.year = annualYearEl.value;
        }

        if (annualMonthEl) {
            const prevFrom = annualMonthEl.value || String(modalState.monthFrom || 1);
            annualMonthEl.innerHTML = monthOptsHtml;
            annualMonthEl.value = String(Math.min(12, Math.max(1, parseInt(prevFrom, 10) || 1)));
        }

        if (annualMonthToEl) {
            const prevTo = annualMonthToEl.value || String(modalState.monthTo || 12);
            annualMonthToEl.innerHTML = monthOptsHtml;
            annualMonthToEl.value = String(Math.min(12, Math.max(1, parseInt(prevTo, 10) || 12)));
        }

        if (projEl) {
            const prevP = projEl.value || modalState.projectKey;
            projEl.innerHTML = projects.map(pr => `<option value="${escapeHtml(pr.key)}">${escapeHtml(pr.label)}</option>`).join('');
            const match = projects.find(pr => pr.key === prevP);
            projEl.value = match ? match.key : (projects[0] ? projects[0].key : 'GENERAL');
            modalState.projectKey = projEl.value;
        }

        if (projYearEl) {
            const prevPy = projYearEl.value || modalState.projectYear;
            projYearEl.innerHTML = yearOptsHtml;
            projYearEl.value = (prevPy === 'all' || years.includes(prevPy)) ? prevPy : years[0];
            modalState.projectYear = projYearEl.value;
        }

        if (projMonthEl) {
            const prevPFrom = projMonthEl.value || String(modalState.projectMonthFrom || 1);
            projMonthEl.innerHTML = monthOptsHtml;
            projMonthEl.value = String(Math.min(12, Math.max(1, parseInt(prevPFrom, 10) || 1)));
        }

        if (projMonthToEl) {
            const prevPTo = projMonthToEl.value || String(modalState.projectMonthTo || 12);
            projMonthToEl.innerHTML = monthOptsHtml;
            projMonthToEl.value = String(Math.min(12, Math.max(1, parseInt(prevPTo, 10) || 12)));
        }

        if (rawSurveyScopeEl) {
            const prevRs = rawSurveyScopeEl.value || modalState.rawSurveyScope || 'all';
            rawSurveyScopeEl.innerHTML = '<option value="all">Tahunan / Keseluruhan (Semua Proyek)</option>'
                + projects.map(pr => `<option value="${escapeHtml(pr.key)}">${escapeHtml(pr.label)}</option>`).join('');
            rawSurveyScopeEl.value = (prevRs === 'all' || projects.some(pr => pr.key === prevRs)) ? prevRs : 'all';
            modalState.rawSurveyScope = rawSurveyScopeEl.value;
        }

        if (rawSurveyYearEl) {
            const prevRsy = rawSurveyYearEl.value || modalState.rawSurveyYear;
            rawSurveyYearEl.innerHTML = yearOptsHtml;
            rawSurveyYearEl.value = (prevRsy === 'all' || years.includes(prevRsy)) ? prevRsy : years[0];
            modalState.rawSurveyYear = rawSurveyYearEl.value;
        }

        if (rawSurveyMonthEl) {
            const prevRsf = rawSurveyMonthEl.value || String(modalState.rawSurveyMonthFrom || 1);
            rawSurveyMonthEl.innerHTML = monthOptsHtml;
            rawSurveyMonthEl.value = String(Math.min(12, Math.max(1, parseInt(prevRsf, 10) || 1)));
        }

        if (rawSurveyMonthToEl) {
            const prevRst = rawSurveyMonthToEl.value || String(modalState.rawSurveyMonthTo || 12);
            rawSurveyMonthToEl.innerHTML = monthOptsHtml;
            rawSurveyMonthToEl.value = String(Math.min(12, Math.max(1, parseInt(prevRst, 10) || 12)));
        }

        if (rawCompYearEl) {
            const prevRcy = rawCompYearEl.value || modalState.rawComplaintYear || 'all';
            rawCompYearEl.innerHTML = yearOptsHtml;
            rawCompYearEl.value = (prevRcy === 'all' || years.includes(prevRcy)) ? prevRcy : 'all';
            modalState.rawComplaintYear = rawCompYearEl.value;
        }

        if (rawCompMonthEl) {
            const prevRcf = rawCompMonthEl.value || String(modalState.rawComplaintMonthFrom || 1);
            rawCompMonthEl.innerHTML = monthOptsHtml;
            rawCompMonthEl.value = String(Math.min(12, Math.max(1, parseInt(prevRcf, 10) || 1)));
        }

        if (rawCompMonthToEl) {
            const prevRct = rawCompMonthToEl.value || String(modalState.rawComplaintMonthTo || 12);
            rawCompMonthToEl.innerHTML = monthOptsHtml;
            rawCompMonthToEl.value = String(Math.min(12, Math.max(1, parseInt(prevRct, 10) || 12)));
        }

        syncModalRangeControls('annual');
        syncModalRangeControls('project');
        syncModalRangeControls('raw_survey');
        syncModalRangeControls('raw_complaint');
    }

    function updatePreview() {
        const type = modalState.reportType;
        const dataset = resolveReportDataset(type);

        modalState.lastPreviewHasData = dataset.hasAnyData;

        const elHeading = document.getElementById('report-preview-heading');
        const elLbl1 = document.getElementById('report-preview-label-1');
        const elLbl2 = document.getElementById('report-preview-label-2');
        const elLbl3 = document.getElementById('report-preview-label-3');
        const elLbl4 = document.getElementById('report-preview-label-4');
        const elCsi = document.getElementById('report-preview-csi');
        const elResp = document.getElementById('report-preview-respondents');
        const elLow = document.getElementById('report-preview-low-score');
        const elComplaints = document.getElementById('report-preview-complaints');
        const elStatusBadge = document.getElementById('report-preview-status-badge');
        const elEmptyWarn = document.getElementById('report-empty-warning');
        const btnPdf = document.getElementById('btn-download-report-pdf');
        const btnExcel = document.getElementById('btn-download-report-excel');

        if (type === 'raw_survey') {
            if (elHeading) elHeading.textContent = '3. Pratinjau Data Mentah Survei (Hanya Survei)';
            if (elLbl1) elLbl1.textContent = 'Skor Kepuasan';
            if (elLbl2) elLbl2.textContent = 'Responden Survei';
            if (elLbl3) elLbl3.textContent = 'Skor < 4';
            if (elLbl4) elLbl4.textContent = 'Baris Jawaban A1–C5';
            if (elCsi) elCsi.textContent = dataset.kpi.csiDisplay;
            if (elResp) elResp.textContent = String(dataset.kpi.totalRespondents);
            if (elLow) elLow.textContent = String(dataset.kpi.lowScoreCount);
            if (elComplaints) elComplaints.textContent = String(dataset.kpi.totalAnswers);
        } else if (type === 'raw_complaint') {
            if (elHeading) elHeading.textContent = '3. Pratinjau Data Mentah Keluhan (Hanya Keluhan)';
            if (elLbl1) elLbl1.textContent = 'Kepatuhan SLA';
            if (elLbl2) elLbl2.textContent = 'Total Keluhan';
            if (elLbl3) elLbl3.textContent = 'Belum Selesai';
            if (elLbl4) elLbl4.textContent = 'Selesai (Resolved)';
            if (elCsi) elCsi.textContent = dataset.kpi.csiDisplay;
            if (elResp) elResp.textContent = String(dataset.kpi.totalCount);
            if (elLow) elLow.textContent = String(dataset.kpi.activeCount);
            if (elComplaints) elComplaints.textContent = String(dataset.kpi.resolvedCount);
        } else {
            if (elHeading) elHeading.textContent = '3. Pratinjau Ringkas Data Akumulasi';
            if (elLbl1) elLbl1.textContent = 'CSI Akumulasi';
            if (elLbl2) elLbl2.textContent = 'Responden';
            if (elLbl3) elLbl3.textContent = 'Skor < 4';
            if (elLbl4) elLbl4.textContent = 'Tiket Keluhan';
            if (elCsi) elCsi.textContent = dataset.kpi.csiDisplay;
            if (elResp) elResp.textContent = String(type === 'project' ? dataset.kpi.totalRespondents : dataset.kpi.cumulativeRespondents);
            if (elLow) elLow.textContent = String(dataset.kpi.lowScoreCount);
            if (elComplaints) elComplaints.textContent = String(dataset.kpi.totalComplaints);
        }

        if (elStatusBadge) {
            if (!dataset.hasAnyData) {
                elStatusBadge.textContent = 'Data Kosong';
                elStatusBadge.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-100 text-slate-500 border border-slate-200';
            } else if (!dataset.kpi.hasSurveyData) {
                elStatusBadge.textContent = 'Hanya Data Keluhan';
                elStatusBadge.className = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-800 border border-amber-200';
            } else {
                const tier = dataset.kpi.interpretation.tier;
                const badgeTone = (tier === 'excellent' || tier === 'good')
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : (tier === 'fair' ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-rose-50 text-rose-700 border-rose-200');
                elStatusBadge.textContent = dataset.kpi.interpretation.label;
                elStatusBadge.className = `inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${badgeTone}`;
            }
        }

        if (elEmptyWarn) elEmptyWarn.classList.toggle('hidden', dataset.hasAnyData);

        [btnPdf, btnExcel].forEach(btn => {
            if (!btn) return;
            btn.disabled = !dataset.hasAnyData;
            btn.classList.toggle('opacity-50', !dataset.hasAnyData);
            btn.classList.toggle('cursor-not-allowed', !dataset.hasAnyData);
            btn.classList.toggle('cursor-pointer', dataset.hasAnyData);
        });
    }

    function setReportType(type) {
        const validTypes = ['annual', 'project', 'raw_survey', 'raw_complaint'];
        modalState.reportType = validTypes.includes(type) ? type : 'annual';

        const cardMap = {
            annual: document.getElementById('report-type-card-annual'),
            project: document.getElementById('report-type-card-project'),
            raw_survey: document.getElementById('report-type-card-raw-survey'),
            raw_complaint: document.getElementById('report-type-card-raw-complaint')
        };
        const panelMap = {
            annual: document.getElementById('report-params-annual'),
            project: document.getElementById('report-params-project'),
            raw_survey: document.getElementById('report-params-raw-survey'),
            raw_complaint: document.getElementById('report-params-raw-complaint')
        };

        const activeCardCls = ['border-[#003B73]', 'bg-blue-50/60', 'ring-2', 'ring-blue-100'];
        const inactiveCardCls = ['border-slate-200', 'bg-white', 'hover:border-slate-300'];

        Object.keys(cardMap).forEach(key => {
            const card = cardMap[key];
            const isSelected = key === modalState.reportType;
            if (card) {
                card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
                if (isSelected) {
                    card.classList.remove(...inactiveCardCls);
                    card.classList.add(...activeCardCls);
                } else {
                    card.classList.remove(...activeCardCls);
                    card.classList.add(...inactiveCardCls);
                }
            }
            if (panelMap[key]) {
                panelMap[key].classList.toggle('hidden', !isSelected);
            }
        });

        updatePreview();
    }

    function onParamChange(scope, changedField) {
        const projEl = document.getElementById('report-project-select');
        if (projEl && projEl.value) modalState.projectKey = projEl.value;

        const rsScopeEl = document.getElementById('report-raw-survey-scope');
        const rsCatEl = document.getElementById('report-raw-survey-category');
        if (rsScopeEl && rsScopeEl.value) modalState.rawSurveyScope = rsScopeEl.value;
        if (rsCatEl && rsCatEl.value) modalState.rawSurveyCategory = rsCatEl.value;

        const rcStatusEl = document.getElementById('report-raw-complaint-status');
        const rcCatEl = document.getElementById('report-raw-complaint-category');
        const rcSearchEl = document.getElementById('report-raw-complaint-search');
        if (rcStatusEl && rcStatusEl.value) modalState.rawComplaintStatus = rcStatusEl.value;
        if (rcCatEl && rcCatEl.value) modalState.rawComplaintCategory = rcCatEl.value;
        if (rcSearchEl) modalState.rawComplaintSearch = rcSearchEl.value || '';

        const targetScope = scope || modalState.reportType || 'annual';
        syncModalRangeControls(targetScope, changedField);
        updatePreview();
    }

    function resetDateFilter(scope) {
        const targetScope = scope || modalState.reportType;
        const ids = getScopeElementMap(targetScope);
        const fromEl = ids.dateFromId ? document.getElementById(ids.dateFromId) : null;
        const toEl = ids.dateToId ? document.getElementById(ids.dateToId) : null;
        if (fromEl) fromEl.value = '';
        if (toEl) toEl.value = '';
        syncModalRangeControls(targetScope);
        updatePreview();
    }

    function applyInitialPeriodToModal(source) {
        const srcPrefix = source === 'overview'
            ? 'filter-overview'
            : (document.getElementById('tab-btn-surveys-csi')?.getAttribute('aria-selected') === 'true' ? 'csi-filter' : 'filter-surveys');
        const yVal = document.getElementById(`${srcPrefix}-year`)?.value;
        const mFromVal = document.getElementById(`${srcPrefix}-month-from`)?.value;
        const mToVal = document.getElementById(`${srcPrefix}-month-to`)?.value;

        if (yVal) {
            ['annual', 'project', 'raw_survey'].forEach(scope => {
                const ids = getScopeElementMap(scope);
                const yEl = document.getElementById(ids.yearId);
                const fromEl = document.getElementById(ids.fromId);
                const toEl = document.getElementById(ids.toId);
                if (yEl && Array.from(yEl.options).some(o => o.value === yVal)) {
                    yEl.value = yVal;
                }
                if (fromEl && mFromVal) fromEl.value = mFromVal;
                if (toEl && mToVal) toEl.value = mToVal;
                syncModalRangeControls(scope);
            });
        }

        // Sinkronkan filter aktif keluhan yang sedang dipakai user
        const activeComplaintFilters = (typeof window.getActiveComplaintFilters === 'function')
            ? window.getActiveComplaintFilters()
            : {
                status: 'all',
                category: document.getElementById('filter-kanban-category')?.value || 'all',
                search: document.getElementById('filter-kanban-search')?.value || ''
            };

        const rcStatusEl = document.getElementById('report-raw-complaint-status');
        const rcCatEl = document.getElementById('report-raw-complaint-category');
        const rcSearchEl = document.getElementById('report-raw-complaint-search');
        if (rcStatusEl && Array.from(rcStatusEl.options).some(o => o.value === activeComplaintFilters.status)) {
            rcStatusEl.value = activeComplaintFilters.status;
            modalState.rawComplaintStatus = activeComplaintFilters.status;
        }
        if (rcCatEl && Array.from(rcCatEl.options).some(o => o.value === activeComplaintFilters.category)) {
            rcCatEl.value = activeComplaintFilters.category;
            modalState.rawComplaintCategory = activeComplaintFilters.category;
        }
        if (rcSearchEl) {
            rcSearchEl.value = activeComplaintFilters.search || '';
            modalState.rawComplaintSearch = activeComplaintFilters.search || '';
        }
    }

    function openModal(initialOpts) {
        const modal = document.getElementById('downloadReportModal');
        if (!modal) return;

        syncOptions();

        const opts = (initialOpts && typeof initialOpts === 'object') ? initialOpts : {};
        let targetType = opts.type || null;

        if (opts.source) {
            applyInitialPeriodToModal(opts.source);
        } else {
            applyInitialPeriodToModal('overview');
        }

        if (!targetType && opts.source === 'complaints') {
            targetType = 'raw_complaint';
        }

        if (opts.source === 'overview') {
            const ovProj = document.getElementById('filter-overview-project')?.value;
            if (ovProj && ovProj !== 'all') {
                if (!targetType) targetType = 'project';
                modalState.projectKey = ovProj;
                modalState.rawSurveyScope = ovProj;
            } else {
                modalState.rawSurveyScope = 'all';
            }
        }

        if (opts.source === 'surveys') {
            const isCsiTab = document.getElementById('tab-btn-surveys-csi')?.getAttribute('aria-selected') === 'true';
            const csiProj = document.getElementById('csi-filter-project')?.value;
            const recapProj = document.getElementById('filter-surveys-project')?.value;
            const recapCat = document.getElementById('filter-surveys-category')?.value;
            const csiCat = document.getElementById('csi-filter-category')?.value;
            const activeProj = isCsiTab ? (csiProj || 'all') : (recapProj || 'all');
            const activeCat = isCsiTab ? (csiCat || 'all') : (recapCat || 'all');

            if (activeProj !== 'all') {
                if (!targetType) targetType = 'project';
                modalState.projectKey = activeProj;
            }
            modalState.rawSurveyScope = activeProj;
            modalState.rawSurveyCategory = activeCat;
        }

        const projSelect = document.getElementById('report-project-select');
        if (projSelect && modalState.projectKey && Array.from(projSelect.options).some(o => o.value === modalState.projectKey)) {
            projSelect.value = modalState.projectKey;
        }
        const rawSurveyScopeEl = document.getElementById('report-raw-survey-scope');
        if (rawSurveyScopeEl && modalState.rawSurveyScope && Array.from(rawSurveyScopeEl.options).some(o => o.value === modalState.rawSurveyScope)) {
            rawSurveyScopeEl.value = modalState.rawSurveyScope;
        }
        const rawSurveyCatEl = document.getElementById('report-raw-survey-category');
        if (rawSurveyCatEl && modalState.rawSurveyCategory && Array.from(rawSurveyCatEl.options).some(o => o.value === modalState.rawSurveyCategory)) {
            rawSurveyCatEl.value = modalState.rawSurveyCategory;
        }

        setReportType(targetType || modalState.reportType || 'annual');

        modalState.isOpen = true;
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    function closeModal() {
        const modal = document.getElementById('downloadReportModal');
        if (!modal) return;
        modalState.isOpen = false;
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }

    function triggerExport(format) {
        if (!modalState.lastPreviewHasData) {
            if (typeof window.showAdminToast === 'function') {
                window.showAdminToast('Tidak ada data pada periode/filter terpilih untuk diunduh.');
            }
            return false;
        }
        const type = modalState.reportType;
        const fmt = (format === 'excel' || format === 'csv') ? 'xlsx' : 'pdf';

        if (type === 'raw_survey') {
            const dataset = buildRawSurveyReportData();
            if (window.LrsReportExporter && typeof window.LrsReportExporter.exportRawSurveys === 'function') {
                const ok = window.LrsReportExporter.exportRawSurveys(dataset, fmt);
                if (ok) closeModal();
                return Boolean(ok);
            }
            return false;
        }

        if (type === 'raw_complaint') {
            const dataset = buildRawComplaintReportData();
            if (window.LrsReportExporter && typeof window.LrsReportExporter.exportRawComplaints === 'function') {
                const ok = window.LrsReportExporter.exportRawComplaints(dataset, fmt);
                if (ok) closeModal();
                return Boolean(ok);
            }
            return false;
        }

        const params = type === 'project'
            ? {
                projectKey: modalState.projectKey,
                year: modalState.projectYear,
                monthFrom: modalState.projectMonthFrom,
                monthTo: modalState.projectMonthTo
            }
            : {
                year: modalState.year,
                monthFrom: modalState.monthFrom,
                monthTo: modalState.monthTo
            };

        if (fmt === 'xlsx') {
            Promise.resolve(exportExcelReport(type, params)).then(res => {
                if (res) closeModal();
            });
            return true;
        }

        const ok = exportPdfReport(type, params);
        if (ok) closeModal();
        return ok;
    }

    function bindModalEvents() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalState.isOpen) {
                closeModal();
            }
        });

        window.addEventListener('storage', (e) => {
            if ([SURVEY_KEY, COMPLAINT_KEY, PROJECT_KEY].includes(e.key)) {
                syncOptions();
                if (modalState.isOpen) updatePreview();
            }
        });
    }

    window.LrsReportGenerator = {
        MIN_RESPONDENTS_PER_CATEGORY,
        CSI_INTERPRETATION_SCALE,
        interpretCsiScore,
        buildAnnualReportData,
        buildProjectReportData,
        buildRawSurveyReportData,
        buildRawComplaintReportData,
        exportPdfReport,
        exportExcelReport,
        exportCsvReport: exportExcelReport,
        getAvailableYears,
        getAvailableProjects,
        syncOptions,
        openModal,
        closeModal,
        setReportType,
        onParamChange,
        resetDateFilter,
        updatePreview,
        triggerExport
    };

    document.addEventListener('DOMContentLoaded', () => {
        bindModalEvents();
        syncOptions();
    });
})();
