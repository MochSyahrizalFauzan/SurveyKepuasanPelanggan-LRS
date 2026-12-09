<?php

namespace Tests\Feature;

use App\Mail\ComplaintSubmittedMail;
use App\Mail\SurveySubmittedMail;
use App\Mail\TestNotificationMail;
use Illuminate\Http\Client\Request as HttpClientRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Tests\TestCase;

class NotificationSettingTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    public function test_admin_dashboard_renders_email_notification_tab_and_panel(): void
    {
        $response = $this->get('/admin');

        $response->assertStatus(200);
        $response->assertSee('tab-btn-notifikasi', false);
        $response->assertSee('section-notifications', false);
        $response->assertSee('notif-recipient-form', false);
        $response->assertSee('notif-recipients-tbody', false);
        $response->assertSee('notif-logs-tbody', false);
        $response->assertSee('Notifikasi Email');
    }

    public function test_crud_recipients_json_storage_and_duplicate_email_rejection(): void
    {
        $resA = $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Tim QA',
            'email' => 'email-a@lrs.co.id',
            'is_active' => true,
            'notify_survey' => true,
            'notify_low_score' => true,
            'notify_complaint' => true,
            'notes' => 'Semua laporan',
        ]);
        $resA->assertCreated();
        $idA = $resA->json('recipient.id');

        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Tim B Nonaktif',
            'email' => 'email-b@lrs.co.id',
            'is_active' => true,
            'notify_survey' => true,
            'notify_low_score' => true,
            'notify_complaint' => true,
        ])->assertCreated();

        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Tim C Eskalasi',
            'email' => 'email-c@lrs.co.id',
            'is_active' => true,
            'notify_survey' => false,
            'notify_low_score' => true,
            'notify_complaint' => true,
        ])->assertCreated();

        // Tolak duplikat case-insensitive
        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Duplikat QA',
            'email' => 'EMAIL-A@LRS.CO.ID',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        // Pastikan file JSON benar-benar tersimpan di disk local
        $path = config('kawan_notifications.storage.recipients_path');
        Storage::disk('local')->assertExists($path);
        $stored = json_decode((string) Storage::disk('local')->get($path), true);
        $this->assertCount(3, $stored['recipients']);

        // Update & Delete
        $this->putJson("/api/admin/notification-recipients/{$idA}", [
            'name' => 'Tim QA Updated',
            'email' => 'email-a@lrs.co.id',
        ])->assertOk()->assertJsonPath('recipient.name', 'Tim QA Updated');

        $this->deleteJson("/api/admin/notification-recipients/{$idA}")->assertOk();
        $this->getJson('/api/admin/notification-recipients')->assertOk()->assertJsonCount(2, 'recipients');
    }

    public function test_recipient_filtering_for_normal_survey_low_score_survey_and_complaint(): void
    {
        Mail::fake();

        // 1. Setup Email A (aktif semua), Email B (nonaktif), Email C (hanya skor < 4 & keluhan)
        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Email A',
            'email' => 'a@lrs.co.id',
            'is_active' => true,
            'notify_survey' => true,
            'notify_low_score' => true,
            'notify_complaint' => true,
        ])->assertCreated();

        $resB = $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Email B',
            'email' => 'b@lrs.co.id',
            'is_active' => true,
            'notify_survey' => true,
            'notify_low_score' => true,
            'notify_complaint' => true,
        ])->assertCreated();
        $idB = $resB->json('recipient.id');

        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Email C',
            'email' => 'c@lrs.co.id',
            'is_active' => true,
            'notify_survey' => false,
            'notify_low_score' => true,
            'notify_complaint' => true,
        ])->assertCreated();

        // Toggle Email B -> is_active = false
        $this->patchJson("/api/admin/notification-recipients/{$idB}/toggle", [
            'is_active' => false,
        ])->assertOk()->assertJsonPath('recipient.is_active', false);

        // 2. Uji Survei Normal (semua skor >= 4): HANYA Email A menerima
        $this->postJson('/api/notifications/dispatch', [
            'event_type' => 'survey',
            'project_name' => 'LRT Jakarta Fase 1B',
            'respondent_name' => 'Budi',
            'category_id' => 'A',
            'category_name' => 'Layanan & Dukungan',
            'avg_importance' => 5,
            'avg_satisfaction' => 4.6,
            'answers' => [
                ['question_id' => 'A1', 'kepentingan' => 5, 'kepuasan' => 5],
                ['question_id' => 'A2', 'kepentingan' => 5, 'kepuasan' => 4],
            ],
        ])->assertOk()->assertJsonPath('targeted', 1)->assertJsonPath('sent', 1);

        Mail::assertSent(SurveySubmittedMail::class, 1);
        Mail::assertSent(SurveySubmittedMail::class, fn (SurveySubmittedMail $m): bool => $m->hasTo('a@lrs.co.id'));
        Mail::assertNotSent(SurveySubmittedMail::class, fn (SurveySubmittedMail $m): bool => $m->hasTo('b@lrs.co.id'));
        Mail::assertNotSent(SurveySubmittedMail::class, fn (SurveySubmittedMail $m): bool => $m->hasTo('c@lrs.co.id'));

        // 3. Uji Survei Skor Rendah (< 4): Email A (hanya 1 email, tidak duplikat) & Email C menerima; Email B tidak
        Mail::fake();
        $this->postJson('/api/notifications/dispatch', [
            'event_type' => 'survey',
            'project_name' => 'MRT Jakarta CP106',
            'respondent_name' => 'Siti',
            'category_id' => 'B',
            'category_name' => 'Pelaksanaan Proyek',
            'avg_importance' => 5,
            'avg_satisfaction' => 3.5,
            'answers' => [
                ['question_id' => 'B1', 'kepentingan' => 5, 'kepuasan' => 2, 'reason' => 'Jadwal pengiriman tertunda'],
                ['question_id' => 'B2', 'kepentingan' => 5, 'kepuasan' => 5],
            ],
        ])->assertOk()
            ->assertJsonPath('event_type', 'survey_low_score')
            ->assertJsonPath('targeted', 2)
            ->assertJsonPath('sent', 2);

        Mail::assertSent(SurveySubmittedMail::class, 2);
        Mail::assertSent(
            SurveySubmittedMail::class,
            fn (SurveySubmittedMail $m): bool => $m->hasTo('a@lrs.co.id')
                && str_contains($m->subjectLine, 'Perhatian: Skor Kepuasan < 4')
        );
        Mail::assertSent(
            SurveySubmittedMail::class,
            fn (SurveySubmittedMail $m): bool => $m->hasTo('c@lrs.co.id')
                && str_contains($m->subjectLine, 'Perhatian: Skor Kepuasan < 4')
        );
        Mail::assertNotSent(SurveySubmittedMail::class, fn (SurveySubmittedMail $m): bool => $m->hasTo('b@lrs.co.id'));

        // 4. Uji Keluhan Baru: Email A & Email C menerima; Email B tidak
        Mail::fake();
        $this->postJson('/api/notifications/dispatch', [
            'event_type' => 'complaint',
            'ticket_id' => 'TKT-2026-999',
            'project_name' => 'Persinyalan Manggarai',
            'reporter_name' => 'Hendra',
            'reporter_contact' => 'hendra@kai.id',
            'category' => 'Teknis',
            'description' => 'Indikasi wesel sempat berkedip.',
        ])->assertOk()->assertJsonPath('targeted', 2)->assertJsonPath('sent', 2);

        Mail::assertSent(ComplaintSubmittedMail::class, 2);
        Mail::assertSent(ComplaintSubmittedMail::class, fn (ComplaintSubmittedMail $m): bool => $m->hasTo('a@lrs.co.id'));
        Mail::assertSent(ComplaintSubmittedMail::class, fn (ComplaintSubmittedMail $m): bool => $m->hasTo('c@lrs.co.id'));
        Mail::assertNotSent(ComplaintSubmittedMail::class, fn (ComplaintSubmittedMail $m): bool => $m->hasTo('b@lrs.co.id'));
    }

    public function test_send_test_email_and_log_recording_and_clearing(): void
    {
        Mail::fake();

        $res = $this->postJson('/api/admin/notification-recipients', [
            'name' => 'PIC Uji Coba',
            'email' => 'pic-test@lrs.co.id',
        ])->assertCreated();
        $id = $res->json('recipient.id');

        $this->postJson("/api/admin/notification-recipients/{$id}/test")
            ->assertOk()
            ->assertJsonPath('result.sent', 1);

        Mail::assertSent(TestNotificationMail::class, 1);
        Mail::assertSent(TestNotificationMail::class, fn (TestNotificationMail $m): bool => $m->hasTo('pic-test@lrs.co.id'));

        $logsPath = config('kawan_notifications.storage.logs_path');
        Storage::disk('local')->assertExists($logsPath);
        $logsData = json_decode((string) Storage::disk('local')->get($logsPath), true);
        $this->assertCount(1, $logsData['logs']);
        $this->assertSame('test_email', $logsData['logs'][0]['event_type']);

        $this->deleteJson('/api/admin/notification-logs')->assertOk();
        $this->getJson('/api/admin/notification-recipients')->assertOk()->assertJsonCount(0, 'logs');
    }

    public function test_dispatch_rejects_client_injected_emails_and_handles_smtp_failure_gracefully(): void
    {
        Mail::fake();

        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Resmi LRS',
            'email' => 'resmi@lrs.co.id',
            'is_active' => true,
            'notify_survey' => true,
            'notify_low_score' => true,
            'notify_complaint' => true,
        ])->assertCreated();

        // 1. Injeksi alamat email dari klien harus diabaikan
        $this->postJson('/api/notifications/dispatch', [
            'event_type' => 'complaint',
            'project_name' => 'Proyek Uji',
            'description' => 'Tes keamanan',
            'recipients' => ['hacker@evil.com'],
            'to' => 'attacker@evil.com',
            'email' => 'spoof@evil.com',
        ])->assertOk()->assertJsonPath('targeted', 1);

        Mail::assertSent(ComplaintSubmittedMail::class, 1);
        Mail::assertSent(ComplaintSubmittedMail::class, fn (ComplaintSubmittedMail $m): bool => $m->hasTo('resmi@lrs.co.id'));
        Mail::assertNotSent(ComplaintSubmittedMail::class, fn (ComplaintSubmittedMail $m): bool => $m->hasTo('hacker@evil.com'));

        // 2. Simulasi kegagalan SMTP -> tetap HTTP 200 fail-safe & tercatat status 'failed' di log JSON
        config(['mail.default' => 'smtp']);
        Mail::shouldReceive('to')
            ->once()
            ->with('resmi@lrs.co.id', 'Resmi LRS')
            ->andThrow(new RuntimeException('SMTP connection timed out'));

        $this->postJson('/api/notifications/dispatch', [
            'event_type' => 'complaint',
            'project_name' => 'Proyek Uji SMTP',
            'description' => 'Tes fail-safe SMTP',
        ])->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('failed', 1);

        $logsPath = config('kawan_notifications.storage.logs_path');
        $logsData = json_decode((string) Storage::disk('local')->get($logsPath), true);
        $this->assertSame('failed', $logsData['logs'][0]['status']);
        $this->assertStringContainsString('SMTP connection timed out', (string) $logsData['logs'][0]['error_message']);
    }

    public function test_mailtarget_driver_sends_http_request_with_bearer_token_and_logs_sent(): void
    {
        $endpoint = 'https://transmission.mailtarget.co/v1/layang/transmissions';

        config([
            'mail.default' => 'mailtarget',
            'mail.from.address' => 'noreply@lrs.co.id',
            'mail.from.name' => 'KAWAN LRS',
            'services.mailtarget.api_key' => 'mt-live-test-key-999',
            'services.mailtarget.endpoint' => $endpoint,
            'services.mailtarget.timeout' => 10,
        ]);

        Http::fake([
            $endpoint => Http::response(['message' => 'queued', 'id' => 'mt-msg-1'], 200),
        ]);

        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Tim QA Mailtarget',
            'email' => 'qa-mt@lrs.co.id',
            'is_active' => true,
            'notify_survey' => true,
            'notify_low_score' => true,
            'notify_complaint' => true,
        ])->assertCreated();

        $this->postJson('/api/notifications/dispatch', [
            'event_type' => 'survey',
            'project_name' => 'Persinyalan Manggarai - Bekasi',
            'respondent_name' => 'Hendra Kusuma',
            'category_id' => 'A',
            'category_name' => 'Layanan & Dukungan',
            'avg_importance' => 5,
            'avg_satisfaction' => 5,
            'answers' => [
                ['question_id' => 'A1', 'kepentingan' => 5, 'kepuasan' => 5],
            ],
        ])->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('sent', 1)
            ->assertJsonPath('failed', 0);

        Http::assertSent(function (HttpClientRequest $request) use ($endpoint): bool {
            $body = $request->data();

            return $request->url() === $endpoint
                && $request->hasHeader('Authorization', 'Bearer mt-live-test-key-999')
                && ($body['from']['email'] ?? '') === 'noreply@lrs.co.id'
                && ($body['to'][0]['email'] ?? '') === 'qa-mt@lrs.co.id'
                && str_contains((string) ($body['subject'] ?? ''), 'Persinyalan Manggarai - Bekasi')
                && str_contains((string) ($body['bodyHtml'] ?? ''), 'Hendra Kusuma');
        });

        $logsPath = config('kawan_notifications.storage.logs_path');
        $logsData = json_decode((string) Storage::disk('local')->get($logsPath), true);
        $this->assertSame('sent', $logsData['logs'][0]['status']);
        $this->assertSame('qa-mt@lrs.co.id', $logsData['logs'][0]['recipient_email']);
    }

    public function test_mailtarget_driver_logs_failed_status_on_http_error_without_breaking_dispatch(): void
    {
        $endpoint = 'https://transmission.mailtarget.co/v1/layang/transmissions';

        config([
            'mail.default' => 'mailtarget',
            'services.mailtarget.api_key' => 'mt-bad-key',
            'services.mailtarget.endpoint' => $endpoint,
        ]);

        Http::fake([
            $endpoint => Http::response(['message' => 'Unauthorized API key'], 401),
        ]);

        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Tim Keluhan MT',
            'email' => 'keluhan-mt@lrs.co.id',
            'is_active' => true,
            'notify_complaint' => true,
        ])->assertCreated();

        $this->postJson('/api/notifications/dispatch', [
            'event_type' => 'complaint',
            'project_name' => 'MRT Fase 2',
            'description' => 'Sensor pintu perlu kalibrasi.',
        ])->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('sent', 0)
            ->assertJsonPath('failed', 1);

        $logsPath = config('kawan_notifications.storage.logs_path');
        $logsData = json_decode((string) Storage::disk('local')->get($logsPath), true);
        $this->assertSame('failed', $logsData['logs'][0]['status']);
        $this->assertStringContainsString('Mailtarget API HTTP 401', (string) $logsData['logs'][0]['error_message']);
        $this->assertStringContainsString('Unauthorized API key', (string) $logsData['logs'][0]['error_message']);
    }

    public function test_mailtarget_status_banner_reflects_configured_and_missing_api_key(): void
    {
        config([
            'mail.default' => 'mailtarget',
            'services.mailtarget.api_key' => 'mt-configured-key',
        ]);
        $this->get('/admin')->assertOk()->assertSee('Mailtarget API Aktif');

        config([
            'mail.default' => 'mailtarget',
            'services.mailtarget.api_key' => '',
        ]);
        $this->get('/admin')->assertOk()->assertSee('Mailtarget API Belum Dikonfigurasi (Isi MAILTARGET_API_KEY di .env)');
    }

    public function test_resend_driver_logs_sent_status_and_respects_recipient_filters(): void
    {
        Mail::fake();
        config([
            'mail.default' => 'resend',
            'services.resend.key' => 're_test_123456',
        ]);

        // Email aktif dengan notify_survey = true
        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Tim QA Resend',
            'email' => 'qa-resend@lrs.co.id',
            'is_active' => true,
            'notify_survey' => true,
            'notify_low_score' => true,
            'notify_complaint' => true,
        ])->assertCreated();

        // Email nonaktif (harus diabaikan)
        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Tim Off Resend',
            'email' => 'off-resend@lrs.co.id',
            'is_active' => false,
            'notify_survey' => true,
            'notify_low_score' => true,
            'notify_complaint' => true,
        ])->assertCreated();

        // Email aktif tapi hanya keluhan (harus diabaikan untuk survei normal)
        $this->postJson('/api/admin/notification-recipients', [
            'name' => 'Tim Keluhan Only',
            'email' => 'klh-resend@lrs.co.id',
            'is_active' => true,
            'notify_survey' => false,
            'notify_low_score' => false,
            'notify_complaint' => true,
        ])->assertCreated();

        $this->postJson('/api/notifications/dispatch', [
            'event_type' => 'survey',
            'project_name' => 'Persinyalan Elektrik LRS',
            'respondent_name' => 'Agus',
            'category_id' => 'A',
            'category_name' => 'Layanan & Dukungan',
            'avg_importance' => 5,
            'avg_satisfaction' => 5,
            'answers' => [
                ['question_id' => 'A1', 'kepentingan' => 5, 'kepuasan' => 5],
            ],
        ])->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('targeted', 1)
            ->assertJsonPath('sent', 1)
            ->assertJsonPath('failed', 0);

        Mail::assertSent(SurveySubmittedMail::class, 1);
        Mail::assertSent(SurveySubmittedMail::class, fn (SurveySubmittedMail $m): bool => $m->hasTo('qa-resend@lrs.co.id'));
        Mail::assertNotSent(SurveySubmittedMail::class, fn (SurveySubmittedMail $m): bool => $m->hasTo('off-resend@lrs.co.id'));
        Mail::assertNotSent(SurveySubmittedMail::class, fn (SurveySubmittedMail $m): bool => $m->hasTo('klh-resend@lrs.co.id'));

        $logsPath = config('kawan_notifications.storage.logs_path');
        $logsData = json_decode((string) Storage::disk('local')->get($logsPath), true);
        $this->assertSame('sent', $logsData['logs'][0]['status']);
        $this->assertSame('qa-resend@lrs.co.id', $logsData['logs'][0]['recipient_email']);

        // Banner status Resend pada /admin
        $this->get('/admin')->assertOk()->assertSee('Resend API Aktif');
        config(['services.resend.key' => '']);
        $this->get('/admin')->assertOk()->assertSee('Resend API Belum Dikonfigurasi (Isi RESEND_API_KEY di .env)');
    }

    public function test_resend_http_transport_sends_to_resend_api_and_logs_sent(): void
    {
        config([
            'mail.default' => 'resend',
            'mail.from.address' => 'onboarding@resend.dev',
            'mail.from.name' => 'KAWAN LRS',
            'services.resend.key' => 're_live_http_test_999',
        ]);

        Http::fake([
            'https://api.resend.com/emails' => Http::response(['id' => 're_msg_123'], 200),
        ]);

        $res = $this->postJson('/api/admin/notification-recipients', [
            'name' => 'PIC Resend HTTP',
            'email' => 'pic-resend@lrs.co.id',
        ])->assertCreated();

        $this->postJson('/api/admin/notification-recipients/'.$res->json('recipient.id').'/test')
            ->assertOk()
            ->assertJsonPath('result.sent', 1)
            ->assertJsonPath('result.failed', 0);

        Http::assertSent(function (HttpClientRequest $request): bool {
            $body = $request->data();

            return $request->url() === 'https://api.resend.com/emails'
                && $request->hasHeader('Authorization', 'Bearer re_live_http_test_999')
                && str_contains((string) ($body['from'] ?? ''), 'onboarding@resend.dev')
                && ($body['to'][0] ?? '') === 'pic-resend@lrs.co.id'
                && ! empty($body['html']);
        });

        $logsPath = config('kawan_notifications.storage.logs_path');
        $logsData = json_decode((string) Storage::disk('local')->get($logsPath), true);
        $this->assertSame('sent', $logsData['logs'][0]['status']);
    }
}
