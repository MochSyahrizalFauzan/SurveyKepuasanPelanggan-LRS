<?php

namespace Tests\Feature;

use Tests\TestCase;

class RbacPrototypeTest extends TestCase
{
    public function test_public_pages_remain_zero_login_and_do_not_load_rbac_bundle(): void
    {
        foreach (['/', '/survei', '/keluhan'] as $uri) {
            $response = $this->get($uri);

            $response->assertStatus(200);
            $response->assertDontSee('kawan-rbac-login-gate', false);
            $response->assertDontSee('rbacController', false);
            $response->assertDontSee('loginPageController', false);
        }
    }

    public function test_login_redirects_to_admin_login_and_renders_full_page_minimalist_ui(): void
    {
        $this->get('/login')->assertRedirect('/admin/login');

        $response = $this->get('/admin/login');

        $response->assertStatus(200);
        $response->assertSee('kawan-circuit-canvas', false);
        $response->assertSee('admin-login-form', false);
        $response->assertSee('admin-login-email', false);
        $response->assertSee('admin-login-password', false);
        $response->assertSee('admin-login-toggle-password', false);
        $response->assertSee('admin-login-help-btn', false);
        $response->assertSee(config('auth_ui.eyebrow'));
        $response->assertSee(config('auth_ui.brand_title'));
        $response->assertSee(config('auth_ui.fields.submit_label'));
        $response->assertSee('kawan-light-rail', false);
        $response->assertSee('https://lrs.co.id/about-us/smap', false);
        $response->assertSee('superadmin@lrs.co.id', false);
        $response->assertSee('qa@lrs.co.id', false);
        $response->assertSee('pic@lrs.co.id', false);
        $response->assertSee('viewer@lrs.co.id', false);
        $response->assertDontSee('kawan-rbac-login-gate', false);
    }

    public function test_admin_page_renders_early_guard_access_panel_and_no_popup_login_gate(): void
    {
        $response = $this->get('/admin');

        $response->assertStatus(200);
        $response->assertDontSee('kawan-rbac-login-gate', false);
        $response->assertSee("localStorage.getItem('kawan_rbac_session')", false);
        $response->assertSee('tab-btn-akses-akun', false);
        $response->assertSee('section-access', false);
        $response->assertSee('tab-btn-surveys-csi', false);
        $response->assertSee('kawan-rbac-user-modal', false);
        $response->assertSee('kawan-rbac-override-modal', false);
        $response->assertSee('kawan-rbac-role-modal', false);
        $response->assertSee('kawan-rbac-access-denied', false);
    }
}
