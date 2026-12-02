<?php

namespace Tests\Feature;

use Tests\TestCase;

class ClientPortalTest extends TestCase
{
    public function test_short_qr_code_redirects_to_the_form_with_only_the_code(): void
    {
        $response = $this->get(route('client.qr.short', ['code' => 'AbC123xy']));

        $response->assertRedirect(route('form', ['short_code' => 'AbC123xy']));
    }

    public function test_short_qr_code_preserves_expiry_fallback_context(): void
    {
        $response = $this->get('/q/AbC123xy?qr_id=QR-123&exp=1780000000000');

        $response->assertRedirect(route('form', [
            'short_code' => 'AbC123xy',
            'qr_id' => 'QR-123',
            'exp' => '1780000000000',
        ]));
    }

    public function test_short_qr_code_rejects_codes_outside_the_route_constraint(): void
    {
        $response = $this->get('/q/a!');

        $response->assertNotFound();
    }
}
