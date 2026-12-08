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
}
