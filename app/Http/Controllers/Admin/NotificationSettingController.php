<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Repositories\Notification\JsonNotificationRepository;
use App\Services\Notification\EmailDispatcherService;
use App\Services\Notification\RecipientManagerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationSettingController extends Controller
{
    public function __construct(
        private readonly RecipientManagerService $recipientManager,
        private readonly EmailDispatcherService $dispatcher,
        private readonly JsonNotificationRepository $repository
    ) {}

    public function index(): JsonResponse
    {
        $mailer = (string) config('mail.default', 'log');
        $isResend = $mailer === 'resend';
        $resendConfigured = trim((string) config('services.resend.key', '')) !== '';
        $isMailtarget = $mailer === 'mailtarget';
        $mailtargetConfigured = trim((string) config('services.mailtarget.api_key', '')) !== '';
        $isActiveDelivery = ($isResend && $resendConfigured)
            || ($isMailtarget && $mailtargetConfigured)
            || in_array($mailer, ['smtp', 'sendmail', 'ses', 'postmark'], true);

        $badges = (array) config('kawan_notifications.ui.mailer_badges', []);
        $statusLabel = match (true) {
            $isResend && $resendConfigured => (string) ($badges['resend_active'] ?? 'Resend API Aktif'),
            $isResend && ! $resendConfigured => (string) ($badges['resend_missing_key'] ?? 'Resend API Belum Dikonfigurasi (Isi RESEND_API_KEY di .env)'),
            $isMailtarget && $mailtargetConfigured => (string) ($badges['mailtarget_active'] ?? 'Mailtarget API Aktif'),
            $isMailtarget && ! $mailtargetConfigured => (string) ($badges['mailtarget_missing_key'] ?? 'Mailtarget API Belum Dikonfigurasi (Isi MAILTARGET_API_KEY di .env)'),
            $isActiveDelivery => (string) ($badges['smtp_active'] ?? 'Mode SMTP Aktif').' ('.strtoupper($mailer).')',
            default => (string) ($badges['log_mode'] ?? 'Mode Simulasi Lokal (MAIL_MAILER=log)'),
        };

        return response()->json([
            'mailer' => [
                'driver' => $mailer,
                'is_smtp' => $isActiveDelivery,
                'is_resend' => $isResend,
                'resend_configured' => $resendConfigured,
                'is_mailtarget' => $isMailtarget,
                'mailtarget_configured' => $mailtargetConfigured,
                'status_label' => $statusLabel,
                'from_address' => (string) config('mail.from.address', ''),
            ],
            'recipients' => $this->recipientManager->listRecipients(),
            'logs' => $this->repository->getLogs(20),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:180'],
            'is_active' => ['sometimes', 'boolean'],
            'notify_survey' => ['sometimes', 'boolean'],
            'notify_low_score' => ['sometimes', 'boolean'],
            'notify_complaint' => ['sometimes', 'boolean'],
            'notes' => ['nullable', 'string', 'max:300'],
        ]);

        $created = $this->recipientManager->createRecipient($validated);

        return response()->json([
            'message' => 'Penerima notifikasi email berhasil ditambahkan.',
            'recipient' => $created,
        ], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'email' => ['sometimes', 'required', 'email', 'max:180'],
            'is_active' => ['sometimes', 'boolean'],
            'notify_survey' => ['sometimes', 'boolean'],
            'notify_low_score' => ['sometimes', 'boolean'],
            'notify_complaint' => ['sometimes', 'boolean'],
            'notes' => ['nullable', 'string', 'max:300'],
        ]);

        $updated = $this->recipientManager->updateRecipient($id, $validated);
        if ($updated === null) {
            return response()->json(['message' => 'Penerima tidak ditemukan.'], 404);
        }

        return response()->json([
            'message' => 'Data penerima notifikasi berhasil diperbarui.',
            'recipient' => $updated,
        ]);
    }

    public function toggle(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'is_active' => ['sometimes', 'boolean'],
            'notify_survey' => ['sometimes', 'boolean'],
            'notify_low_score' => ['sometimes', 'boolean'],
            'notify_complaint' => ['sometimes', 'boolean'],
        ]);

        $updated = $this->recipientManager->toggleRecipient($id, $validated);
        if ($updated === null) {
            return response()->json(['message' => 'Penerima tidak ditemukan.'], 404);
        }

        return response()->json([
            'message' => 'Status notifikasi penerima berhasil diperbarui.',
            'recipient' => $updated,
        ]);
    }

    public function destroy(string $id): JsonResponse
    {
        if (! $this->recipientManager->deleteRecipient($id)) {
            return response()->json(['message' => 'Penerima tidak ditemukan.'], 404);
        }

        return response()->json([
            'message' => 'Penerima notifikasi berhasil dihapus.',
        ]);
    }

    public function sendTest(string $id): JsonResponse
    {
        $result = $this->dispatcher->sendTestEmail($id);
        if ($result === null) {
            return response()->json(['message' => 'Penerima tidak ditemukan.'], 404);
        }

        $statusMsg = $result['failed'] > 0
            ? 'Pengiriman email uji coba gagal. Lihat detail di riwayat log.'
            : ($result['mailer'] === 'log'
                ? 'Email uji coba tercatat pada mode Log Lokal (storage/logs/laravel.log).'
                : 'Email uji coba berhasil dikirim.');

        return response()->json([
            'message' => $statusMsg,
            'result' => $result,
        ]);
    }

    public function clearLogs(): JsonResponse
    {
        $this->repository->clearLogs();

        return response()->json([
            'message' => 'Riwayat log pengiriman email berhasil dibersihkan.',
        ]);
    }
}
