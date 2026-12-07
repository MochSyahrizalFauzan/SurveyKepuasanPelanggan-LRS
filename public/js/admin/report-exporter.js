/**
 * PT Len Railway Systems — Modul Terpusat Filter Rentang Periode & Ekspor Summary (Excel .xlsx & PDF .pdf)
 * Menggunakan SheetJS (xlsx) dan jsPDF + jspdf-autotable penuh di sisi client (localStorage).
 */
(function () {
    'use strict';

    const MONTH_NAMES_ID = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const MONTH_SHORT_ID = [
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];
    const CATEGORY_TITLES = {
        A: 'Layanan & Dukungan',
        B: 'Pelaksanaan Proyek',
        C: 'Masa Pemeliharaan'
    };
    const FORM_CODE = 'FRM-QOP-06-02';
    const DEFAULT_TARGET_SCORE = 80.0;

    const DEFAULT_INDICATORS = [
        { code: 'A1', category: 'A', title: 'Kecepatan Respon Tim Teknis' },
        { code: 'A2', category: 'A', title: 'Keramahan & Komunikasi Personel' },
        { code: 'A3', category: 'A', title: 'Kejelasan Solusi Teknis' },
        { code: 'A4', category: 'A', title: 'Ketersediaan Personel Saat Dibutuhkan' },
        { code: 'A5', category: 'A', title: 'Kemudahan Menghubungi Personel' },
        { code: 'B1', category: 'B', title: 'Ketepatan Waktu Pelaksanaan' },
        { code: 'B2', category: 'B', title: 'Kesesuaian Spesifikasi Teknis' },
        { code: 'B3', category: 'B', title: 'Kerapian Standar Pemasangan' },
        { code: 'B4', category: 'B', title: 'Kepatuhan Standar K3L Lokasi' },
        { code: 'B5', category: 'B', title: 'Kelengkapan Dokumen & Administrasi' },
        { code: 'B6', category: 'B', title: 'Kemampuan Koordinasi Lapangan' },
        { code: 'B7', category: 'B', title: 'Kecepatan Penanganan Kendala Proyek' },
        { code: 'B8', category: 'B', title: 'Budaya K3L PT Len Railway Systems' },
        { code: 'B9', category: 'B', title: 'Kelengkapan dan Kepatuhan Penggunaan APD' },
        { code: 'B10', category: 'B', title: 'Sosialisasi Aturan K3L di Lokasi Kerja' },
        { code: 'B11', category: 'B', title: 'Kompetensi K3L Personel PT Len Railway Systems' },
        { code: 'C1', category: 'C', title: 'Kecepatan Respon Keluhan Garansi' },
        { code: 'C2', category: 'C', title: 'Ketersediaan Suku Cadang' },
        { code: 'C3', category: 'C', title: 'Kehandalan Sistem Pasca Serah Terima' },
        { code: 'C4', category: 'C', title: 'Kualitas Pelatihan & Transfer Pengetahuan' },
        { code: 'C5', category: 'C', title: 'Efektivitas Pemeliharaan Berkala' }
    ];

    function safeNum(val, fallback) {
        const n = Number(val);
        return (Number.isNaN(n) || !Number.isFinite(n)) ? (fallback ?? 0) : n;
    }

    function readStorageArray(key) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
            return [];
        }
    }

    function readStorageObject(key) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || '{}');
            return (parsed && typeof parsed === 'object') ? parsed : {};
        } catch (_) {
            return {};
        }
    }

    function isGeneralItem(item) {
        if (!item || typeof item !== 'object') return false;
        return item.survey_source === 'general'
            || String(item.project_code || '').trim().toUpperCase() === 'GENERAL'
            || String(item.project_name || '').toLowerCase().includes('survei umum');
    }

    function notifyToast(message) {
        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast(message);
        }
    }

    function recordAudit(action, targetRef, reason) {
        if (window.LrsAuditLog && typeof window.LrsAuditLog.record === 'function') {
            window.LrsAuditLog.record({
                module: 'Ekspor',
                action,
                target_ref: targetRef,
                reason
            });
        }
    }

    function parseRecordDate(dateStr) {
        if (!dateStr) return null;
        const raw = String(dateStr).trim();
        if (!raw) return null;
        const dateOnlyMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        if (dateOnlyMatch) {
            return new Date(
                Number(dateOnlyMatch[1]),
                Number(dateOnlyMatch[2]) - 1,
                Number(dateOnlyMatch[3]),
                12, 0, 0, 0
            );
        }
        const d = new Date(raw);
        return Number.isNaN(d.getTime()) ? null : d;
    }

    /**
     * Helper terpusat: cek apakah tanggal berada dalam rentang Tahun, Dari Bulan, dan Hingga Bulan.
     * Saat year spesifik dipilih, rentang dimulai tanggal 1 pukul 00:00:00 pada Dari Bulan
     * hingga hari terakhir pukul 23:59:59 pada Hingga Bulan.
     */
    function isWithinSelectedPeriod(dateStr, year, monthFrom, monthTo) {
        const cleanYear = String(year || 'all').trim();
        if (!cleanYear || cleanYear === 'all') return true;
        const parsed = parseRecordDate(dateStr);
        if (!parsed) return false;

        const targetYear = parseInt(cleanYear, 10);
        if (Number.isNaN(targetYear)) return true;

        const mFrom = Math.min(12, Math.max(1, parseInt(monthFrom, 10) || 1));
        const mTo = Math.min(12, Math.max(mFrom, parseInt(monthTo, 10) || 12));

        const start = new Date(targetYear, mFrom - 1, 1, 0, 0, 0, 0);
        const end = new Date(targetYear, mTo, 0, 23, 59, 59, 999);
        const ts = parsed.getTime();
        return ts >= start.getTime() && ts <= end.getTime();
    }

    window.isWithinSelectedPeriod = isWithinSelectedPeriod;

    /**
     * Cek apakah tanggal berada dalam rentang tanggal spesifik (YYYY-MM-DD opsional).
     */
    function isWithinDateRange(dateStr, dateFrom, dateTo) {
        const cleanFrom = String(dateFrom || '').trim();
        const cleanTo = String(dateTo || '').trim();
        if (!cleanFrom && !cleanTo) return true;

        const parsed = parseRecordDate(dateStr);
        if (!parsed) return false;
        const ts = parsed.getTime();

        if (cleanFrom) {
            const fromParts = cleanFrom.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            const start = fromParts
                ? new Date(Number(fromParts[1]), Number(fromParts[2]) - 1, Number(fromParts[3]), 0, 0, 0, 0)
                : new Date(cleanFrom);
            if (!Number.isNaN(start.getTime()) && ts < start.getTime()) return false;
        }
        if (cleanTo) {
            const toParts = cleanTo.match(/^(\d{4})-(\d{2})-(\d{2})$/);
            const end = toParts
                ? new Date(Number(toParts[1]), Number(toParts[2]) - 1, Number(toParts[3]), 23, 59, 59, 999)
                : new Date(cleanTo);
            if (!Number.isNaN(end.getTime()) && ts > end.getTime()) return false;
        }
        return true;
    }

    window.isWithinDateRange = isWithinDateRange;

    const LrsPeriodFilter = {
        MONTH_NAMES_ID,
        MONTH_SHORT_ID,
        isWithinSelectedPeriod,

        getAvailableYears: function (surveys, complaints) {
            const yearsSet = new Set([new Date().getFullYear(), 2026, 2025]);
            const collect = (iso) => {
                const d = parseRecordDate(iso);
                if (d) yearsSet.add(d.getFullYear());
            };
            (Array.isArray(surveys) ? surveys : []).forEach(s => collect(s && (s.submitted_at || s.created_at || s.date)));
            (Array.isArray(complaints) ? complaints : []).forEach(c => collect(c && (c.created_at || c.submitted_at || c.date)));
            return Array.from(yearsSet).sort((a, b) => b - a);
        },

        populateYearSelect: function (selectEl, years, defaultYear) {
            if (!selectEl) return;
            const prevValue = selectEl.value;
            let html = '<option value="all">Semua Tahun</option>';
            years.forEach(yr => {
                html += `<option value="${yr}">${yr}</option>`;
            });
            selectEl.innerHTML = html;

            const validValues = new Set(['all', ...years.map(String)]);
            if (prevValue && validValues.has(prevValue)) {
                selectEl.value = prevValue;
            } else if (defaultYear !== undefined && validValues.has(String(defaultYear))) {
                selectEl.value = String(defaultYear);
            } else {
                selectEl.value = 'all';
            }
        },

        syncPeriodRangeControls: function (yearId, fromId, toId, changedField) {
            const yearEl = document.getElementById(yearId);
            const fromEl = document.getElementById(fromId);
            const toEl = document.getElementById(toId);

            const year = yearEl ? String(yearEl.value || 'all') : 'all';
            let monthFrom = Math.min(12, Math.max(1, parseInt(fromEl?.value || '1', 10) || 1));
            let monthTo = Math.min(12, Math.max(1, parseInt(toEl?.value || '12', 10) || 12));

            if (year === 'all') {
                if (fromEl) fromEl.disabled = true;
                if (toEl) toEl.disabled = true;
            } else {
                if (fromEl) fromEl.disabled = false;
                if (toEl) toEl.disabled = false;
                if (monthFrom > monthTo) {
                    if (changedField === 'to') {
                        monthFrom = monthTo;
                        if (fromEl) fromEl.value = String(monthFrom);
                    } else {
                        monthTo = monthFrom;
                        if (toEl) toEl.value = String(monthTo);
                    }
                }
            }

            return { year, monthFrom, monthTo };
        },

        matchesPeriodRange: function (isoDate, periodState) {
            if (!periodState || !periodState.year || periodState.year === 'all') return true;
            return isWithinSelectedPeriod(isoDate, periodState.year, periodState.monthFrom, periodState.monthTo);
        },

        formatPeriodLabel: function (periodState) {
            if (!periodState || !periodState.year || periodState.year === 'all') {
                return 'Semua Tahun (Seluruh Periode)';
            }
            const fromIdx = Math.min(11, Math.max(0, (parseInt(periodState.monthFrom, 10) || 1) - 1));
            const toIdx = Math.min(11, Math.max(0, (parseInt(periodState.monthTo, 10) || 12) - 1));
            if (fromIdx === 0 && toIdx === 11) {
                return `Januari – Desember ${periodState.year} (Penuh)`;
            }
            if (fromIdx === toIdx) {
                return `${MONTH_NAMES_ID[fromIdx]} ${periodState.year}`;
            }
            return `${MONTH_NAMES_ID[fromIdx]} – ${MONTH_NAMES_ID[toIdx]} ${periodState.year}`;
        },

        formatPeriodFilenameSlug: function (periodState) {
            if (!periodState || !periodState.year || periodState.year === 'all') {
                return 'Semua-Periode';
            }
            const fromIdx = Math.min(11, Math.max(0, (parseInt(periodState.monthFrom, 10) || 1) - 1));
            const toIdx = Math.min(11, Math.max(0, (parseInt(periodState.monthTo, 10) || 12) - 1));
            if (fromIdx === 0 && toIdx === 11) {
                return `${periodState.year}-Full`;
            }
            if (fromIdx === toIdx) {
                return `${periodState.year}-${MONTH_SHORT_ID[fromIdx]}`;
            }
            return `${periodState.year}-${MONTH_SHORT_ID[fromIdx]}-${MONTH_SHORT_ID[toIdx]}`;
        }
    };

    window.LrsPeriodFilter = LrsPeriodFilter;

    function formatWibNow() {
        try {
            return new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            }).format(new Date()) + ' WIB';
        } catch (_) {
            return new Date().toISOString().slice(0, 16).replace('T', ' ') + ' WIB';
        }
    }

    function formatShortDateId(isoDate) {
        const d = parseRecordDate(isoDate);
        if (!d) return '-';
        try {
            return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
        } catch (_) {
            return d.toISOString().slice(0, 10);
        }
    }

    function autoFitCols(ws, aoa) {
        if (!ws || !Array.isArray(aoa)) return;
        const widths = [];
        aoa.forEach(row => {
            if (!Array.isArray(row)) return;
            row.forEach((cell, colIdx) => {
                const text = cell === null || cell === undefined ? '' : String(cell);
                const maxLine = text.split(/\r?\n/).reduce((acc, line) => Math.max(acc, line.length), 0);
                widths[colIdx] = Math.min(58, Math.max(widths[colIdx] || 10, maxLine + 3));
            });
        });
        ws['!cols'] = widths.map(w => ({ wch: w }));
    }

    function writeXlsxFile(workbook, filename) {
        const XLSX = window.XLSX;
        if (!XLSX || typeof XLSX.writeFile !== 'function') {
            notifyToast('Library SheetJS (XLSX) belum siap. Silakan muat ulang halaman.');
            return false;
        }
        XLSX.writeFile(workbook, filename);
        return true;
    }

    function createPdf(orientation) {
        const JsPdfCtor = window.jsPDF || (window.jspdf && window.jspdf.jsPDF);
        if (!JsPdfCtor) {
            notifyToast('Library jsPDF belum siap. Silakan muat ulang halaman.');
            return null;
        }
        return new JsPdfCtor({
            orientation: orientation || 'portrait',
            unit: 'mm',
            format: 'a4'
        });
    }

    function drawAutoTable(doc, options) {
        if (typeof doc.autoTable === 'function') {
            return doc.autoTable(options);
        }
        if (typeof window.jsPdfAutoTable === 'function') {
            return window.jsPdfAutoTable(doc, options);
        }
        throw new Error('Plugin jspdf-autotable belum terpasang.');
    }

    function drawOfficialPdfHeader(doc, title, subtitleLines) {
        const pageW = doc.internal.pageSize.getWidth();
        doc.setFillColor(0, 59, 115);
        doc.rect(0, 0, pageW, 24, 'F');
        doc.setFillColor(211, 47, 47);
        doc.rect(0, 24, pageW, 1.4, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text('PT LEN RAILWAY SYSTEMS', 14, 10.5);

        doc.setFontSize(8.5);
        doc.setFont('helvetica', 'normal');
        doc.text(`Formulir Mutu: ${FORM_CODE}`, pageW - 14, 10.5, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.text(title, 14, 18.5);

        let curY = 31;
        doc.setTextColor(51, 65, 85);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        (subtitleLines || []).forEach(line => {
            doc.text(String(line), 14, curY);
            curY += 4.5;
        });
        return curY + 2;
    }

    function finalizePdfWithFooters(doc, printedAt, filename) {
        const totalPages = doc.getNumberOfPages();
        const pageW = doc.internal.pageSize.getWidth();
        const pageH = doc.internal.pageSize.getHeight();
        for (let p = 1; p <= totalPages; p++) {
            doc.setPage(p);
            doc.setDrawColor(226, 232, 240);
            doc.setLineWidth(0.25);
            doc.line(14, pageH - 12, pageW - 14, pageH - 12);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8);
            doc.setTextColor(100, 116, 139);
            doc.text(`PT Len Railway Systems • ${FORM_CODE} • Dicetak: ${printedAt}`, 14, pageH - 7);
            doc.text(`Halaman ${p} dari ${totalPages}`, pageW - 14, pageH - 7, { align: 'right' });
        }
        doc.save(filename);
    }

    function getIndicatorCatalog() {
        const map = {};
        DEFAULT_INDICATORS.forEach(item => {
            map[item.code] = { ...item };
        });
        if (window.LrsCsiEngine && typeof window.LrsCsiEngine.getCategories === 'function') {
            (window.LrsCsiEngine.getCategories() || []).forEach(cat => {
                const cCode = String(cat && cat.code ? cat.code : '').trim().toUpperCase();
                (Array.isArray(cat.indicators) ? cat.indicators : []).forEach(ind => {
                    const qCode = String(ind && ind.code ? ind.code : '').trim().toUpperCase();
                    if (qCode) {
                        map[qCode] = {
                            code: qCode,
                            category: cCode || qCode.charAt(0),
                            title: ind.text || (map[qCode] ? map[qCode].title : qCode)
                        };
                    }
                });
            });
        }
        return map;
    }

    function classifyQuality(csiPct, targetPct) {
        if (csiPct >= 86) return 'Sangat Memuaskan';
        if (csiPct >= targetPct) return 'Memuaskan (Memenuhi Target)';
        if (csiPct >= 71) return 'Memuaskan (Di Bawah Target)';
        if (csiPct >= 51) return 'Kurang Memuaskan';
        return 'Perlu Perbaikan';
    }

    /**
     * =========================================================================
     * 1. EKSPOR SUMMARY RINGKASAN EKSEKUTIF (#ringkasan)
     * =========================================================================
     */
    function buildExecutiveDataset() {
        const allSurveys = readStorageArray('lrs_survey_data');
        const allComplaints = readStorageArray('lrs_complaint_data');
        const settings = readStorageObject('lrs_admin_settings');
        const targetMutu = parseFloat(settings.target_score) || DEFAULT_TARGET_SCORE;

        const selectedProject = document.getElementById('filter-overview-project')?.value || 'all';
        const periodState = LrsPeriodFilter.syncPeriodRangeControls(
            'filter-overview-year',
            'filter-overview-month-from',
            'filter-overview-month-to'
        );

        const matchProject = (item) => {
            if (selectedProject === 'all') return true;
            if (selectedProject === 'GENERAL') return isGeneralItem(item);
            return String(item.project_name || '').trim().toLowerCase() === selectedProject.toLowerCase();
        };

        const surveys = allSurveys.filter(s =>
            matchProject(s) && LrsPeriodFilter.matchesPeriodRange(s.submitted_at || s.created_at || s.date, periodState)
        );
        const complaints = allComplaints.filter(c =>
            matchProject(c) && LrsPeriodFilter.matchesPeriodRange(c.created_at || c.submitted_at || c.date, periodState)
        );

        const catalog = getIndicatorCatalog();
        const dimStats = {
            A: { code: 'A', name: CATEGORY_TITLES.A, actual: 0, possible: 0, imp: 0, sat: 0, count: 0, respondents: new Set() },
            B: { code: 'B', name: CATEGORY_TITLES.B, actual: 0, possible: 0, imp: 0, sat: 0, count: 0, respondents: new Set() },
            C: { code: 'C', name: CATEGORY_TITLES.C, actual: 0, possible: 0, imp: 0, sat: 0, count: 0, respondents: new Set() }
        };
        const indicatorStats = {};
        Object.values(catalog).forEach(meta => {
            indicatorStats[meta.code] = {
                code: meta.code,
                category: meta.category,
                categoryName: CATEGORY_TITLES[meta.category] || meta.category,
                title: meta.title,
                impSum: 0,
                satSum: 0,
                count: 0,
                lowScoreCount: 0,
                reasons: []
            };
        });

        let totalSat = 0;
        let totalPossible = 0;
        let sumImp = 0;
        let sumSat = 0;
        let countAnswers = 0;
        const respondentsSet = new Set();

        surveys.forEach((s, idx) => {
            const respKey = s.respondent_id || s.reference_no || `R-${idx}`;
            respondentsSet.add(respKey);

            (Array.isArray(s.answers) ? s.answers : []).forEach(ans => {
                const qId = String(ans && ans.question_id ? ans.question_id : '').trim().toUpperCase();
                if (!qId) return;
                let dimKey = qId.charAt(0);
                if (dimKey === 'D') dimKey = 'B';
                if (!dimStats[dimKey] && s.category_id && dimStats[s.category_id]) {
                    dimKey = s.category_id;
                }

                const imp = parseInt(ans.kepentingan, 10) || 0;
                const sat = parseInt(ans.kepuasan, 10) || 0;
                if (imp > 0 && sat > 0) {
                    totalSat += sat;
                    totalPossible += 5;
                    sumImp += imp;
                    sumSat += sat;
                    countAnswers++;

                    if (dimStats[dimKey]) {
                        dimStats[dimKey].actual += sat;
                        dimStats[dimKey].possible += 5;
                        dimStats[dimKey].imp += imp;
                        dimStats[dimKey].sat += sat;
                        dimStats[dimKey].count++;
                        dimStats[dimKey].respondents.add(respKey);
                    }

                    if (!indicatorStats[qId]) {
                        indicatorStats[qId] = {
                            code: qId,
                            category: dimKey || 'A',
                            categoryName: CATEGORY_TITLES[dimKey] || 'Lainnya',
                            title: ans.pertanyaan || `Indikator ${qId}`,
                            impSum: 0,
                            satSum: 0,
                            count: 0,
                            lowScoreCount: 0,
                            reasons: []
                        };
                    }
                    const st = indicatorStats[qId];
                    st.impSum += imp;
                    st.satSum += sat;
                    st.count++;
                    if (sat < 4) {
                        st.lowScoreCount++;
                        const reason = String(ans.reason || '').trim();
                        if (reason) st.reasons.push(reason);
                    }
                }
            });
        });

        const csiScore = totalPossible > 0 ? Math.round(((totalSat / totalPossible) * 100) * 10) / 10 : 0;
        const avgImpPct = countAnswers > 0 ? Math.round(((sumImp / (countAnswers * 5)) * 100) * 10) / 10 : 0;
        const avgSatPct = countAnswers > 0 ? Math.round(((sumSat / (countAnswers * 5)) * 100) * 10) / 10 : 0;
        const gapPct = Math.round((avgSatPct - avgImpPct) * 10) / 10;

        const resolvedComplaints = complaints.filter(c => String(c.status || '').toLowerCase() === 'resolved');
        const onTimeResolved = resolvedComplaints.filter(c => {
            if (!c.created_at || !c.resolved_at) return true;
            const hours = (new Date(c.resolved_at) - new Date(c.created_at)) / (1000 * 3600);
            return hours <= (c.sla_hours || 24);
        });
        const slaPct = complaints.length > 0 ? Math.round((onTimeResolved.length / complaints.length) * 100) : 100;

        const categoryRows = ['A', 'B', 'C'].map(code => {
            const d = dimStats[code];
            const catSat = d.possible > 0 ? Math.round(((d.actual / d.possible) * 100) * 10) / 10 : 0;
            const catImp = d.count > 0 ? Math.round(((d.imp / (d.count * 5)) * 100) * 10) / 10 : 0;
            const catGap = Math.round((catSat - catImp) * 10) / 10;
            return {
                code,
                name: d.name,
                respondents: d.respondents.size,
                impPct: catImp,
                satPct: catSat,
                gapPct: catGap,
                status: d.possible > 0 ? classifyQuality(catSat, targetMutu) : 'Belum Ada Data'
            };
        });

        const indicatorRows = Object.values(indicatorStats).map(st => {
            const indImp = st.count > 0 ? Math.round(((st.impSum / (st.count * 5)) * 100) * 10) / 10 : 0;
            const indSat = st.count > 0 ? Math.round(((st.satSum / (st.count * 5)) * 100) * 10) / 10 : 0;
            const indGap = Math.round((indSat - indImp) * 10) / 10;
            return {
                ...st,
                impPct: indImp,
                satPct: indSat,
                gapPct: indGap
            };
        });

        const priorityRows = indicatorRows
            .filter(r => r.count > 0)
            .slice()
            .sort((a, b) => (a.satPct - b.satPct) || (b.lowScoreCount - a.lowScoreCount) || (a.gapPct - b.gapPct))
            .slice(0, 5);

        const projectLabel = selectedProject === 'all'
            ? 'Semua Proyek'
            : (selectedProject === 'GENERAL' ? 'Survei Umum (Non-Kontrak)' : selectedProject);

        return {
            hasData: surveys.length > 0 || complaints.length > 0,
            surveysCount: surveys.length,
            totalRespondents: respondentsSet.size || surveys.length,
            selectedProject,
            projectLabel,
            periodState,
            periodLabel: LrsPeriodFilter.formatPeriodLabel(periodState),
            periodSlug: LrsPeriodFilter.formatPeriodFilenameSlug(periodState),
            printedAt: formatWibNow(),
            targetMutu,
            csiScore,
            qualityStatus: surveys.length > 0 ? classifyQuality(csiScore, targetMutu) : 'Belum Ada Data',
            avgImpPct,
            avgSatPct,
            gapPct,
            sla: {
                total: complaints.length,
                resolved: resolvedComplaints.length,
                onTime: onTimeResolved.length,
                open: complaints.length - resolvedComplaints.length,
                pct: slaPct
            },
            categoryRows,
            indicatorRows,
            priorityRows
        };
    }

    function exportExecutiveSummary(format) {
        const data = buildExecutiveDataset();
        if (!data.hasData) {
            notifyToast('Tidak ada data pada periode terpilih untuk diunduh.');
            return false;
        }

        const ext = format === 'pdf' ? 'pdf' : 'xlsx';
        const filename = `Summary-Ringkasan-PTLRS-${data.periodSlug}.${ext}`;

        if (ext === 'xlsx') {
            const XLSX = window.XLSX;
            if (!XLSX) {
                notifyToast('Library SheetJS (XLSX) belum tersedia.');
                return false;
            }
            const wb = XLSX.utils.book_new();

            // Sheet 1: Ringkasan Eksekutif
            const s1Rows = [
                ['PT LEN RAILWAY SYSTEMS — SUMMARY RINGKASAN EKSEKUTIF KEPUASAN PELANGGAN'],
                ['Kode Formulir', FORM_CODE],
                ['Tanggal Cetak', data.printedAt],
                ['Periode Aktif', data.periodLabel],
                ['Filter Proyek', data.projectLabel],
                [],
                ['METRIK UTAMA', 'NILAI', 'KETERANGAN'],
                ['Total Responden', data.totalRespondents, `${data.surveysCount} entri survei terfilter`],
                ['Skor CSI Keseluruhan (%)', `${data.csiScore.toFixed(1)}%`, data.qualityStatus],
                ['Target Mutu Perusahaan (%)', `${data.targetMutu.toFixed(1)}%`, data.csiScore >= data.targetMutu ? 'Memenuhi Target' : 'Di Bawah Target'],
                ['Rata-rata Tingkat Kepentingan (%)', `${data.avgImpPct.toFixed(1)}%`, 'Skala Konversi 0-100%'],
                ['Rata-rata Tingkat Kepuasan (%)', `${data.avgSatPct.toFixed(1)}%`, 'Skala Konversi 0-100%'],
                ['Selisih Kepuasan & Kepentingan (GAP)', `${data.gapPct >= 0 ? '+' : ''}${data.gapPct.toFixed(1)}%`, data.gapPct >= 0 ? 'Melampaui Kepentingan' : 'Di Bawah Kepentingan'],
                [],
                ['RINGKASAN SLA KELUHAN PELANGGAN', 'JUMLAH', 'PERSENTASE / STATUS'],
                ['Total Tiket Keluhan Masuk', data.sla.total, '100%'],
                ['Keluhan Selesai (Resolved)', data.sla.resolved, `${data.sla.total > 0 ? Math.round((data.sla.resolved / data.sla.total) * 100) : 100}%`],
                ['Keluhan Selesai Tepat Waktu (SLA)', data.sla.onTime, `${data.sla.pct}% Tepat Waktu`],
                ['Keluhan Masih Terbuka / Proses', data.sla.open, data.sla.open > 0 ? 'Perlu Pemantauan CAPA' : 'Nihil']
            ];
            const ws1 = XLSX.utils.aoa_to_sheet(s1Rows);
            autoFitCols(ws1, s1Rows);
            XLSX.utils.book_append_sheet(wb, ws1, 'Ringkasan Eksekutif');

            // Sheet 2: Kategori & Indikator
            const s2Rows = [
                ['REKAPITULASI SKOR PER KATEGORI', '', '', '', '', ''],
                ['Kode', 'Kategori Layanan', 'Responden', 'Kepentingan (%)', 'Kepuasan (%)', 'GAP (%)', 'Klasifikasi Mutu'],
                ...data.categoryRows.map(c => [
                    c.code,
                    c.name,
                    c.respondents,
                    `${c.impPct.toFixed(1)}%`,
                    `${c.satPct.toFixed(1)}%`,
                    `${c.gapPct >= 0 ? '+' : ''}${c.gapPct.toFixed(1)}%`,
                    c.status
                ]),
                [],
                ['RINCIAN PER INDIKATOR (A1 - C5)'],
                ['Kode', 'Kategori', 'Indikator Penilaian', 'Jumlah Penilai', 'Kepentingan (%)', 'Kepuasan (%)', 'GAP (%)', 'Catatan Skor < 4'],
                ...data.indicatorRows.map(ind => [
                    ind.code,
                    ind.categoryName,
                    ind.title,
                    ind.count,
                    `${ind.impPct.toFixed(1)}%`,
                    `${ind.satPct.toFixed(1)}%`,
                    `${ind.gapPct >= 0 ? '+' : ''}${ind.gapPct.toFixed(1)}%`,
                    ind.lowScoreCount
                ])
            ];
            const ws2 = XLSX.utils.aoa_to_sheet(s2Rows);
            autoFitCols(ws2, s2Rows);
            XLSX.utils.book_append_sheet(wb, ws2, 'Kategori & Indikator');

            // Sheet 3: Area Prioritas Perbaikan
            const s3Rows = [
                ['AREA PRIORITAS PERBAIKAN (INDIKATOR SKOR TERENDAH)'],
                ['Periode', data.periodLabel, 'Proyek', data.projectLabel],
                [],
                ['Peringkat', 'Kode', 'Kategori', 'Indikator', 'Kepuasan (%)', 'Kepentingan (%)', 'GAP (%)', 'Jumlah Alasan Skor < 4', 'Ringkasan Alasan Klien'],
                ...data.priorityRows.map((p, idx) => [
                    idx + 1,
                    p.code,
                    p.categoryName,
                    p.title,
                    `${p.satPct.toFixed(1)}%`,
                    `${p.impPct.toFixed(1)}%`,
                    `${p.gapPct >= 0 ? '+' : ''}${p.gapPct.toFixed(1)}%`,
                    p.lowScoreCount,
                    p.reasons.length ? p.reasons.slice(0, 3).join(' | ') : '-'
                ])
            ];
            const ws3 = XLSX.utils.aoa_to_sheet(s3Rows);
            autoFitCols(ws3, s3Rows);
            XLSX.utils.book_append_sheet(wb, ws3, 'Prioritas Perbaikan');

            if (writeXlsxFile(wb, filename)) {
                recordAudit('Ekspor Summary Ringkasan (Excel)', 'OVERVIEW', `Ekspor ${filename} (${data.totalRespondents} responden)`);
                notifyToast(`File Excel ${filename} berhasil diunduh.`);
                return true;
            }
            return false;
        }

        // PDF Format via jsPDF + autoTable
        const doc = createPdf('portrait');
        if (!doc) return false;

        let curY = drawOfficialPdfHeader(doc, 'SUMMARY RINGKASAN EKSEKUTIF KEPUASAN PELANGGAN', [
            `Periode Aktif: ${data.periodLabel}`,
            `Filter Proyek: ${data.projectLabel}   |   Tanggal Cetak: ${data.printedAt}`
        ]);

        drawAutoTable(doc, {
            startY: curY,
            head: [['Total Responden', 'Skor CSI', 'Klasifikasi Mutu', 'Target Mutu', 'Kepentingan', 'Kepuasan', 'GAP']],
            body: [[
                String(data.totalRespondents),
                `${data.csiScore.toFixed(1)}%`,
                data.qualityStatus,
                `${data.targetMutu.toFixed(1)}%`,
                `${data.avgImpPct.toFixed(1)}%`,
                `${data.avgSatPct.toFixed(1)}%`,
                `${data.gapPct >= 0 ? '+' : ''}${data.gapPct.toFixed(1)}%`
            ]],
            theme: 'grid',
            styles: { fontSize: 8.5, cellPadding: 2.5, halign: 'center' },
            headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
            margin: { left: 14, right: 14 }
        });

        curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : curY) + 7;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text('1. Rekap Skor per Kategori Layanan', 14, curY);

        drawAutoTable(doc, {
            startY: curY + 2.5,
            head: [['Kode', 'Kategori', 'Responden', 'Kepentingan', 'Kepuasan', 'GAP', 'Status']],
            body: data.categoryRows.map(c => [
                c.code,
                c.name,
                String(c.respondents),
                `${c.impPct.toFixed(1)}%`,
                `${c.satPct.toFixed(1)}%`,
                `${c.gapPct >= 0 ? '+' : ''}${c.gapPct.toFixed(1)}%`,
                c.status
            ]),
            theme: 'striped',
            styles: { fontSize: 8.2, cellPadding: 2.3 },
            headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
            margin: { left: 14, right: 14 }
        });

        curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : curY) + 7;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.text('2. Area Prioritas Perbaikan (Indikator Terendah & Skor < 4)', 14, curY);

        drawAutoTable(doc, {
            startY: curY + 2.5,
            head: [['Rank', 'Kode', 'Indikator', 'Kepuasan', 'GAP', 'Jml Skor < 4']],
            body: data.priorityRows.length > 0
                ? data.priorityRows.map((p, i) => [
                    String(i + 1),
                    p.code,
                    p.title,
                    `${p.satPct.toFixed(1)}%`,
                    `${p.gapPct >= 0 ? '+' : ''}${p.gapPct.toFixed(1)}%`,
                    String(p.lowScoreCount)
                ])
                : [['-', '-', 'Tidak ada data indikator pada periode ini', '-', '-', '0']],
            theme: 'striped',
            styles: { fontSize: 8.2, cellPadding: 2.3 },
            headStyles: { fillColor: [180, 83, 9], textColor: 255, fontStyle: 'bold' },
            margin: { left: 14, right: 14 }
        });

        curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : curY) + 7;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.text('3. Ringkasan SLA Keluhan Pelanggan', 14, curY);

        drawAutoTable(doc, {
            startY: curY + 2.5,
            head: [['Total Tiket Keluhan', 'Selesai (Resolved)', 'Selesai Tepat Waktu', 'Terbuka / Proses', 'Kepatuhan SLA']],
            body: [[
                String(data.sla.total),
                String(data.sla.resolved),
                String(data.sla.onTime),
                String(data.sla.open),
                `${data.sla.pct}%`
            ]],
            theme: 'grid',
            styles: { fontSize: 8.5, cellPadding: 2.5, halign: 'center' },
            headStyles: { fillColor: [15, 118, 110], textColor: 255, fontStyle: 'bold' },
            margin: { left: 14, right: 14 }
        });

        finalizePdfWithFooters(doc, data.printedAt, filename);
        recordAudit('Ekspor Summary Ringkasan (PDF)', 'OVERVIEW', `Ekspor ${filename} (${data.totalRespondents} responden)`);
        notifyToast(`Dokumen PDF ${filename} berhasil diunduh.`);
        return true;
    }

    /**
     * =========================================================================
     * 2. EKSPOR REKAP RESPONDEN (#data-survei Sub-tab 1)
     * =========================================================================
     */
    function buildSurveysRecapDataset() {
        const allSurveys = readStorageArray('lrs_survey_data');
        const searchInput = (document.getElementById('filter-surveys-search')?.value || '').toLowerCase().trim();
        const projectFilter = document.getElementById('filter-surveys-project')?.value || 'all';
        const categoryFilter = document.getElementById('filter-surveys-category')?.value || 'all';
        const lowScoreFilter = document.getElementById('filter-surveys-low-score')?.value || 'all';
        const periodState = LrsPeriodFilter.syncPeriodRangeControls(
            'filter-surveys-year',
            'filter-surveys-month-from',
            'filter-surveys-month-to'
        );

        const filtered = allSurveys
            .filter(s => {
                if (!LrsPeriodFilter.matchesPeriodRange(s.submitted_at || s.created_at || s.date, periodState)) return false;
                if (categoryFilter !== 'all' && s.category_id !== categoryFilter) return false;
                if (projectFilter === 'GENERAL' && !isGeneralItem(s)) return false;
                if (projectFilter !== 'all' && projectFilter !== 'GENERAL') {
                    if (String(s.project_name || '').trim().toLowerCase() !== projectFilter.toLowerCase()) return false;
                }
                const lowCount = (Array.isArray(s.answers) ? s.answers : []).filter(a => Number(a.kepuasan) > 0 && Number(a.kepuasan) < 4).length;
                if (lowScoreFilter === 'low_score' && lowCount === 0) return false;
                if (lowScoreFilter === 'all_good' && lowCount > 0) return false;
                if (searchInput) {
                    const reasonsJoined = (Array.isArray(s.answers) ? s.answers : []).map(a => a.reason || '').join(' ');
                    const target = `${s.reference_no || ''} ${s.client_name || ''} ${s.respondent_id || ''} ${s.project_name || ''} ${s.accompanying_personnel || ''} ${reasonsJoined} ${isGeneralItem(s) ? 'survei umum general non-kontrak' : ''}`.toLowerCase();
                    if (!target.includes(searchInput)) return false;
                }
                return true;
            })
            .sort((a, b) => new Date(b.submitted_at || 0).getTime() - new Date(a.submitted_at || 0).getTime());

        const rows = filtered.map((s, idx) => {
            const answers = Array.isArray(s.answers) ? s.answers : [];
            let sumImp = 0;
            let sumSat = 0;
            let cnt = 0;
            const lowList = [];
            answers.forEach(a => {
                const imp = parseFloat(a.kepentingan) || 0;
                const sat = parseFloat(a.kepuasan) || 0;
                if (sat > 0) {
                    sumSat += sat;
                    sumImp += imp;
                    cnt++;
                    if (sat < 4) {
                        const reason = String(a.reason || 'Tanpa keterangan').trim();
                        lowList.push(`[${a.question_id || '-'} Skor ${sat}] ${reason}`);
                    }
                }
            });
            const avgImpPct = cnt > 0 ? ((sumImp / (cnt * 5)) * 100).toFixed(1) + '%' : '-';
            const avgSatPct = cnt > 0 ? ((sumSat / (cnt * 5)) * 100).toFixed(1) + '%' : '-';

            return {
                no: idx + 1,
                date: formatShortDateId(s.submitted_at || s.created_at || s.date),
                respondentId: s.reference_no || s.respondent_id || '-',
                clientName: s.client_name || s.respondent_id || '-',
                project: isGeneralItem(s) ? `Survei Umum (${s.project_name || 'Non-Kontrak'})` : (s.project_name || '-'),
                pic: s.accompanying_personnel || '-',
                category: s.category_name || CATEGORY_TITLES[s.category_id] || s.category_id || '-',
                avgImpPct,
                avgSatPct,
                lowCount: lowList.length,
                lowReasonsSummary: lowList.length > 0 ? lowList.join('; ') : '-',
                notes: s.general_notes || s.suggestion || '-'
            };
        });

        return {
            hasData: rows.length > 0,
            rows,
            periodState,
            periodLabel: LrsPeriodFilter.formatPeriodLabel(periodState),
            periodSlug: LrsPeriodFilter.formatPeriodFilenameSlug(periodState),
            projectLabel: projectFilter === 'all' ? 'Semua Proyek' : (projectFilter === 'GENERAL' ? 'Survei Umum' : projectFilter),
            categoryLabel: categoryFilter === 'all' ? 'Semua Kategori' : `Kategori ${categoryFilter}`,
            lowScoreLabel: lowScoreFilter === 'all' ? 'Semua Penilaian' : (lowScoreFilter === 'low_score' ? 'Skor < 4' : 'Semua >= 4'),
            searchQuery: searchInput || '-',
            printedAt: formatWibNow()
        };
    }

    function exportSurveysRecap(format) {
        const data = buildSurveysRecapDataset();
        if (!data.hasData) {
            notifyToast('Tidak ada data pada periode terpilih untuk diunduh.');
            return false;
        }

        const ext = format === 'pdf' ? 'pdf' : 'xlsx';
        const filename = `Rekap-Responden-PTLRS-${data.periodSlug}.${ext}`;

        if (ext === 'xlsx') {
            const XLSX = window.XLSX;
            if (!XLSX) {
                notifyToast('Library SheetJS (XLSX) belum tersedia.');
                return false;
            }
            const wb = XLSX.utils.book_new();
            const aoa = [
                ['PT LEN RAILWAY SYSTEMS — REKAP RESPONDEN SURVEI KEPUASAN PELANGGAN'],
                ['Kode Formulir', FORM_CODE, 'Tanggal Cetak', data.printedAt],
                ['Periode Aktif', data.periodLabel, 'Proyek', data.projectLabel],
                ['Kategori', data.categoryLabel, 'Filter Skor', data.lowScoreLabel, 'Kata Kunci', data.searchQuery],
                ['Total Responden Terfilter', data.rows.length],
                [],
                ['No', 'Tanggal', 'ID Responden', 'Nama / Instansi', 'Proyek', 'Personel Pendamping', 'Kategori', 'Rata-rata Kepentingan', 'Rata-rata Kepuasan', 'Jumlah Skor < 4', 'Ringkasan Alasan Skor < 4', 'Saran Umum'],
                ...data.rows.map(r => [
                    r.no,
                    r.date,
                    r.respondentId,
                    r.clientName,
                    r.project,
                    r.pic,
                    r.category,
                    r.avgImpPct,
                    r.avgSatPct,
                    r.lowCount,
                    r.lowReasonsSummary,
                    r.notes
                ])
            ];
            const ws = XLSX.utils.aoa_to_sheet(aoa);
            autoFitCols(ws, aoa);
            XLSX.utils.book_append_sheet(wb, ws, 'Rekap Responden');

            if (writeXlsxFile(wb, filename)) {
                recordAudit('Ekspor Rekap Responden (Excel)', 'SURVEYS', `Ekspor ${filename} (${data.rows.length} responden)`);
                notifyToast(`File Excel ${filename} berhasil diunduh.`);
                return true;
            }
            return false;
        }

        const doc = createPdf('landscape');
        if (!doc) return false;

        const curY = drawOfficialPdfHeader(doc, 'REKAP RESPONDEN SURVEI KEPUASAN PELANGGAN', [
            `Periode: ${data.periodLabel}   |   Proyek: ${data.projectLabel}   |   Kategori: ${data.categoryLabel}`,
            `Filter Penilaian: ${data.lowScoreLabel}   |   Total Responden Terfilter: ${data.rows.length}`
        ]);

        drawAutoTable(doc, {
            startY: curY,
            head: [['No', 'Tanggal', 'ID / Ref', 'Nama / Instansi', 'Proyek', 'PIC LRS', 'Kategori', 'Kepentingan', 'Kepuasan', 'Skor < 4', 'Alasan Skor < 4', 'Saran Umum']],
            body: data.rows.map(r => [
                String(r.no),
                r.date,
                r.respondentId,
                r.clientName,
                r.project,
                r.pic,
                r.category,
                r.avgImpPct,
                r.avgSatPct,
                String(r.lowCount),
                r.lowReasonsSummary,
                r.notes
            ]),
            theme: 'striped',
            styles: { fontSize: 7.2, cellPadding: 1.8, overflow: 'linebreak' },
            headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
            columnStyles: {
                0: { cellWidth: 8, halign: 'center' },
                7: { halign: 'center' },
                8: { halign: 'center' },
                9: { cellWidth: 13, halign: 'center' },
                10: { cellWidth: 42 },
                11: { cellWidth: 36 }
            },
            margin: { left: 10, right: 10 }
        });

        finalizePdfWithFooters(doc, data.printedAt, filename);
        recordAudit('Ekspor Rekap Responden (PDF)', 'SURVEYS', `Ekspor ${filename} (${data.rows.length} responden)`);
        notifyToast(`Dokumen PDF ${filename} berhasil diunduh.`);
        return true;
    }

    /**
     * =========================================================================
     * 3. EKSPOR MATRIKS PERHITUNGAN CSI (#data-survei Sub-tab 2)
     * =========================================================================
     */
    function buildCsiMatrixExportDataset() {
        const periodState = LrsPeriodFilter.syncPeriodRangeControls(
            'csi-filter-year',
            'csi-filter-month-from',
            'csi-filter-month-to'
        );
        const projectFilter = document.getElementById('csi-filter-project')?.value || 'all';
        const categoryFilter = document.getElementById('csi-filter-category')?.value || 'all';
        const searchQuery = (document.getElementById('csi-filter-search')?.value || '').trim();

        const dataset = (window.LrsCsiEngine && typeof window.LrsCsiEngine.compute === 'function')
            ? window.LrsCsiEngine.compute({ projectFilter, categoryFilter, periodState })
            : null;

        if (!dataset || dataset.respondentCount === 0 || !dataset.hasData) {
            return { hasData: false };
        }

        const q = searchQuery.toLowerCase();
        const rows = q
            ? (dataset.rows || []).filter(r =>
                String(r.code || '').toLowerCase().includes(q)
                || String(r.text || '').toLowerCase().includes(q)
                || String(r.categoryName || '').toLowerCase().includes(q))
            : (dataset.rows || []);

        const settings = readStorageObject('lrs_admin_settings');
        const targetMutu = parseFloat(settings.target_score) || DEFAULT_TARGET_SCORE;
        const avgGap = safeNum(dataset.avgS) - safeNum(dataset.avgI);

        return {
            hasData: rows.length > 0,
            dataset,
            rows,
            periodState,
            periodLabel: LrsPeriodFilter.formatPeriodLabel(periodState),
            periodSlug: LrsPeriodFilter.formatPeriodFilenameSlug(periodState),
            projectLabel: projectFilter === 'all' ? 'Semua Proyek' : (projectFilter === 'GENERAL' ? 'Survei Umum' : projectFilter),
            categoryLabel: categoryFilter === 'all' ? 'Semua Fasa (21 Indikator)' : `Fasa ${categoryFilter}`,
            searchQuery: searchQuery || '-',
            qualityStatus: classifyQuality(safeNum(dataset.csiTotal), targetMutu),
            avgGap,
            printedAt: formatWibNow()
        };
    }

    function exportCsiMatrix(format) {
        const data = buildCsiMatrixExportDataset();
        if (!data.hasData) {
            notifyToast('Tidak ada data pada periode terpilih untuk diunduh.');
            return false;
        }

        const ext = format === 'pdf' ? 'pdf' : 'xlsx';
        const filename = `Matriks-CSI-PTLRS-${data.periodSlug}.${ext}`;
        const ds = data.dataset;

        if (ext === 'xlsx') {
            const XLSX = window.XLSX;
            if (!XLSX) {
                notifyToast('Library SheetJS (XLSX) belum tersedia.');
                return false;
            }
            const wb = XLSX.utils.book_new();
            const aoa = [
                ['PT LEN RAILWAY SYSTEMS — MATRIKS PERHITUNGAN CUSTOMER SATISFACTION INDEX (CSI)'],
                ['Kode Formulir', FORM_CODE, 'Tanggal Cetak', data.printedAt],
                ['Periode Aktif', data.periodLabel, 'Filter Proyek', data.projectLabel, 'Filter Fasa', data.categoryLabel],
                ['Responden Terhitung', ds.respondentCount, 'Skor CSI Akhir', `${safeNum(ds.csiTotal).toFixed(2)}%`, 'Klasifikasi Mutu', data.qualityStatus],
                [],
                [
                    'No', 'Kode', 'Fasa', 'Atribut / Indikator',
                    'Kepentingan 1 (%)', 'Kepentingan 2 (%)', 'Kepentingan 3 (%)', 'Kepentingan 4 (%)', 'Kepentingan 5 (%)', 'Indeks (I)',
                    'Kepuasan 1 (%)', 'Kepuasan 2 (%)', 'Kepuasan 3 (%)', 'Kepuasan 4 (%)', 'Kepuasan 5 (%)', 'Indeks (S)',
                    'GAP (S - I)', 'Kontribusi (I x S)', 'CSI Per Fasa (%)'
                ],
                ...data.rows.map(r => {
                    const ps = ds.phaseStats[r.categoryCode];
                    return [
                        r.no,
                        r.code,
                        `Fasa ${r.categoryCode} - ${r.categoryName}`,
                        r.text,
                        Number(safeNum(r.impDist[1]).toFixed(1)),
                        Number(safeNum(r.impDist[2]).toFixed(1)),
                        Number(safeNum(r.impDist[3]).toFixed(1)),
                        Number(safeNum(r.impDist[4]).toFixed(1)),
                        Number(safeNum(r.impDist[5]).toFixed(1)),
                        Number(safeNum(r.indexI).toFixed(2)),
                        Number(safeNum(r.satDist[1]).toFixed(1)),
                        Number(safeNum(r.satDist[2]).toFixed(1)),
                        Number(safeNum(r.satDist[3]).toFixed(1)),
                        Number(safeNum(r.satDist[4]).toFixed(1)),
                        Number(safeNum(r.satDist[5]).toFixed(1)),
                        Number(safeNum(r.indexS).toFixed(2)),
                        Number(safeNum(r.gap).toFixed(2)),
                        Number(safeNum(r.impSatisf).toFixed(2)),
                        ps ? `${safeNum(ps.csiPhase).toFixed(2)}%` : '0.00%'
                    ];
                }),
                [
                    '', '', 'TOTAL CSI', `${data.rows.length} Indikator`,
                    '', '', '', '', '', Number(safeNum(ds.totalSumI).toFixed(2)),
                    '', '', '', '', '', Number(safeNum(ds.avgS).toFixed(2)),
                    Number(safeNum(data.avgGap).toFixed(2)), Number(safeNum(ds.totalSumIxS).toFixed(2)),
                    `${safeNum(ds.csiTotal).toFixed(2)}%`
                ]
            ];

            const ws = XLSX.utils.aoa_to_sheet(aoa);
            autoFitCols(ws, aoa);
            XLSX.utils.book_append_sheet(wb, ws, 'Matriks CSI');

            if (writeXlsxFile(wb, filename)) {
                recordAudit('Ekspor Matriks CSI (Excel)', data.projectLabel, `Ekspor ${filename} (${ds.respondentCount} responden)`);
                notifyToast(`File Excel ${filename} berhasil diunduh.`);
                return true;
            }
            return false;
        }

        const doc = createPdf('landscape');
        if (!doc) return false;

        let curY = drawOfficialPdfHeader(doc, 'MATRIKS PERHITUNGAN CUSTOMER SATISFACTION INDEX (CSI)', [
            `Periode: ${data.periodLabel}   |   Proyek: ${data.projectLabel}   |   Fasa: ${data.categoryLabel}`
        ]);

        drawAutoTable(doc, {
            startY: curY,
            head: [['Total Responden', 'Skor CSI Akhir', 'Klasifikasi Mutu', 'Rata-rata Indeks (I)', 'Rata-rata Indeks (S)', 'Rata-rata GAP']],
            body: [[
                String(ds.respondentCount),
                `${safeNum(ds.csiTotal).toFixed(2)}%`,
                data.qualityStatus,
                `${safeNum(ds.avgI).toFixed(2)}%`,
                `${safeNum(ds.avgS).toFixed(2)}%`,
                `${data.avgGap >= 0 ? '+' : ''}${safeNum(data.avgGap).toFixed(2)}%`
            ]],
            theme: 'grid',
            styles: { fontSize: 8.2, cellPadding: 2.2, halign: 'center' },
            headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
            margin: { left: 10, right: 10 }
        });

        curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : curY) + 5;

        drawAutoTable(doc, {
            startY: curY,
            head: [['No', 'Kode', 'Fasa', 'Atribut / Indikator', 'I (%)', 'S (%)', 'GAP', 'I x S', 'CSI Fasa']],
            body: [
                ...data.rows.map(r => {
                    const ps = ds.phaseStats[r.categoryCode];
                    return [
                        String(r.no),
                        r.code,
                        `Fasa ${r.categoryCode}`,
                        r.text,
                        safeNum(r.indexI).toFixed(2),
                        safeNum(r.indexS).toFixed(2),
                        `${safeNum(r.gap) >= 0 ? '+' : ''}${safeNum(r.gap).toFixed(2)}`,
                        safeNum(r.impSatisf).toFixed(2),
                        ps ? `${safeNum(ps.csiPhase).toFixed(2)}%` : '0.00%'
                    ];
                }),
                [
                    '', '', 'TOTAL', `${data.rows.length} Indikator`,
                    `Sum: ${safeNum(ds.totalSumI).toFixed(2)}`,
                    `Avg: ${safeNum(ds.avgS).toFixed(2)}`,
                    `${data.avgGap >= 0 ? '+' : ''}${safeNum(data.avgGap).toFixed(2)}`,
                    safeNum(ds.totalSumIxS).toFixed(2),
                    `${safeNum(ds.csiTotal).toFixed(2)}%`
                ]
            ],
            theme: 'striped',
            styles: { fontSize: 7.6, cellPadding: 2, overflow: 'linebreak' },
            headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
            columnStyles: {
                0: { cellWidth: 9, halign: 'center' },
                1: { cellWidth: 14, halign: 'center' },
                2: { cellWidth: 18, halign: 'center' },
                4: { halign: 'right' },
                5: { halign: 'right' },
                6: { halign: 'right' },
                7: { halign: 'right' },
                8: { halign: 'center' }
            },
            margin: { left: 10, right: 10 }
        });

        finalizePdfWithFooters(doc, data.printedAt, filename);
        recordAudit('Ekspor Matriks CSI (PDF)', data.projectLabel, `Ekspor ${filename} (${ds.respondentCount} responden)`);
        notifyToast(`Dokumen PDF ${filename} berhasil diunduh.`);
        return true;
    }

    /**
     * =========================================================================
     * 4. EKSPOR PDF UNTUK MODAL RESUME RESMI (download-report-modal.blade.php)
     * =========================================================================
     */
    function exportModalReportPdf(dataset) {
        if (!dataset || !dataset.hasAnyData) {
            notifyToast('Tidak ada data pada periode terpilih untuk diunduh.');
            return false;
        }
        const doc = createPdf('portrait');
        if (!doc) return false;

        const pCtx = dataset.periodCtx || {};
        const periodSlug = pCtx.periodSlug || LrsPeriodFilter.formatPeriodFilenameSlug({
            year: pCtx.year || 'all',
            monthFrom: pCtx.monthFrom || 1,
            monthTo: pCtx.monthTo || 12
        });
        const periodLabel = pCtx.cumulativeLabel || pCtx.rangeLabel || 'Semua Periode';
        const printedAt = dataset.reportDateWib || formatWibNow();

        if (dataset.type === 'project') {
            const prof = dataset.profile || {};
            const slugProj = String(prof.name || 'Proyek').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'Proyek';
            const filename = `Resume-Proyek-${slugProj}-PTLRS-${periodSlug}.pdf`;

            let curY = drawOfficialPdfHeader(doc, dataset.title || 'LAPORAN KEPUASAN & KELUHAN PROYEK', [
                `Nomor Dokumen: ${dataset.docNumber || '-'}   |   Periode: ${periodLabel}`,
                `Proyek: ${prof.name || '-'} (${prof.code || '-'})   |   Klien: ${prof.client || '-'}`
            ]);

            drawAutoTable(doc, {
                startY: curY,
                head: [['CSI Akumulasi', 'Interpretasi Mutu', 'Total Responden', 'Skor < 4', 'Tiket Keluhan']],
                body: [[
                    dataset.kpi.csiDisplay,
                    dataset.kpi.interpretation ? dataset.kpi.interpretation.label : '-',
                    String(dataset.kpi.totalRespondents),
                    String(dataset.kpi.lowScoreCount),
                    String(dataset.kpi.totalComplaints)
                ]],
                theme: 'grid',
                styles: { fontSize: 8.5, cellPadding: 2.3, halign: 'center' },
                headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
                margin: { left: 14, right: 14 }
            });

            curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : curY) + 6;
            drawAutoTable(doc, {
                startY: curY,
                head: [['Kategori', 'Resp. Akhir Bulan', 'Resp. Periode', 'Min Kuota', 'Kekurangan', 'CSI (%)', 'Klasifikasi']],
                body: (dataset.categoryRows || []).map(r => [
                    r.label,
                    String(r.monthlyCount),
                    String(r.cumulativeCount),
                    String(r.minRequired),
                    r.shortageNote ? `${r.shortage} (${r.shortageNote})` : String(r.shortage),
                    r.csiDisplay,
                    r.interpretation ? r.interpretation.label : '-'
                ]),
                theme: 'striped',
                styles: { fontSize: 7.8, cellPadding: 2 },
                headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
                margin: { left: 14, right: 14 }
            });

            if (Array.isArray(dataset.feedbackDetails) && dataset.feedbackDetails.length > 0) {
                curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : curY) + 6;
                drawAutoTable(doc, {
                    startY: curY,
                    head: [['Tanggal', 'Kategori', 'Catatan / Alasan Skor < 4 & Feedback', 'Status']],
                    body: dataset.feedbackDetails.slice(0, 20).map(f => [
                        f.dateFormatted,
                        f.category,
                        f.summary,
                        f.status
                    ]),
                    theme: 'striped',
                    styles: { fontSize: 7.5, cellPadding: 2, overflow: 'linebreak' },
                    headStyles: { fillColor: [180, 83, 9], textColor: 255, fontStyle: 'bold' },
                    margin: { left: 14, right: 14 }
                });
            }

            finalizePdfWithFooters(doc, printedAt, filename);
            return filename;
        }

        const filename = `Resume-Keseluruhan-PTLRS-${periodSlug}.pdf`;
        let curY = drawOfficialPdfHeader(doc, dataset.title || 'RESUME SURVEI KEPUASAN & KELUHAN PELANGGAN', [
            `Nomor Dokumen: ${dataset.docNumber || '-'}   |   Periode: ${periodLabel}`
        ]);

        drawAutoTable(doc, {
            startY: curY,
            head: [['CSI Periode', 'Klasifikasi Mutu', 'Responden Terfilter', 'Skor < 4', 'Keluhan Belum Selesai']],
            body: [[
                dataset.kpi.csiDisplay,
                dataset.kpi.interpretation ? dataset.kpi.interpretation.label : '-',
                String(dataset.kpi.cumulativeRespondents),
                String(dataset.kpi.lowScoreCount),
                String(dataset.kpi.openComplaintsCount || 0)
            ]],
            theme: 'grid',
            styles: { fontSize: 8.5, cellPadding: 2.3, halign: 'center' },
            headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
            margin: { left: 14, right: 14 }
        });

        curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : curY) + 6;
        drawAutoTable(doc, {
            startY: curY,
            head: [['Kategori Layanan', 'CSI Bulan Akhir', 'CSI Periode', 'Klasifikasi Mutu']],
            body: [
                ...(dataset.section2CsiUpdates || []).map(row => [
                    row.label,
                    row.monthlyDisplay,
                    row.cumulativeDisplay,
                    row.interpretation ? row.interpretation.label : '-'
                ]),
                [
                    dataset.section2Total ? dataset.section2Total.label : 'TOTAL',
                    dataset.section2Total ? dataset.section2Total.monthlyDisplay : '-',
                    dataset.section2Total ? dataset.section2Total.cumulativeDisplay : '-',
                    dataset.section2Total && dataset.section2Total.interpretation ? dataset.section2Total.interpretation.label : '-'
                ]
            ],
            theme: 'striped',
            styles: { fontSize: 8, cellPadding: 2.2 },
            headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
            margin: { left: 14, right: 14 }
        });

        if (Array.isArray(dataset.projectComparisons) && dataset.projectComparisons.length > 0) {
            curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : curY) + 6;
            drawAutoTable(doc, {
                startY: curY,
                head: [['Proyek', 'Kode Kontrak', 'Responden', 'Skor CSI', 'Klasifikasi', 'Keluhan']],
                body: dataset.projectComparisons.map(p => [
                    p.projectName,
                    p.contractCode,
                    String(p.respondentCount),
                    p.csiDisplay,
                    p.interpretation,
                    String(p.complaintCount)
                ]),
                theme: 'striped',
                styles: { fontSize: 7.8, cellPadding: 2 },
                headStyles: { fillColor: [15, 118, 110], textColor: 255, fontStyle: 'bold' },
                margin: { left: 14, right: 14 }
            });
        }

        finalizePdfWithFooters(doc, printedAt, filename);
        return filename;
    }

    function formatRawDateTime(isoStr) {
        const d = parseRecordDate(isoStr);
        if (!d) return '-';
        try {
            return new Intl.DateTimeFormat('id-ID', {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            }).format(d) + ' WIB';
        } catch (_) {
            return d.toISOString().slice(0, 16).replace('T', ' ');
        }
    }

    /**
     * =========================================================================
     * 4B. EKSPOR DATA MENTAH SURVEI (HANYA DATA SURVEI)
     * =========================================================================
     */
    function exportRawSurveys(dataset, format) {
        if (!dataset || !Array.isArray(dataset.surveys) || dataset.surveys.length === 0) {
            notifyToast('Tidak ada data mentah survei pada filter/periode terpilih untuk diunduh.');
            return false;
        }

        const ext = format === 'pdf' ? 'pdf' : 'xlsx';
        const scopeSlug = dataset.scopeSlug || 'Semua-Proyek';
        const periodSlug = dataset.periodSlug || 'Semua-Periode';
        const filename = `Data-Mentah-Survei-${scopeSlug}-PTLRS-${periodSlug}.${ext}`;
        const printedAt = dataset.reportDateWib || formatWibNow();

        if (ext === 'xlsx') {
            const XLSX = window.XLSX;
            if (!XLSX) {
                notifyToast('Library SheetJS (XLSX) belum tersedia.');
                return false;
            }
            const wb = XLSX.utils.book_new();

            const respRows = [
                ['PT LEN RAILWAY SYSTEMS — DATA MENTAH SURVEI KEPUASAN PELANGGAN'],
                ['Kode Formulir', FORM_CODE, 'Tanggal Cetak', printedAt],
                ['Cakupan Survei', dataset.scopeLabel || 'Tahunan / Semua Proyek', 'Kategori', dataset.categoryLabel || 'Semua Kategori'],
                ['Rentang Periode', dataset.periodLabel || 'Semua Periode', 'Filter Tanggal', dataset.dateRangeLabel || '-'],
                ['Total Responden Survei', dataset.surveys.length, 'Total Baris Jawaban', dataset.answerRows.length],
                [],
                [
                    'No', 'No. Referensi', 'Waktu Submit', 'ID Responden', 'Nama Klien', 'Jabatan / Role',
                    'Sumber Survei', 'Kode Proyek', 'Nama Proyek', 'Kategori', 'Personel Pendamping',
                    'Status WA', 'Rata-rata Kepentingan (1-5)', 'Rata-rata Kepuasan (1-5)', 'Kepuasan (%)',
                    'Jumlah Skor < 4', 'Alasan Skor < 4', 'Lampiran', 'Catatan Umum'
                ],
                ...dataset.surveyRows.map(r => [
                    r.no, r.referenceNo, r.submittedAt, r.respondentId, r.clientName, r.clientRole,
                    r.sourceLabel, r.projectCode, r.projectName, r.category, r.personnel,
                    r.waStatus, r.avgImp, r.avgSat, `${r.satPct}%`,
                    r.lowCount, r.lowReasons, r.attachment, r.notes
                ])
            ];
            const ws1 = XLSX.utils.aoa_to_sheet(respRows);
            autoFitCols(ws1, respRows);
            XLSX.utils.book_append_sheet(wb, ws1, 'Data Mentah Survei');

            const ansRows = [
                ['RINCIAN DATA MENTAH JAWABAN PER INDIKATOR (A1 - C5)'],
                ['Cakupan', dataset.scopeLabel || '-', 'Periode', dataset.periodLabel || '-'],
                [],
                ['No. Referensi', 'Waktu Submit', 'Nama Proyek', 'Nama Klien', 'Kode Indikator', 'Kategori Indikator', 'Pertanyaan / Atribut', 'Kepentingan (1-5)', 'Kepuasan (1-5)', 'Alasan Wajib Skor < 4'],
                ...dataset.answerRows.map(a => [
                    a.referenceNo, a.submittedAt, a.projectName, a.clientName,
                    a.questionId, a.categoryName, a.questionText, a.kepentingan, a.kepuasan, a.reason
                ])
            ];
            const ws2 = XLSX.utils.aoa_to_sheet(ansRows);
            autoFitCols(ws2, ansRows);
            XLSX.utils.book_append_sheet(wb, ws2, 'Rincian Jawaban A1-C5');

            if (writeXlsxFile(wb, filename)) {
                recordAudit('Ekspor Data Mentah Survei (Excel)', dataset.scopeSlug || 'SURVEY_RAW', `Ekspor ${filename} (${dataset.surveys.length} survei)`);
                notifyToast(`File Excel ${filename} berhasil diunduh.`);
                return filename;
            }
            return false;
        }

        const doc = createPdf('landscape');
        if (!doc) return false;

        let curY = drawOfficialPdfHeader(doc, 'DATA MENTAH SURVEI KEPUASAN PELANGGAN (HANYA SURVEI)', [
            `Cakupan: ${dataset.scopeLabel || '-'}   |   Kategori: ${dataset.categoryLabel || 'Semua'}   |   Periode: ${dataset.periodLabel || '-'}`,
            `Filter Tanggal: ${dataset.dateRangeLabel || '-'}   |   Total Responden: ${dataset.surveys.length}`
        ]);

        drawAutoTable(doc, {
            startY: curY,
            head: [['Responden Survei', 'Total Baris Jawaban', 'Skor Kepuasan (%)', 'Total Skor < 4']],
            body: [[
                String(dataset.surveys.length),
                String(dataset.answerRows.length),
                dataset.kpi ? dataset.kpi.csiDisplay : '-',
                String(dataset.kpi ? dataset.kpi.lowScoreCount : 0)
            ]],
            theme: 'grid',
            styles: { fontSize: 8.2, cellPadding: 2.2, halign: 'center' },
            headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
            margin: { left: 10, right: 10 }
        });

        curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : curY) + 5;
        drawAutoTable(doc, {
            startY: curY,
            head: [['No', 'Ref', 'Waktu Submit', 'Klien & Role', 'Proyek', 'Kat.', 'PIC LRS', 'Kep.', 'Skor < 4', 'Alasan Skor < 4', 'Catatan Umum']],
            body: dataset.surveyRows.map(r => [
                String(r.no),
                r.referenceNo,
                r.submittedAtShort,
                `${r.clientName}${r.clientRole && r.clientRole !== '-' ? `\n(${r.clientRole})` : ''}`,
                r.projectName,
                r.category,
                r.personnel,
                `${r.satPct}%`,
                String(r.lowCount),
                r.lowReasons,
                r.notes
            ]),
            theme: 'striped',
            styles: { fontSize: 7.1, cellPadding: 1.8, overflow: 'linebreak' },
            headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
            columnStyles: {
                0: { cellWidth: 8, halign: 'center' },
                7: { cellWidth: 13, halign: 'center' },
                8: { cellWidth: 12, halign: 'center' },
                9: { cellWidth: 42 },
                10: { cellWidth: 34 }
            },
            margin: { left: 10, right: 10 }
        });

        finalizePdfWithFooters(doc, printedAt, filename);
        recordAudit('Ekspor Data Mentah Survei (PDF)', dataset.scopeSlug || 'SURVEY_RAW', `Ekspor ${filename} (${dataset.surveys.length} survei)`);
        notifyToast(`Dokumen PDF ${filename} berhasil diunduh.`);
        return filename;
    }

    /**
     * =========================================================================
     * 4C. EKSPOR DATA MENTAH KELUHAN (HANYA DATA KELUHAN)
     * =========================================================================
     */
    function exportRawComplaints(dataset, format) {
        if (!dataset || !Array.isArray(dataset.rows) || dataset.rows.length === 0) {
            notifyToast('Tidak ada data mentah keluhan pada filter/periode terpilih untuk diunduh.');
            return false;
        }

        const ext = format === 'pdf' ? 'pdf' : 'xlsx';
        const periodSlug = dataset.periodSlug || 'Semua-Periode';
        const filename = `Data-Mentah-Keluhan-PTLRS-${periodSlug}.${ext}`;
        const printedAt = dataset.reportDateWib || formatWibNow();

        if (ext === 'xlsx') {
            const XLSX = window.XLSX;
            if (!XLSX) {
                notifyToast('Library SheetJS (XLSX) belum tersedia.');
                return false;
            }
            const wb = XLSX.utils.book_new();
            const aoa = [
                ['PT LEN RAILWAY SYSTEMS — DATA MENTAH KELUHAN PELANGGAN'],
                ['Kode Formulir', FORM_CODE, 'Tanggal Cetak', printedAt],
                ['Filter Status', dataset.statusLabel || 'Semua Status', 'Filter Kategori', dataset.categoryLabel || 'Semua Kategori', 'Kata Kunci', dataset.searchQuery || '-'],
                ['Rentang Periode', dataset.periodLabel || 'Semua Periode', 'Filter Tanggal', dataset.dateRangeLabel || '-'],
                ['Total Tiket Keluhan', dataset.rows.length],
                [],
                [
                    'No', 'ID Tiket', 'Waktu Masuk', 'Waktu Diproses', 'Waktu Selesai',
                    'Kode Proyek', 'Nama Proyek', 'Nama Pelapor', 'Kontak Pelapor',
                    'Kategori', 'Urgensi', 'Status', 'Target SLA (Jam)', 'Status SLA',
                    'Judul Keluhan', 'Deskripsi Keluhan', 'PIC Penanganan',
                    'Akar Masalah (RCA)', 'Langkah Perbaikan (CAPA)', 'Lampiran'
                ],
                ...dataset.rows.map(r => [
                    r.no, r.ticketId, r.createdAt, r.inProgressAt, r.resolvedAt,
                    r.projectCode, r.projectName, r.reporterName, r.reporterContact,
                    r.category, r.urgency, r.status, r.slaHours, r.slaStatus,
                    r.title, r.description, r.pic, r.rca, r.capa, r.attachment
                ])
            ];
            const ws = XLSX.utils.aoa_to_sheet(aoa);
            autoFitCols(ws, aoa);
            XLSX.utils.book_append_sheet(wb, ws, 'Data Mentah Keluhan');

            if (writeXlsxFile(wb, filename)) {
                recordAudit('Ekspor Data Mentah Keluhan (Excel)', 'COMPLAINT_RAW', `Ekspor ${filename} (${dataset.rows.length} keluhan)`);
                notifyToast(`File Excel ${filename} berhasil diunduh.`);
                return filename;
            }
            return false;
        }

        const doc = createPdf('landscape');
        if (!doc) return false;

        let curY = drawOfficialPdfHeader(doc, 'DATA MENTAH KELUHAN PELANGGAN (HANYA KELUHAN)', [
            `Status: ${dataset.statusLabel || 'Semua'}   |   Kategori: ${dataset.categoryLabel || 'Semua'}   |   Kata Kunci: ${dataset.searchQuery || '-'}`,
            `Periode: ${dataset.periodLabel || '-'}   |   Filter Tanggal: ${dataset.dateRangeLabel || '-'}   |   Total Tiket: ${dataset.rows.length}`
        ]);

        drawAutoTable(doc, {
            startY: curY,
            head: [['Total Tiket Keluhan', 'Baru Masuk (Open)', 'Diproses (In Progress)', 'Selesai (Resolved)', 'Kepatuhan SLA']],
            body: [[
                String(dataset.rows.length),
                String(dataset.kpi.openCount),
                String(dataset.kpi.inProgressCount),
                String(dataset.kpi.resolvedCount),
                dataset.kpi.csiDisplay
            ]],
            theme: 'grid',
            styles: { fontSize: 8.2, cellPadding: 2.2, halign: 'center' },
            headStyles: { fillColor: [180, 83, 9], textColor: 255, fontStyle: 'bold' },
            margin: { left: 10, right: 10 }
        });

        curY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : curY) + 5;
        drawAutoTable(doc, {
            startY: curY,
            head: [['No', 'ID Tiket', 'Waktu Masuk', 'Proyek & Pelapor', 'Kategori', 'Urgensi', 'Status', 'SLA', 'PIC', 'Keluhan', 'RCA & CAPA']],
            body: dataset.rows.map(r => [
                String(r.no),
                r.ticketId,
                r.createdAtShort,
                `${r.projectName}\n(${r.reporterName})`,
                r.category,
                r.urgency,
                r.status,
                r.slaStatus,
                r.pic,
                `${r.title}${r.description && r.description !== '-' && r.description !== r.title ? `\n${r.description}` : ''}`,
                `RCA: ${r.rca}\nCAPA: ${r.capa}`
            ]),
            theme: 'striped',
            styles: { fontSize: 7.0, cellPadding: 1.8, overflow: 'linebreak' },
            headStyles: { fillColor: [0, 59, 115], textColor: 255, fontStyle: 'bold' },
            columnStyles: {
                0: { cellWidth: 8, halign: 'center' },
                1: { cellWidth: 22 },
                5: { cellWidth: 14, halign: 'center' },
                6: { cellWidth: 18, halign: 'center' },
                9: { cellWidth: 44 },
                10: { cellWidth: 46 }
            },
            margin: { left: 10, right: 10 }
        });

        finalizePdfWithFooters(doc, printedAt, filename);
        recordAudit('Ekspor Data Mentah Keluhan (PDF)', 'COMPLAINT_RAW', `Ekspor ${filename} (${dataset.rows.length} keluhan)`);
        notifyToast(`Dokumen PDF ${filename} berhasil diunduh.`);
        return filename;
    }

    /**
     * =========================================================================
     * 5. DROPDOWN TOGGLER UNTUK TOMBOL "UNDUH SUMMARY"
     * =========================================================================
     */
    function closeAllSummaryDropdowns(exceptId) {
        document.querySelectorAll('[data-summary-dropdown-menu]').forEach(menu => {
            if (!exceptId || menu.id !== exceptId) {
                menu.classList.add('hidden');
            }
        });
        document.querySelectorAll('[data-summary-dropdown-trigger]').forEach(btn => {
            const targetId = btn.getAttribute('aria-controls');
            if (!exceptId || targetId !== exceptId) {
                btn.setAttribute('aria-expanded', 'false');
            }
        });
    }

    window.toggleSummaryDropdown = function (menuId, event) {
        if (event && typeof event.stopPropagation === 'function') {
            event.stopPropagation();
        }
        const menu = document.getElementById(menuId);
        if (!menu) return;
        const isHidden = menu.classList.contains('hidden');
        closeAllSummaryDropdowns(menuId);
        menu.classList.toggle('hidden', !isHidden);
        const trigger = document.querySelector(`[aria-controls="${menuId}"]`);
        if (trigger) {
            trigger.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
        }
    };

    document.addEventListener('click', (e) => {
        if (!e.target || !e.target.closest('[data-summary-dropdown-root]')) {
            closeAllSummaryDropdowns();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllSummaryDropdowns();
        }
    });

    window.LrsReportExporter = {
        exportExecutiveSummary: function (format) {
            closeAllSummaryDropdowns();
            return exportExecutiveSummary(format);
        },
        exportSurveysRecap: function (format) {
            closeAllSummaryDropdowns();
            return exportSurveysRecap(format);
        },
        exportCsiMatrix: function (format) {
            closeAllSummaryDropdowns();
            return exportCsiMatrix(format);
        },
        exportModalReportPdf,
        exportRawSurveys,
        exportRawComplaints,
        isWithinSelectedPeriod,
        isWithinDateRange,
        formatPeriodLabel: LrsPeriodFilter.formatPeriodLabel,
        formatPeriodFilenameSlug: LrsPeriodFilter.formatPeriodFilenameSlug
    };
})();
