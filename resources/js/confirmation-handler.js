/**
 * PT Len Railway Systems — Modular Confirmation Screen Handler (KAWAN LRS)
 * Menangani layar konfirmasi terpadu untuk Survei Kepuasan & Keluhan / Pengaduan.
 * Sumber teks terpusat berasal dari config/kawan_confirmation.php (window.KAWAN_CONFIRMATION_I18N).
 */
(function () {
    'use strict';

    if (window.__lrs_confirmation_handler_initialized) return;
    window.__lrs_confirmation_handler_initialized = true;

    let lastSurveyDetail = null;
    let lastComplaintDetail = null;
    let isConfirmationActive = false;

    function getActiveLang() {
        const pill = document.getElementById('lang-switcher-pill');
        if (pill && pill.dataset.activeLang) {
            return pill.dataset.activeLang === 'en' ? 'en' : 'id';
        }
        try {
            if (localStorage.getItem('lrs_client_lang') === 'en') return 'en';
        } catch (e) {}
        return document.documentElement?.dataset?.serverLocale === 'en' ? 'en' : 'id';
    }

    function getCopy(lang) {
        const i18n = window.KAWAN_CONFIRMATION_I18N || {};
        return i18n[lang] || i18n.id || {};
    }

    function resolveNestedKey(obj, path) {
        return String(path || '').split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
    }

    /**
     * Format tanggal, bulan, tahun & waktu WIB (Asia/Jakarta).
     * ID: "08 Desember 2026 • 11.26 WIB"
     * EN: "08 December 2026 • 11:26 WIB"
     */
    window.formatKawanWibDateTime = function (timestamp, lang) {
        const locale = lang === 'en' ? 'en-GB' : 'id-ID';
        const dateObj = timestamp ? new Date(timestamp) : new Date();
        const safeDate = Number.isNaN(dateObj.getTime()) ? new Date() : dateObj;

        try {
            const parts = new Intl.DateTimeFormat(locale, {
                timeZone: 'Asia/Jakarta',
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            }).formatToParts(safeDate);

            const pick = (type) => parts.find(p => p.type === type)?.value || '';
            const day = pick('day');
            const month = pick('month');
            const year = pick('year');
            const hour = pick('hour');
            const minute = pick('minute');
            const sep = lang === 'en' ? ':' : '.';

            return `${day} ${month} ${year} • ${hour}${sep}${minute} WIB`;
        } catch (e) {
            return safeDate.toLocaleString(locale);
        }
    };

    function buildGatewayHomeHref() {
        const params = new URLSearchParams(window.location.search);
        params.delete('auto_category');
        const qs = params.toString();
        return '/' + (qs ? `?${qs}` : '');
    }

    function updateConfirmationHomeLinks() {
        const href = buildGatewayHomeHref();
        document.querySelectorAll('[data-kawan-home-link="true"]').forEach(link => {
            link.setAttribute('href', href);
        });
    }

    function setHeaderCleanConfirmationMode(active) {
        isConfirmationActive = Boolean(active);
        const copy = getCopy(getActiveLang());
        const backBtn = document.getElementById('btn-back-gateway');
        const portalBadge = document.getElementById('txt-portal-badge');
        const complaintBadge = document.getElementById('txt-complaint-header-badge');
        const portalSub = document.getElementById('txt-portal-subtitle');
        const complaintSub = document.getElementById('txt-complaint-header-subtitle');
        const surveyHeroBanner = document.getElementById('survey-portal-hero-banner');
        const complaintHeroBanner = document.getElementById('complaint-hero-banner');
        const qrLockBanner = document.getElementById('qr-category-lock-banner');
        const generalCard = document.getElementById('general-mode-identity-card');
        const globalFooter = document.querySelector('footer[role="contentinfo"]');

        if (backBtn) backBtn.classList.toggle('hidden', isConfirmationActive);
        if (portalBadge) portalBadge.classList.toggle('hidden', isConfirmationActive);
        if (complaintBadge) complaintBadge.classList.toggle('hidden', isConfirmationActive);
        if (surveyHeroBanner) surveyHeroBanner.classList.toggle('hidden', isConfirmationActive);
        if (complaintHeroBanner) complaintHeroBanner.classList.toggle('hidden', isConfirmationActive);
        if (globalFooter) globalFooter.classList.toggle('hidden', isConfirmationActive);

        [portalSub, complaintSub].forEach(subEl => {
            if (!subEl) return;
            if (isConfirmationActive) {
                if (subEl.dataset.originalSubtitle === undefined) {
                    subEl.dataset.originalSubtitle = subEl.textContent.trim();
                    subEl.dataset.hadHiddenClass = subEl.classList.contains('hidden') ? '1' : '0';
                }
                subEl.textContent = copy?.header?.subtitle || 'KAWAN LRS';
                subEl.classList.remove('hidden');
            } else if (subEl.dataset.originalSubtitle !== undefined) {
                subEl.textContent = subEl.dataset.originalSubtitle;
                if (subEl.dataset.hadHiddenClass === '1') {
                    subEl.classList.add('hidden');
                }
            }
        });

        if (isConfirmationActive) {
            if (qrLockBanner) {
                qrLockBanner.dataset.wasVisible = !qrLockBanner.classList.contains('hidden') ? '1' : '0';
                qrLockBanner.classList.add('hidden');
                qrLockBanner.classList.remove('flex');
            }
            if (generalCard) {
                generalCard.dataset.wasVisible = !generalCard.classList.contains('hidden') ? '1' : '0';
                generalCard.classList.add('hidden');
            }
        } else {
            if (qrLockBanner && qrLockBanner.dataset.wasVisible === '1') {
                qrLockBanner.classList.remove('hidden');
                qrLockBanner.classList.add('flex');
            }
            if (generalCard && generalCard.dataset.wasVisible === '1') {
                generalCard.classList.remove('hidden');
            }
        }
    }

    function resolveSurveyProjectName(detail, copy) {
        const raw = String(detail?.organization || '').trim();
        const isGeneral = detail?.isGeneral
            || detail?.surveySource === 'general'
            || !raw
            || raw === 'Survei Umum (Non-Kontrak)';
        if (isGeneral && (!raw || raw === 'Survei Umum (Non-Kontrak)')) {
            return copy?.survey?.general_project_fallback || 'Layanan Umum PT Len Railway Systems';
        }
        return raw || (copy?.survey?.general_project_fallback || 'Layanan Umum PT Len Railway Systems');
    }

    function resolveSurveyCategoryDisplay(detail, copy) {
        const surveyCopy = copy?.survey || {};
        const catId = String(detail?.categoryId || '').trim().toUpperCase();
        const rawCat = (catId && surveyCopy.categories?.[catId])
            ? surveyCopy.categories[catId]
            : (detail?.serviceCategory || surveyCopy.categories?.A || '-');
        const baseCat = (catId && rawCat !== '-' && !String(rawCat).toUpperCase().startsWith(`${catId}.`))
            ? `${catId}. ${rawCat}`
            : rawCat;
        const indCount = Number(detail?.indicatorCount || 0);
        const unit = surveyCopy.indicator_unit || 'Indikator';
        return indCount > 0 ? `${baseCat} (${indCount} ${unit})` : baseCat;
    }

    function renderSurveyConfirmation(detail) {
        const lang = getActiveLang();
        const copy = getCopy(lang);
        const timeEl = document.getElementById('confirm-survey-received-at');
        const projEl = document.getElementById('confirm-survey-project');
        const catEl = document.getElementById('confirm-survey-category');

        if (timeEl) timeEl.textContent = window.formatKawanWibDateTime(detail?.submittedAt, lang);
        if (projEl) projEl.textContent = resolveSurveyProjectName(detail, copy);
        if (catEl) catEl.textContent = resolveSurveyCategoryDisplay(detail, copy);
    }

    function renderComplaintConfirmation(detail) {
        const lang = getActiveLang();
        const copy = getCopy(lang);
        const timeEl = document.getElementById('confirm-complaint-received-at');
        const projEl = document.getElementById('confirm-complaint-project');
        const catEl = document.getElementById('confirm-complaint-category');

        if (timeEl) timeEl.textContent = window.formatKawanWibDateTime(detail?.submittedAt, lang);
        if (projEl) {
            const proj = String(detail?.projectName || '').trim();
            projEl.textContent = (!proj || proj === '-')
                ? (copy?.complaint?.general_project_fallback || 'Layanan Umum PT Len Railway Systems')
                : proj;
        }
        if (catEl) {
            catEl.textContent = detail?.categoryLabel || '-';
        }
    }

    function applyConfirmationTexts() {
        const lang = getActiveLang();
        const copy = getCopy(lang);

        document.querySelectorAll('[data-confirm-text]').forEach(el => {
            const value = resolveNestedKey(copy, el.dataset.confirmText);
            if (typeof value === 'string' && value !== '') {
                el.textContent = value;
            }
        });

        document.querySelectorAll('[data-confirm-href]').forEach(el => {
            const value = resolveNestedKey(copy, el.dataset.confirmHref);
            if (typeof value === 'string' && value !== '') {
                el.setAttribute('href', value);
            }
        });

        updateConfirmationHomeLinks();

        if (isConfirmationActive) {
            const portalSub = document.getElementById('txt-portal-subtitle');
            const complaintSub = document.getElementById('txt-complaint-header-subtitle');
            if (portalSub) portalSub.textContent = copy?.header?.subtitle || 'KAWAN LRS';
            if (complaintSub) complaintSub.textContent = copy?.header?.subtitle || 'KAWAN LRS';
        }

        if (lastSurveyDetail) renderSurveyConfirmation(lastSurveyDetail);
        if (lastComplaintDetail) renderComplaintConfirmation(lastComplaintDetail);
    }

    window.addEventListener('lrs:survey-submitted', function (event) {
        lastSurveyDetail = event.detail || {};

        const step1 = document.getElementById('survey-step-1-category');
        const step2 = document.getElementById('survey-step-2-form');
        const successContainer = document.getElementById('survey-success-container');

        if (step1) step1.classList.add('hidden');
        if (step2) step2.classList.add('hidden');
        if (successContainer) successContainer.classList.remove('hidden');

        setHeaderCleanConfirmationMode(true);
        applyConfirmationTexts();
        renderSurveyConfirmation(lastSurveyDetail);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('lrs:complaint-submitted', function (event) {
        lastComplaintDetail = event.detail || {};

        const panelSubmit = document.getElementById('panel-submit-complaint');
        const panelTrack = document.getElementById('panel-track-ticket');
        const successContainer = document.getElementById('complaint-success-container');

        if (panelSubmit) panelSubmit.classList.add('hidden');
        if (panelTrack) panelTrack.classList.add('hidden');
        if (successContainer) successContainer.classList.remove('hidden');

        setHeaderCleanConfirmationMode(true);
        applyConfirmationTexts();
        renderComplaintConfirmation(lastComplaintDetail);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('lrs:confirmation-reset', function () {
        setHeaderCleanConfirmationMode(false);
    });

    window.addEventListener('lrs:lang-changed', applyConfirmationTexts);
    document.addEventListener('DOMContentLoaded', applyConfirmationTexts);
})();
