<?php

namespace Tests\Feature;

use Tests\TestCase;

class ClientPortalTest extends TestCase
{
    public function test_short_qr_code_redirects_to_the_gateway_with_only_the_code(): void
    {
        $response = $this->get(route('client.qr.short', ['code' => 'AbC123xy']));

        $response->assertRedirect(route('portal.gateway', ['short_code' => 'AbC123xy']));
    }

    public function test_short_qr_code_preserves_expiry_fallback_context(): void
    {
        $response = $this->get('/q/AbC123xy?qr_id=QR-123&exp=1780000000000');

        $response->assertRedirect(route('portal.gateway', [
            'short_code' => 'AbC123xy',
            'qr_id' => 'QR-123',
            'exp' => '1780000000000',
        ]));
    }

    public function test_legacy_qr_route_redirects_to_the_gateway(): void
    {
        $response = $this->get('/qr/AbC123xy?visit=VST-001');

        $response->assertRedirect(route('portal.gateway', [
            'short_code' => 'AbC123xy',
            'visit' => 'VST-001',
        ]));
    }

    public function test_short_qr_code_rejects_codes_outside_the_route_constraint(): void
    {
        $response = $this->get('/q/a!');

        $response->assertNotFound();
    }

    public function test_general_identity_fields_have_unique_ids_and_matching_labels(): void
    {
        $response = $this->get(route('survey.index', ['mode' => 'general']));

        $response->assertOk();
        $content = $response->getContent();
        $fields = [
            'general-respondent-name' => 'Nama (Opsional)',
            'general-client-institution' => 'Nama Instansi / Perusahaan (Opsional)',
            'general-project-name' => 'Bagian (Opsional)',
            'general-respondent-position' => 'Jabatan (Opsional)',
            'general-respondent-phone' => 'No. Telepon (Opsional)',
        ];

        foreach ($fields as $fieldId => $label) {
            $inputPattern = '/<input\b(?=[^>]*\bid="'.preg_quote($fieldId, '/').'")[^>]*>/';
            $labelPattern = '/<label\b(?=[^>]*\bfor="'.preg_quote($fieldId, '/').'")[^>]*>\s*'
                .preg_quote($label, '/')
                .'\s*<\/label>\s*<input\b(?=[^>]*\bid="'.preg_quote($fieldId, '/').'")/';

            $this->assertSame(1, preg_match_all($inputPattern, $content));
            $this->assertMatchesRegularExpression($labelPattern, $content);
        }

        $this->assertMatchesRegularExpression(
            '/<input\b(?=[^>]*\btype="tel")(?=[^>]*\bid="general-respondent-phone")[^>]*>/',
            $content
        );
    }

    public function test_circuit_background_is_rendered_on_all_non_admin_pages_and_excluded_from_admin_pages(): void
    {
        foreach ([
            route('portal.gateway'),
            route('survey.index'),
            route('complaint.create'),
            route('verify'),
        ] as $publicUrl) {
            $response = $this->get($publicUrl);
            $response->assertStatus(200);
            $response->assertSee('kawan-circuit-canvas', false);
            $response->assertSee('kawan-surge-primary', false);
        }

        foreach ([
            route('admin.dashboard'),
            route('admin.forgot-password'),
        ] as $adminUrl) {
            $response = $this->get($adminUrl);
            $response->assertStatus(200);
            $response->assertDontSee('kawan-circuit-canvas', false);
            $response->assertDontSee('kawan-surge-primary', false);
        }

        // Halaman /admin/login secara khusus menggunakan ulang <x-kawan-ambient-bg />
        $loginResponse = $this->get(route('admin.login'));
        $loginResponse->assertStatus(200);
        $loginResponse->assertSee('kawan-circuit-canvas', false);
    }
}
