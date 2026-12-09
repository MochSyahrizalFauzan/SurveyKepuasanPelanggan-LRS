<?php

namespace App\Services\Notification;

use App\Mail\ComplaintSubmittedMail;
use App\Mail\SurveySubmittedMail;
use App\Mail\TestNotificationMail;
use App\Repositories\Notification\JsonNotificationRepository;
use Carbon\CarbonImmutable;
use Illuminate\Mail\Mailable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

class EmailDispatcherService
{
    public function __construct(
        private readonly RecipientManagerService $recipientManager,
        private readonly JsonNotificationRepository $repository
    ) {}

    /**
     * Kirim notifikasi Survei Baru (dan otomatis naikkan ke Alert Skor < 4 bila ada skor kepuasan < 4).
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function dispatchSurvey(array $payload): array
    {
        $lowScoreItems = $this->extractLowScoreItems($payload);
        $hasLowScore = count($lowScoreItems) > 0;
        $eventType = $hasLowScore ? 'survey_low_score' : 'survey_submitted';

        $recipients = $this->recipientManager->resolveRecipientsForSurvey($hasLowScore);
        $project = trim((string) ($payload['project_name'] ?? 'Survei Umum'));
        $subjectTemplate = (string) config(
            $hasLowScore
                ? 'kawan_notifications.subjects.survey_low_score'
                : 'kawan_notifications.subjects.survey_submitted',
            '[KAWAN LRS] Survei Kepuasan Baru — :project'
        );
        $subject = str_replace(':project', $project, $subjectTemplate);

        $mailPayload = [
            'project_name' => $project,
            'project_code' => trim((string) ($payload['project_code'] ?? '')),
            'respondent_name' => trim((string) ($payload['respondent_name'] ?? 'Responden')),
            'category_id' => strtoupper(trim((string) ($payload['category_id'] ?? ''))),
            'category_name' => trim((string) ($payload['category_name'] ?? '')),
            'avg_importance' => $payload['avg_importance'] ?? null,
            'avg_satisfaction' => $payload['avg_satisfaction'] ?? null,
            'has_low_score' => $hasLowScore,
            'low_score_items' => $lowScoreItems,
            'general_notes' => trim((string) ($payload['general_notes'] ?? '')),
            'submitted_at_wib' => $this->formatWibTimestamp($payload['submitted_at'] ?? null),
            'admin_url' => url('/admin#data-survei'),
        ];

        $summary = sprintf(
            '%s · Kat %s · %s%s',
            $project,
            $mailPayload['category_id'] ?: '-',
            $mailPayload['respondent_name'],
            $hasLowScore ? ' (Skor < 4: '.count($lowScoreItems).' indikator)' : ''
        );

        return $this->sendToRecipients(
            recipients: $recipients,
            eventType: $eventType,
            subject: $subject,
            summary: $summary,
            mailableFactory: static fn (array $recipient): Mailable => new SurveySubmittedMail(
                subjectLine: $subject,
                payload: $mailPayload,
                recipient: $recipient
            )
        );
    }

    /**
     * Kirim notifikasi Keluhan / Pengaduan Baru.
     *
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function dispatchComplaint(array $payload): array
    {
        $recipients = $this->recipientManager->resolveRecipientsForComplaint();
        $project = trim((string) ($payload['project_name'] ?? 'Umum / Non-Proyek'));
        $subjectTemplate = (string) config(
            'kawan_notifications.subjects.complaint_submitted',
            '[KAWAN LRS · Keluhan Baru] :project'
        );
        $subject = str_replace(':project', $project, $subjectTemplate);

        $mailPayload = [
            'ticket_id' => trim((string) ($payload['ticket_id'] ?? '')),
            'project_name' => $project,
            'project_code' => trim((string) ($payload['project_code'] ?? '')),
            'reporter_name' => trim((string) ($payload['reporter_name'] ?? 'Pelapor')),
            'reporter_contact' => trim((string) ($payload['reporter_contact'] ?? '-')),
            'category' => trim((string) ($payload['category'] ?? 'Teknis')),
            'description' => trim((string) ($payload['description'] ?? '')),
            'submitted_at_wib' => $this->formatWibTimestamp($payload['submitted_at'] ?? null),
            'admin_url' => url('/admin#keluhan'),
        ];

        $summary = sprintf(
            '%s · %s · %s',
            $project,
            $mailPayload['category'],
            Str::limit($mailPayload['description'], 80)
        );

        return $this->sendToRecipients(
            recipients: $recipients,
            eventType: 'complaint_submitted',
            subject: $subject,
            summary: $summary,
            mailableFactory: static fn (array $recipient): Mailable => new ComplaintSubmittedMail(
                subjectLine: $subject,
                payload: $mailPayload,
                recipient: $recipient
            )
        );
    }

    /**
     * Kirim email uji coba khusus ke 1 penerima terdaftar.
     *
     * @return array<string, mixed>|null
     */
    public function sendTestEmail(string $recipientId): ?array
    {
        $recipient = $this->recipientManager->findRecipient($recipientId);
        if ($recipient === null) {
            return null;
        }

        $subject = (string) config(
            'kawan_notifications.subjects.test_email',
            '[KAWAN LRS] Uji Coba Notifikasi Email Aktif'
        );

        $mailer = (string) config('mail.default', 'log');
        $sentAtWib = $this->formatWibTimestamp(null);

        $result = $this->sendToRecipients(
            recipients: [$recipient],
            eventType: 'test_email',
            subject: $subject,
            summary: "Uji coba pengiriman ke {$recipient['name']} ({$recipient['email']})",
            mailableFactory: static fn (array $target): Mailable => new TestNotificationMail(
                subjectLine: $subject,
                recipient: $target,
                mailerDriver: $mailer,
                sentAtWib: $sentAtWib
            )
        );

        return $result;
    }

    /**
     * @param  array<int, array<string, mixed>>  $recipients
     * @param  callable(array<string, mixed>): Mailable  $mailableFactory
     * @return array<string, mixed>
     */
    private function sendToRecipients(
        array $recipients,
        string $eventType,
        string $subject,
        string $summary,
        callable $mailableFactory
    ): array {
        $mailer = (string) config('mail.default', 'log');
        $sentCount = 0;
        $failedCount = 0;
        $details = [];

        foreach ($recipients as $recipient) {
            $email = (string) ($recipient['email'] ?? '');
            if ($email === '') {
                continue;
            }

            $status = $mailer === 'log' ? 'logged' : 'sent';
            $errorMessage = null;

            try {
                $recipientName = trim((string) ($recipient['name'] ?? ''));
                Mail::to($email, $recipientName !== '' ? $recipientName : null)->send($mailableFactory($recipient));
                $sentCount++;
            } catch (Throwable $e) {
                $status = 'failed';
                $errorMessage = Str::limit($e->getMessage(), 220);
                $failedCount++;
            }

            $logEntry = [
                'id' => 'nlog_'.Str::lower(Str::random(10)),
                'event_type' => $eventType,
                'recipient_email' => $email,
                'subject' => $subject,
                'status' => $status,
                'error_message' => $errorMessage,
                'payload_summary' => $summary,
                'sent_at' => $this->nowWibIso(),
            ];

            $this->repository->appendLog($logEntry);
            $details[] = $logEntry;
        }

        return [
            'event_type' => $eventType,
            'mailer' => $mailer,
            'targeted' => count($recipients),
            'sent' => $sentCount,
            'failed' => $failedCount,
            'logs' => $details,
        ];
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<int, array<string, mixed>>
     */
    private function extractLowScoreItems(array $payload): array
    {
        $items = [];
        $answers = is_array($payload['answers'] ?? null) ? $payload['answers'] : [];

        foreach ($answers as $ans) {
            if (! is_array($ans)) {
                continue;
            }
            $sat = isset($ans['kepuasan']) ? (int) $ans['kepuasan'] : null;
            if ($sat !== null && $sat > 0 && $sat < 4) {
                $items[] = [
                    'question_id' => strtoupper(trim((string) ($ans['question_id'] ?? '-'))),
                    'kepentingan' => isset($ans['kepentingan']) ? (int) $ans['kepentingan'] : null,
                    'kepuasan' => $sat,
                    'reason' => trim((string) ($ans['reason'] ?? '')),
                ];
            }
        }

        // Dukung juga payload ringkas low_score_items bila dikirim langsung
        if ($items === [] && is_array($payload['low_score_items'] ?? null)) {
            foreach ($payload['low_score_items'] as $row) {
                if (! is_array($row)) {
                    continue;
                }
                $sat = isset($row['kepuasan']) ? (int) $row['kepuasan'] : 0;
                if ($sat > 0 && $sat < 4) {
                    $items[] = [
                        'question_id' => strtoupper(trim((string) ($row['question_id'] ?? '-'))),
                        'kepentingan' => isset($row['kepentingan']) ? (int) $row['kepentingan'] : null,
                        'kepuasan' => $sat,
                        'reason' => trim((string) ($row['reason'] ?? '')),
                    ];
                }
            }
        }

        return $items;
    }

    private function nowWibIso(): string
    {
        $tz = (string) config('kawan_notifications.brand.timezone', 'Asia/Jakarta');

        return CarbonImmutable::now($tz)->toIso8601String();
    }

    private function formatWibTimestamp(mixed $dateInput): string
    {
        $tz = (string) config('kawan_notifications.brand.timezone', 'Asia/Jakarta');

        try {
            $dt = is_string($dateInput) && trim($dateInput) !== ''
                ? CarbonImmutable::parse($dateInput)->setTimezone($tz)
                : CarbonImmutable::now($tz);
        } catch (Throwable) {
            $dt = CarbonImmutable::now($tz);
        }

        return $dt->locale('id')->translatedFormat('d F Y • H.i').' WIB';
    }
}
