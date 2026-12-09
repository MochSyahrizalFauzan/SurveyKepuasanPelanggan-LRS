/**
 * KAWAN LRS — Controller Halaman Login Penuh (/admin/login)
 * Menggunakan ulang rbacStorage.js & rbacService.js (zero duplikasi logika RBAC).
 */

import { DEMO_ACCOUNTS_QUICK_FILL } from './config.js';
import { ensureRbacSeeded } from './rbacStorage.js';
import { getActiveContext, login } from './rbacService.js';

function getRedirectTarget() {
    try {
        const params = new URLSearchParams(window.location.search);
        const redir = params.get('redirect') || '';
        const hash = redir.startsWith('#') ? redir : '';
        return `/admin${hash}`;
    } catch (_) {
        return '/admin';
    }
}

function showError(message) {
    const errEl = document.getElementById('admin-login-error');
    if (!errEl) return;
    if (!message) {
        errEl.classList.add('hidden');
        errEl.textContent = '';
    } else {
        errEl.textContent = message;
        errEl.classList.remove('hidden');
    }
}

function setSubmitting(isSubmitting) {
    const btn = document.getElementById('admin-login-submit');
    const spinner = document.getElementById('admin-login-spinner');
    const text = document.getElementById('admin-login-submit-text');
    const arrow = document.getElementById('admin-login-arrow');

    if (btn) btn.disabled = isSubmitting;
    if (spinner) spinner.classList.toggle('hidden', !isSubmitting);
    if (arrow) arrow.classList.toggle('hidden', isSubmitting);
    if (text) text.textContent = isSubmitting ? 'Memverifikasi...' : 'Masuk ke Dashboard';
}

function pulseInputs() {
    ['admin-login-email', 'admin-login-password'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.add('kawan-input-pulse');
        window.setTimeout(() => el.classList.remove('kawan-input-pulse'), 320);
    });
}

const KawanAdminLogin = {
    quickFill(email) {
        ensureRbacSeeded();
        const acc = DEMO_ACCOUNTS_QUICK_FILL.find((a) => a.email === email);
        if (!acc) return;

        const emailEl = document.getElementById('admin-login-email');
        const passEl = document.getElementById('admin-login-password');
        if (emailEl) emailEl.value = acc.email;
        if (passEl) passEl.value = acc.demoPassword;

        // Tandai chip aktif
        document.querySelectorAll('[data-demo-chip]').forEach((chip) => {
            const active = chip.getAttribute('data-demo-chip') === email;
            chip.classList.toggle('border-[#2E3192]', active);
            chip.classList.toggle('bg-[#2E3192]/5', active);
            chip.classList.toggle('text-[#2E3192]', active);
        });

        showError('');
        pulseInputs();
    },

    togglePassword() {
        const passEl = document.getElementById('admin-login-password');
        const eyeOpen = document.getElementById('admin-login-eye-open');
        const eyeClosed = document.getElementById('admin-login-eye-closed');
        if (!passEl) return;

        const isHidden = passEl.type === 'password';
        passEl.type = isHidden ? 'text' : 'password';
        if (eyeOpen) eyeOpen.classList.toggle('hidden', isHidden);
        if (eyeClosed) eyeClosed.classList.toggle('hidden', !isHidden);
    },

    toggleHelp() {
        const note = document.getElementById('admin-login-help-note');
        if (note) note.classList.toggle('hidden');
    },

    submit(event) {
        event.preventDefault();
        showError('');
        setSubmitting(true);

        const email = document.getElementById('admin-login-email')?.value || '';
        const password = document.getElementById('admin-login-password')?.value || '';

        window.setTimeout(() => {
            try {
                login(email, password);
                window.location.replace(getRedirectTarget());
            } catch (err) {
                setSubmitting(false);
                showError(err?.message || 'Gagal masuk. Periksa email dan kata sandi Anda.');
            }
        }, 140);
    },
};

if (typeof window !== 'undefined') {
    window.KawanAdminLogin = KawanAdminLogin;
    ensureRbacSeeded();

    // Auto-redirect bila sesi sudah aktif & valid
    const ctx = getActiveContext();
    if (ctx.authenticated) {
        window.location.replace(getRedirectTarget());
    }
}
