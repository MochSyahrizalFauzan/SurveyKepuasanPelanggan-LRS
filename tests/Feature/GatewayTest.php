<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class GatewayTest extends TestCase
{
    public function test_gateway_loads_at_root_with_kawan_lrs_branding_and_forwards_qr_query_params(): void
    {
        $query = [
            'source' => 'qr_stasiun',
            'qr_id' => 'QR-STASIUN-01',
            'session' => 'sess-001',
            'visit' => 'visit-001',
        ];

        $response = $this->get(route('portal.gateway', $query));

        $response->assertStatus(200);
        $response->assertSee('KAWAN LRS');
        $response->assertSee('PT Len Railway Systems');
        $response->assertSee('images/logo.png', false);
        $response->assertSee('Survei Kepuasan Pelanggan');
        $response->assertSee('Survei Kepuasan');
        $response->assertSee('Keluhan / Pengaduan');

        // Kedua tombol CTA wajib meneruskan seluruh query parameter QR
        $expectedSurveyHref = htmlspecialchars(route('survey.index', $query), ENT_QUOTES, 'UTF-8');
        $expectedComplaintHref = htmlspecialchars(route('complaint.create', $query), ENT_QUOTES, 'UTF-8');
        $response->assertSee('href="'.$expectedSurveyHref.'"', false);
        $response->assertSee('href="'.$expectedComplaintHref.'"', false);

        // Tombol pemilih bahasa ID | EN mempertahankan query parameter
        $response->assertSee('id="btn-gateway-lang-id"', false);
        $response->assertSee('id="btn-gateway-lang-en"', false);
        $response->assertSee('source=qr_stasiun', false);
        $response->assertSee('lang=en', false);

        // Responsivitas & kenyamanan sentuh + background Full Jalur Sirkuit
        $response->assertSee('overflow-x-hidden', false);
        $response->assertSee('overflow-hidden', false);
        $response->assertSee('kawan-circuit-canvas', false);
        $response->assertSee('kawan-circuit-grid', false);
        $response->assertSee('kawan-surge-primary', false);
        $response->assertSee('kawan-electric-node-ring', false);
        $response->assertSee('kawan-surge-mob-1', false);
        $response->assertDontSee('kawanWaveGrad', false);
        $response->assertDontSee('pcbCopperBase', false);
        $response->assertSee('min-h-[70px]', false);
        $response->assertSee('lg:grid-cols-12', false);
        $response->assertSee('#1E3A8A', false);
        $response->assertSee('#DC2626', false);
    }

    public function test_survey_and_complaint_pages_provide_back_navigation_preserving_query_params(): void
    {
        $query = ['source' => 'qr_stasiun', 'qr_id' => 'QR-01'];
        $expectedGatewayHref = htmlspecialchars(route('portal.gateway', $query), ENT_QUOTES, 'UTF-8');

        $surveyResponse = $this->get(route('survey.index', $query));
        $surveyResponse->assertStatus(200);
        $surveyResponse->assertSee('id="btn-back-gateway"', false);
        $surveyResponse->assertSee('id="link-header-logo-gateway"', false);
        $surveyResponse->assertSee('href="'.$expectedGatewayHref.'"', false);
        $surveyResponse->assertSee('← Kembali');

        $complaintResponse = $this->get(route('complaint.create', $query));
        $complaintResponse->assertStatus(200);
        $complaintResponse->assertSee('id="btn-back-gateway"', false);
        $complaintResponse->assertSee('id="link-header-logo-gateway"', false);
        $complaintResponse->assertSee('href="'.$expectedGatewayHref.'"', false);
        $complaintResponse->assertSee('← Kembali');
    }

    public function test_language_selection_at_gateway_persists_across_survey_and_complaint_routes(): void
    {
        $gatewayEn = $this->get(route('portal.gateway', ['lang' => 'en', 'source' => 'qr_stasiun']));
        $gatewayEn->assertStatus(200);
        $gatewayEn->assertSessionHas('locale', 'en');
        $gatewayEn->assertSee('Customer Satisfaction Survey');
        $gatewayEn->assertSee('Complaints &amp; Feedback', false);

        // Pindah ke /survei tanpa parameter lang -> session locale tetap 'en'
        $surveyEn = $this->get(route('survey.index', ['source' => 'qr_stasiun']));
        $surveyEn->assertStatus(200);
        $surveyEn->assertSee('data-server-locale="en"', false);
        $surveyEn->assertSee('← Back');
        $surveyEn->assertSee('Client Portal');

        // Pindah ke /keluhan tanpa parameter lang -> session locale tetap 'en'
        $complaintEn = $this->get(route('complaint.create', ['source' => 'qr_stasiun']));
        $complaintEn->assertStatus(200);
        $complaintEn->assertSee('data-server-locale="en"', false);
        $complaintEn->assertSee('← Back');
        $complaintEn->assertSee('CLIENT COMPLAINT PORTAL');

        // Kembali ke bahasa Indonesia via ?lang=id
        $gatewayId = $this->get(route('portal.gateway', ['lang' => 'id']));
        $gatewayId->assertStatus(200);
        $gatewayId->assertSessionHas('locale', 'id');
        $gatewayId->assertSee('Survei Kepuasan');
        $gatewayId->assertSee('Keluhan / Pengaduan');
    }

    public function test_general_qr_at_gateway_routes_survey_button_to_category_selection_without_auto_category(): void
    {
        $response = $this->get(route('portal.gateway', ['qr' => 'QR-GENERAL', 'visit' => 'VST-GEN-1']));

        $response->assertStatus(200);
        $response->assertSee('KAWAN LRS');

        $expectedSurveyHref = htmlspecialchars(route('survey.index', ['qr' => 'QR-GENERAL', 'visit' => 'VST-GEN-1']), ENT_QUOTES, 'UTF-8');
        $response->assertSee('href="'.$expectedSurveyHref.'"', false);
        $response->assertDontSee('auto_category=', false);
    }

    public function test_project_qr_with_preset_category_at_gateway_auto_routes_survey_button_and_preserves_complaint_and_lang(): void
    {
        Storage::fake('local');

        $this->postJson('/api/qr-links/sync', [
            'items' => [[
                'short_code' => 'projb001',
                'qr_id' => 'QR-2026-099',
                'project_name' => 'LRT Jakarta Fase 1B',
                'category' => 'B',
                'category_id' => 'B',
                'mode' => 'project',
                'qr_type' => 'project',
                'is_revoked' => false,
            ]],
        ])->assertOk();

        // Akses melalui Gateway '/' dalam Bahasa Inggris
        $gatewayResponse = $this->get(route('portal.gateway', [
            'qr' => 'projb001',
            'lang' => 'en',
        ]));

        $gatewayResponse->assertStatus(200);
        $gatewayResponse->assertSessionHas('locale', 'en');
        $gatewayResponse->assertSee('KAWAN LRS');
        $gatewayResponse->assertSee('Customer Satisfaction Survey');

        // Tombol Survei langsung menyertakan auto_category=B beserta parameter QR dan bahasa
        $expectedSurveyHref = htmlspecialchars(route('survey.index', [
            'qr' => 'projb001',
            'lang' => 'en',
            'auto_category' => 'B',
        ]), ENT_QUOTES, 'UTF-8');
        $gatewayResponse->assertSee('href="'.$expectedSurveyHref.'"', false);

        // Switcher bahasa ID tetap membawa parameter QR proyek
        $gatewayResponse->assertSee('qr=projb001', false);

        // Tombol Keluhan tetap menuju /keluhan dengan parameter QR dan bahasa
        $expectedComplaintHref = htmlspecialchars(route('complaint.create', [
            'qr' => 'projb001',
            'lang' => 'en',
        ]), ENT_QUOTES, 'UTF-8');
        $gatewayResponse->assertSee('href="'.$expectedComplaintHref.'"', false);

        // Halaman /survei tombol Kembali mengarah ke Gateway '/' tanpa auto_category (cegah redirect loop)
        $surveyResponse = $this->get(route('survey.index', [
            'qr' => 'projb001',
            'lang' => 'en',
            'auto_category' => 'B',
        ]));
        $surveyResponse->assertStatus(200);
        $surveyResponse->assertSee('data-server-locale="en"', false);
        $expectedBackGatewayHref = htmlspecialchars(route('portal.gateway', [
            'qr' => 'projb001',
            'lang' => 'en',
        ]), ENT_QUOTES, 'UTF-8');
        $surveyResponse->assertSee('href="'.$expectedBackGatewayHref.'"', false);
    }

    public function test_project_qr_slug_kategori_parameter_auto_routes_to_matching_category(): void
    {
        $gatewayResponse = $this->get(route('portal.gateway', [
            'qr' => 'QR-2026-001',
            'kategori' => 'pelaksanaan_proyek',
        ]));

        $gatewayResponse->assertStatus(200);
        $expectedSurveyHref = htmlspecialchars(route('survey.index', [
            'qr' => 'QR-2026-001',
            'kategori' => 'pelaksanaan_proyek',
            'auto_category' => 'B',
        ]), ENT_QUOTES, 'UTF-8');
        $gatewayResponse->assertSee('href="'.$expectedSurveyHref.'"', false);
    }
}
