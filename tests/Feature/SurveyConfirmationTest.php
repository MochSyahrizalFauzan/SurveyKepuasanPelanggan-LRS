<?php

namespace Tests\Feature;

use App\Support\ConfirmationDateTime;
use Carbon\Carbon;
use Tests\TestCase;

class SurveyConfirmationTest extends TestCase
{
    public function test_confirmation_component_directory_contains_only_clean_modular_files(): void
    {
        $files = collect(glob(resource_path('views/components/confirmation/*.blade.php')) ?: [])
            ->map(static fn (string $path): string => basename($path))
            ->sort()
            ->values()
            ->all();

        $this->assertSame([
            'actions.blade.php',
            'card.blade.php',
            'complaint.blade.php',
            'icon.blade.php',
            'notice.blade.php',
            'smap-banner.blade.php',
            'summary.blade.php',
            'survey.blade.php',
        ], $files);
    }

    public function test_wib_timestamp_helper_formats_indonesian_and_english_dates_correctly(): void
    {
        $timestamp = Carbon::create(2026, 12, 8, 11, 26, 0, 'Asia/Jakarta');

        $this->assertSame('08 Desember 2026 • 11.26 WIB', ConfirmationDateTime::formatWib($timestamp, 'id'));
        $this->assertSame('08 December 2026 • 11:26 WIB', ConfirmationDateTime::formatWib($timestamp, 'en'));
    }

    public function test_survey_confirmation_component_is_rendered_with_clean_design_and_qr_forwarding(): void
    {
        $response = $this->get(route('survey.index', ['qr' => 'QR-2026-002', 'auto_category' => 'B']));

        $response->assertStatus(200);
        $response->assertSee('id="survey-success-container"', false);
        $response->assertSee('data-confirmation-variant="survey"', false);
        $response->assertSee('max-w-lg', false);
        $response->assertSee('from-[#2E3192] to-[#D94126]', false);
        $response->assertSee('Survei Berhasil Terkirim');
        $response->assertSee('Terima Kasih atas Masukan Anda');
        $response->assertSee('RINGKASAN SURVEI');
        $response->assertSee('WAKTU DITERIMA');
        $response->assertSee('id="confirm-survey-received-at"', false);
        $response->assertSee('WIB');
        $response->assertSee('id="confirm-survey-project"', false);
        $response->assertSee('id="confirm-survey-category"', false);
        $response->assertSee('Tersimpan');
        $response->assertSee('Kembali ke Beranda');
        $response->assertSee('+ Isi Kategori Survei Lain');
        $response->assertSee('SMAP • ISO 37001');
        $response->assertSee('Sistem Manajemen Anti Penyuapan');
        $response->assertSee('Komitmen integritas PT Len Railway Systems');
        $response->assertSee('Lihat Info');
        $response->assertSee('href="https://lrs.co.id/about-us/smap"', false);
        $response->assertSee('rel="noopener noreferrer"', false);
        $response->assertDontSee('<marquee');

        // Link Beranda tetap membawa parameter QR tanpa auto_category
        $expectedHomeHref = htmlspecialchars(route('portal.gateway', ['qr' => 'QR-2026-002']), ENT_QUOTES, 'UTF-8');
        $response->assertSee('href="'.$expectedHomeHref.'"', false);
    }

    public function test_complaint_confirmation_component_renders_one_way_notice_without_public_tracking(): void
    {
        $response = $this->get(route('complaint.create', ['qr' => 'QR-2026-001']));

        $response->assertStatus(200);
        $response->assertSee('id="complaint-success-container"', false);
        $response->assertSee('data-confirmation-variant="complaint"', false);
        $response->assertSee('max-w-lg', false);
        $response->assertSee('from-[#D94126] to-[#2E3192]', false);
        $response->assertSee('Pengaduan Berhasil Diterima');
        $response->assertSee('Laporan Anda Telah Kami Terima');
        $response->assertSee('RINGKASAN PENGADUAN');
        $response->assertSee('WAKTU DITERIMA');
        $response->assertSee('PROYEK / UNIT');
        $response->assertSee('KATEGORI KELUHAN');
        $response->assertSee('Diterima untuk Peninjauan Internal');
        $response->assertSee('Kerahasiaan laporan Anda kami jaga sepenuhnya');
        $response->assertSee('Kembali ke Beranda');
        $response->assertSee('+ Kirim Keluhan Lain');
        $response->assertSee('SMAP • ISO 37001');
        $response->assertSee('Sistem Manajemen Anti Penyuapan');
        $response->assertSee('href="https://lrs.co.id/about-us/smap"', false);
        $response->assertDontSee('id="btn-track-created-ticket"', false);

        $expectedHomeHref = htmlspecialchars(route('portal.gateway', ['qr' => 'QR-2026-001']), ENT_QUOTES, 'UTF-8');
        $response->assertSee('href="'.$expectedHomeHref.'"', false);
    }

    public function test_confirmation_components_support_english_locale_and_locked_category_action_hiding(): void
    {
        $surveyEn = $this->get(route('survey.index', ['lang' => 'en']));
        $surveyEn->assertStatus(200);
        $surveyEn->assertSee('Survey Successfully Submitted');
        $surveyEn->assertSee('Thank You for Your Feedback');
        $surveyEn->assertSee('SURVEY SUMMARY');
        $surveyEn->assertSee('RECEIVED AT');
        $surveyEn->assertSee('Back to Home');
        $surveyEn->assertSee('+ Fill Another Survey Category');
        $surveyEn->assertSee('ABMS • ISO 37001');
        $surveyEn->assertSee('Anti-Bribery Management System (SMAP)');
        $surveyEn->assertSee('PT Len Railway Systems integrity commitment');
        $surveyEn->assertSee('Learn More');

        $complaintEn = $this->get(route('complaint.create', ['lang' => 'en']));
        $complaintEn->assertStatus(200);
        $complaintEn->assertSee('Complaint Successfully Received');
        $complaintEn->assertSee('Your Report Has Been Received');
        $complaintEn->assertSee('COMPLAINT SUMMARY');
        $complaintEn->assertSee('Received for Internal Review');
        $complaintEn->assertSee('+ Submit Another Complaint');
        $complaintEn->assertSee('ABMS • ISO 37001');

        $lockedActions = $this->blade('<x-confirmation.actions variant="survey" :locked-category="true" />');
        $lockedActions->assertSee('hidden', false);
    }
}
