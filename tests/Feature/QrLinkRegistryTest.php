<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class QrLinkRegistryTest extends TestCase
{
    public function test_it_syncs_and_resolves_a_qr_code_case_insensitively_without_a_database(): void
    {
        Storage::fake('local');

        $response = $this->postJson('/api/qr-links/sync', [
            'items' => [[
                'short_code' => '9fzfddgr',
                'qr_id' => 'QR-2026-101',
                'project_name' => 'Proyek Uji',
                'respondent_name' => 'Siti Aminah',
                'client_name' => 'Siti Aminah',
                'client_institution' => 'Instansi Uji',
                'client_section' => 'Operasi',
                'client_role' => 'Manajer',
                'client_phone' => '081234567890',
                'expires_at_ms' => null,
                'is_revoked' => false,
            ]],
        ]);

        $response->assertOk()
            ->assertJsonPath('synced', 1)
            ->assertJsonPath('items.0.short_code', '9fzfddgr');
        Storage::disk('local')->assertExists('qr-link-registry/records.json');

        $this->getJson('/api/qr-links/9FZFDDGR')
            ->assertOk()
            ->assertJsonPath('item.qr_id', 'QR-2026-101')
            ->assertJsonPath('item.project_name', 'Proyek Uji')
            ->assertJsonPath('item.respondent_name', 'Siti Aminah')
            ->assertJsonPath('item.client_institution', 'Instansi Uji')
            ->assertJsonPath('item.client_section', 'Operasi')
            ->assertJsonPath('item.client_role', 'Manajer')
            ->assertJsonPath('item.client_phone', '081234567890')
            ->assertJsonPath('valid', true);
        $this->getJson('/api/qr-links/qr-2026-101')
            ->assertOk()
            ->assertJsonPath('item.short_code', '9fzfddgr');
    }

    public function test_it_records_a_visit_once_and_returns_the_updated_tracking_data(): void
    {
        Storage::fake('local');

        $this->postJson('/api/qr-links/sync', [
            'items' => [[
                'short_code' => 'visit001',
                'qr_id' => 'QR-VISIT',
                'is_revoked' => false,
            ]],
        ])->assertOk();

        $this->postJson('/api/qr-links/visit001/visits', [
            'visit_id' => 'VST-1',
            'device' => 'Smartphone',
        ])->assertOk()
            ->assertJsonPath('recorded', true)
            ->assertJsonPath('item.open_count', 1)
            ->assertJsonPath('item.visit_logs.0.visit_id', 'VST-1');

        $this->postJson('/api/qr-links/VISIT001/visits', [
            'visit_id' => 'VST-1',
            'device' => 'Smartphone',
        ])->assertOk()
            ->assertJsonPath('recorded', false)
            ->assertJsonPath('item.open_count', 1);

        $this->postJson('/api/qr-links/sync', [
            'items' => [[
                'short_code' => 'visit001',
                'qr_id' => 'QR-VISIT',
                'open_count' => 0,
                'visit_logs' => [],
            ]],
        ])->assertOk()->assertJsonPath('items.0.open_count', 1);
    }

    public function test_it_reports_expired_and_revoked_links_and_rejects_their_visits(): void
    {
        Storage::fake('local');

        $this->postJson('/api/qr-links/sync', [
            'items' => [
                [
                    'short_code' => 'expired01',
                    'qr_id' => 'QR-EXPIRED',
                    'expires_at_ms' => 1,
                    'is_revoked' => false,
                ],
                [
                    'short_code' => 'revoked01',
                    'qr_id' => 'QR-REVOKED',
                    'is_revoked' => true,
                    'revoked_reason' => 'Dicabut untuk pengujian.',
                ],
            ],
        ])->assertOk();

        $this->getJson('/api/qr-links/expired01')
            ->assertOk()
            ->assertJsonPath('valid', false)
            ->assertJsonPath('reason', 'expired');
        $this->getJson('/api/qr-links/revoked01')
            ->assertOk()
            ->assertJsonPath('valid', false)
            ->assertJsonPath('reason', 'revoked')
            ->assertJsonPath('revoked_reason', 'Dicabut untuk pengujian.');
        $this->postJson('/api/qr-links/expired01/visits', ['visit_id' => 'VST-2'])
            ->assertStatus(410)
            ->assertJsonPath('reason', 'expired');
        $this->postJson('/api/qr-links/revoked01/visits', ['visit_id' => 'VST-3'])
            ->assertStatus(410)
            ->assertJsonPath('reason', 'revoked');
    }

    public function test_it_rejects_invalid_short_codes_without_storing_them(): void
    {
        Storage::fake('local');

        $this->postJson('/api/qr-links/sync', [
            'items' => [[
                'short_code' => 'bad/code',
                'qr_id' => 'QR-INVALID',
            ]],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('items.0.short_code');

        $this->getJson('/api/qr-links/QR-INVALID')->assertNotFound();
    }

    public function test_it_returns_not_found_for_unknown_codes_and_removes_deleted_codes(): void
    {
        Storage::fake('local');

        $this->postJson('/api/qr-links/sync', [
            'items' => [[
                'short_code' => 'delete01',
                'qr_id' => 'QR-DELETE',
                'is_revoked' => false,
            ]],
        ])->assertOk();

        $this->deleteJson('/api/qr-links/delete01')
            ->assertOk()
            ->assertJsonPath('deleted', true);
        $this->getJson('/api/qr-links/delete01')->assertNotFound();
        $this->getJson('/api/qr-links/unknown01')->assertNotFound();
    }
}
