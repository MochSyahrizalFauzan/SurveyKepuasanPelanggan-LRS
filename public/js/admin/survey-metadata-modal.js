/**
 * PT Len Railway Systems — Modular Survey Respondent Metadata Editor
 * Mengelola buka, pre-fill, validasi, simpan ke localStorage ('lrs_survey_data'),
 * serta sinkronisasi real-time tabel Rekap Responden, Counter, dan CSI Engine.
 */
(function () {
    'use strict';

    const CATEGORY_NAMES = {
        A: 'Layanan & Dukungan',
        B: 'Pelaksanaan Proyek',
        C: 'Masa Pemeliharaan'
    };

    const MIN_REASON_LENGTH = 5;

    const modalState = {
        targetIndex: -1,
        targetReferenceNo: null,
        originalCategoryId: 'A',
        isOpen: false,
        hideTimer: null
    };

    function getElements() {
        return {
            modal: document.getElementById('editSurveyMetadataModal'),
            panel: document.getElementById('edit-metadata-modal-panel'),
            form: document.getElementById('form-edit-survey-metadata'),
            refBadge: document.getElementById('edit-meta-ref-badge'),
            projectSelect: document.getElementById('edit-meta-project'),
            clientInput: document.getElementById('edit-meta-client'),
            clientErr: document.getElementById('err-edit-meta-client'),
            clientRoleInput: document.getElementById('edit-meta-client-role'),
            categorySelect: document.getElementById('edit-meta-category'),
            categoryDisplay: document.getElementById('edit-meta-category-display'),
            categoryLabel: document.getElementById('edit-meta-category-label'),
            personnelInput: document.getElementById('edit-meta-personnel'),
            personnelList: document.getElementById('edit-meta-personnel-list'),
            personnelErr: document.getElementById('err-edit-meta-personnel'),
            changeReasonTextarea: document.getElementById('edit-meta-change-reason'),
            changeReasonErr: document.getElementById('err-edit-meta-change-reason'),
            reasonStatus: document.getElementById('edit-meta-reason-status'),
            reasonCounter: document.getElementById('edit-meta-reason-counter'),
            saveBtn: document.getElementById('btn-save-edit-metadata')
        };
    }

    function readStorageArray(key) {
        try {
            const parsed = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function isGeneralSurveyItem(item) {
        if (!item) return false;
        return item.survey_source === 'general' || item.project_code === 'GENERAL';
    }

    function populateProjectOptions(projectSelect, currentSurvey) {
        if (!projectSelect) return;

        const projects = readStorageArray('lrs_projects_data');
        const surveys = readStorageArray('lrs_survey_data');
        const seen = new Set();

        while (projectSelect.firstChild) {
            projectSelect.removeChild(projectSelect.firstChild);
        }

        const generalOpt = new Option('Survei Umum (Non-Kontrak)', 'GENERAL');
        projectSelect.add(generalOpt);

        const addUniqueProject = (name) => {
            const clean = String(name || '').trim();
            if (!clean || clean === 'Survei Umum (Non-Kontrak)') return;
            const key = clean.toLowerCase();
            if (seen.has(key)) return;
            seen.add(key);
            projectSelect.add(new Option(clean, clean));
        };

        projects.forEach(p => addUniqueProject(p.name));
        surveys.forEach(s => {
            if (!isGeneralSurveyItem(s)) {
                addUniqueProject(s.project_name);
            }
        });

        if (isGeneralSurveyItem(currentSurvey)) {
            projectSelect.value = 'GENERAL';
        } else {
            const curName = String(currentSurvey.project_name || '').trim();
            if (curName) addUniqueProject(curName);
            projectSelect.value = curName || 'GENERAL';
        }
    }

    function populatePersonnelDatalist(datalistEl, currentPersonnel) {
        if (!datalistEl) return;

        while (datalistEl.firstChild) {
            datalistEl.removeChild(datalistEl.firstChild);
        }

        const personnelList = readStorageArray('lrs_personnel_data');
        const surveys = readStorageArray('lrs_survey_data');
        const seen = new Set();

        const appendOpt = (name) => {
            const clean = String(name || '').trim();
            if (!clean) return;
            const key = clean.toLowerCase();
            if (seen.has(key)) return;
            seen.add(key);
            const opt = document.createElement('option');
            opt.value = clean;
            datalistEl.appendChild(opt);
        };

        personnelList.forEach(p => appendOpt(p.name));
        surveys.forEach(s => appendOpt(s.accompanying_personnel));
        appendOpt(currentPersonnel);
    }

    function toggleFieldError(errEl, inputEl, hasError) {
        if (errEl) errEl.classList.toggle('hidden', !hasError);
        if (inputEl) {
            inputEl.classList.toggle('border-rose-400', hasError);
            inputEl.classList.toggle('bg-rose-50/40', hasError);
        }
    }

    function updateReasonValidationUI(showErrorWhenInvalid) {
        const els = getElements();
        const rawVal = String(els.changeReasonTextarea?.value || '');
        const trimmedLen = rawVal.trim().length;
        const isValid = trimmedLen >= MIN_REASON_LENGTH;

        if (els.reasonCounter) {
            els.reasonCounter.textContent = `${rawVal.length} / 500`;
        }

        if (els.saveBtn) {
            els.saveBtn.disabled = !isValid;
        }

        if (els.reasonStatus) {
            if (isValid) {
                els.reasonStatus.textContent = 'Alasan valid untuk audit trail';
                els.reasonStatus.className = 'text-[11px] font-bold text-emerald-600';
            } else {
                const remain = MIN_REASON_LENGTH - trimmedLen;
                els.reasonStatus.textContent = `Kurang ${remain} karakter lagi (min. ${MIN_REASON_LENGTH})`;
                els.reasonStatus.className = 'text-[11px] font-semibold text-slate-400';
            }
        }

        if (els.changeReasonErr) {
            const shouldShowErr = Boolean(showErrorWhenInvalid && !isValid);
            toggleFieldError(els.changeReasonErr, els.changeReasonTextarea, shouldShowErr);
            if (els.reasonStatus) {
                els.reasonStatus.classList.toggle('hidden', shouldShowErr);
            }
        }

        return isValid;
    }

    function openModal(identifier) {
        const surveys = readStorageArray('lrs_survey_data');
        let idx = -1;
        let survey = null;

        if (typeof identifier === 'number' && surveys[identifier]) {
            idx = identifier;
            survey = surveys[identifier];
        } else {
            idx = surveys.findIndex(s => s.reference_no === String(identifier));
            if (idx >= 0) survey = surveys[idx];
        }

        if (!survey) return;

        const els = getElements();
        if (!els.modal || !els.panel) return;

        if (modalState.hideTimer) {
            clearTimeout(modalState.hideTimer);
            modalState.hideTimer = null;
        }

        modalState.targetIndex = idx;
        modalState.targetReferenceNo = survey.reference_no || null;
        modalState.originalCategoryId = String(survey.category_id || 'B').toUpperCase();
        modalState.isOpen = true;

        if (els.refBadge) {
            els.refBadge.textContent = survey.reference_no || `SRV-${String(idx + 1).padStart(4, '0')}`;
        }

        populateProjectOptions(els.projectSelect, survey);
        populatePersonnelDatalist(els.personnelList, survey.accompanying_personnel);

        if (els.clientInput) els.clientInput.value = survey.client_name || survey.respondent_id || '';
        if (els.clientRoleInput) els.clientRoleInput.value = survey.client_role || '';
        if (els.categorySelect) els.categorySelect.value = modalState.originalCategoryId;
        if (els.categoryLabel) {
            const catId = modalState.originalCategoryId;
            els.categoryLabel.textContent = `Kategori ${catId} · ${CATEGORY_NAMES[catId] || catId}`;
        }
        if (els.personnelInput) {
            els.personnelInput.value = survey.accompanying_personnel
                || (isGeneralSurveyItem(survey) ? 'Layanan Umum LRS' : 'Ir. Dwi Suryanto, S.T.');
        }
        if (els.changeReasonTextarea) {
            els.changeReasonTextarea.value = '';
        }

        toggleFieldError(els.clientErr, els.clientInput, false);
        toggleFieldError(els.personnelErr, els.personnelInput, false);
        updateReasonValidationUI(false);

        els.modal.classList.remove('hidden');
        els.modal.classList.add('flex');
        document.body.style.overflow = 'hidden';

        requestAnimationFrame(() => {
            els.modal.classList.remove('opacity-0');
            els.panel.classList.remove('translate-y-4', 'sm:scale-95');
            els.panel.classList.add('translate-y-0', 'sm:scale-100');
            if (els.projectSelect) els.projectSelect.focus();
        });
    }

    function closeModal() {
        const els = getElements();
        if (!els.modal || !els.panel || !modalState.isOpen) return;

        modalState.isOpen = false;
        els.modal.classList.add('opacity-0');
        els.panel.classList.remove('translate-y-0', 'sm:scale-100');
        els.panel.classList.add('translate-y-4', 'sm:scale-95');
        document.body.style.overflow = '';

        modalState.hideTimer = setTimeout(() => {
            if (!modalState.isOpen && els.modal) {
                els.modal.classList.add('hidden');
                els.modal.classList.remove('flex');
            }
        }, 200);
    }

    function saveMetadataChanges(event) {
        if (event) event.preventDefault();
        if (window.LrsAuth && !window.LrsAuth.assertPermission('surveys.edit_metadata')) return;

        const els = getElements();
        const clientVal = String(els.clientInput?.value || '').trim();
        const clientRoleVal = String(els.clientRoleInput?.value || '').trim();
        const projectVal = String(els.projectSelect?.value || 'GENERAL').trim();
        const categoryVal = String(modalState.originalCategoryId || 'B').trim().toUpperCase();
        const personnelVal = String(els.personnelInput?.value || '').trim();
        const reasonVal = String(els.changeReasonTextarea?.value || '').trim();

        const hasClientErr = !clientVal;
        const hasPersonnelErr = !personnelVal;
        const hasReasonErr = reasonVal.length < MIN_REASON_LENGTH;

        toggleFieldError(els.clientErr, els.clientInput, hasClientErr);
        toggleFieldError(els.personnelErr, els.personnelInput, hasPersonnelErr);
        updateReasonValidationUI(true);

        if (hasClientErr || hasPersonnelErr || hasReasonErr) {
            if (hasClientErr && els.clientInput) els.clientInput.focus();
            else if (hasPersonnelErr && els.personnelInput) els.personnelInput.focus();
            else if (hasReasonErr && els.changeReasonTextarea) els.changeReasonTextarea.focus();
            return;
        }

        const surveys = readStorageArray('lrs_survey_data');
        let idx = modalState.targetIndex;
        if (modalState.targetReferenceNo) {
            const byRefIdx = surveys.findIndex(s => s.reference_no === modalState.targetReferenceNo);
            if (byRefIdx >= 0) idx = byRefIdx;
        }

        if (idx < 0 || !surveys[idx]) {
            closeModal();
            return;
        }

        const target = surveys[idx];
        const projects = readStorageArray('lrs_projects_data');
        const categoryName = CATEGORY_NAMES[categoryVal] || target.category_name || 'Pelaksanaan Proyek';

        let newSurveySource;
        let newProjectCode;
        let newProjectName;

        if (projectVal === 'GENERAL') {
            newSurveySource = 'general';
            newProjectCode = 'GENERAL';
            newProjectName = clientRoleVal && clientRoleVal !== 'Responden Umum'
                ? `Survei Umum - ${clientRoleVal}`
                : 'Survei Umum (Non-Kontrak)';
        } else {
            const matchedProject = projects.find(p => String(p.name || '').trim().toLowerCase() === projectVal.toLowerCase());
            newSurveySource = 'contract';
            newProjectName = matchedProject ? matchedProject.name : projectVal;
            newProjectCode = matchedProject ? (matchedProject.code || '') : (target.project_code === 'GENERAL' ? '' : (target.project_code || ''));
        }

        const newClientRole = clientRoleVal || (projectVal === 'GENERAL' ? 'Responden Umum' : String(target.client_role || '').trim());

        const oldProjectName = String(target.project_name || '').trim()
            || (isGeneralSurveyItem(target) ? 'Survei Umum (Non-Kontrak)' : '');
        const oldClientName = String(target.client_name || target.respondent_id || '').trim();
        const oldClientRole = String(target.client_role || '').trim();
        const oldPersonnel = String(target.accompanying_personnel || '').trim();

        const changesList = [];
        if (oldProjectName !== newProjectName) {
            changesList.push({ field: 'Proyek Pekerjaan', old_value: oldProjectName || '-', new_value: newProjectName });
        }
        if (oldClientName !== clientVal) {
            changesList.push({ field: 'Nama Klien / Responden', old_value: oldClientName || '-', new_value: clientVal });
        }
        if (oldClientRole !== newClientRole) {
            changesList.push({ field: 'Instansi / Jabatan', old_value: oldClientRole || '-', new_value: newClientRole || '-' });
        }
        if (oldPersonnel !== personnelVal) {
            changesList.push({ field: 'Personel Pendamping', old_value: oldPersonnel || '-', new_value: personnelVal });
        }

        if (changesList.length === 0) {
            closeModal();
            if (typeof window.showAdminToast === 'function') {
                window.showAdminToast('Tidak ada perubahan data metadata yang dilakukan.');
            }
            return;
        }

        const nowIso = new Date().toISOString();
        const refNo = target.reference_no || `SRV-${String(idx + 1).padStart(4, '0')}`;

        target.reference_no = refNo;
        target.survey_source = newSurveySource;
        target.project_code = newProjectCode;
        target.project_name = newProjectName;
        target.client_name = clientVal;
        target.client_role = newClientRole;
        target.category_id = categoryVal;
        target.category_name = categoryName;
        if (Array.isArray(target.answers)) {
            target.answers.forEach(ans => {
                if (ans && typeof ans === 'object') {
                    ans.category = categoryName;
                }
            });
        }
        target.accompanying_personnel = personnelVal;
        target.metadataUpdatedAt = nowIso;

        const auditEntry = {
            id: `AUD-${Date.now()}`,
            reference_no: refNo,
            changed_at: nowIso,
            changed_by: 'Admin Portal',
            reason: reasonVal,
            changes: changesList
        };

        if (!Array.isArray(target.metadata_audit_logs)) {
            target.metadata_audit_logs = [];
        }
        target.metadata_audit_logs.push(auditEntry);

        try {
            localStorage.setItem('lrs_survey_data', JSON.stringify(surveys));
        } catch (err) {
            console.error('Gagal menyimpan pembaruan metadata responden:', err);
            return;
        }

        if (window.LrsAuditLog && typeof window.LrsAuditLog.record === 'function') {
            window.LrsAuditLog.record({
                module: 'Survei',
                action: 'Edit Metadata Responden',
                target_ref: refNo,
                reason: reasonVal,
                changes: changesList,
                timestamp: nowIso
            });
        } else {
            const globalLogs = readStorageArray('lrs_admin_audit_logs');
            globalLogs.push({
                id: auditEntry.id,
                timestamp: nowIso,
                actor: 'Admin Portal',
                module: 'Survei',
                action: 'Edit Metadata Responden',
                target_ref: refNo,
                reason: reasonVal,
                changes: changesList
            });
            try {
                localStorage.setItem('lrs_admin_audit_logs', JSON.stringify(globalLogs));
            } catch (_) {}
        }

        closeModal();

        if (typeof window.showAdminToast === 'function') {
            window.showAdminToast(`Metadata diperbarui (${changesList.length} perubahan dicatat di audit trail).`);
        }

        if (typeof window.refreshAdminSurveyViews === 'function') {
            window.refreshAdminSurveyViews();
        } else {
            if (typeof window.onSurveyFilterChange === 'function') window.onSurveyFilterChange();
            if (window.LrsCsiEngine && typeof window.LrsCsiEngine.refresh === 'function') window.LrsCsiEngine.refresh();
        }

        window.dispatchEvent(new CustomEvent('lrs:survey-metadata-updated', {
            detail: {
                reference_no: target.reference_no,
                category_id: target.category_id,
                audit_count: target.metadata_audit_logs.length
            }
        }));
    }

    function bindModalEvents() {
        const els = getElements();
        if (!els.modal || !els.form) return;

        els.form.addEventListener('submit', saveMetadataChanges);

        if (els.clientInput) {
            els.clientInput.addEventListener('input', () => {
                toggleFieldError(els.clientErr, els.clientInput, !String(els.clientInput.value || '').trim());
            });
        }

        if (els.personnelInput) {
            els.personnelInput.addEventListener('input', () => {
                toggleFieldError(els.personnelErr, els.personnelInput, !String(els.personnelInput.value || '').trim());
            });
        }

        if (els.changeReasonTextarea) {
            els.changeReasonTextarea.addEventListener('input', () => {
                updateReasonValidationUI(false);
            });
        }

        els.modal.addEventListener('click', (e) => {
            if (e.target === els.modal) {
                closeModal();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modalState.isOpen) {
                closeModal();
            }
        });
    }

    window.openEditSurveyMetadataModal = openModal;
    window.closeEditSurveyMetadataModal = closeModal;
    window.LrsSurveyMetadataModal = {
        open: openModal,
        close: closeModal
    };

    document.addEventListener('DOMContentLoaded', bindModalEvents);
})();
