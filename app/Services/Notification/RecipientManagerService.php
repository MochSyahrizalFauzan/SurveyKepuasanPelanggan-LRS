<?php

namespace App\Services\Notification;

use App\Repositories\Notification\JsonNotificationRepository;
use Carbon\CarbonImmutable;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class RecipientManagerService
{
    public function __construct(
        private readonly JsonNotificationRepository $repository
    ) {}

    /**
     * @return array<int, array<string, mixed>>
     */
    public function listRecipients(): array
    {
        return $this->repository->getRecipients();
    }

    /**
     * @return array<string, mixed>|null
     */
    public function findRecipient(string $id): ?array
    {
        foreach ($this->repository->getRecipients() as $recipient) {
            if (($recipient['id'] ?? '') === $id) {
                return $recipient;
            }
        }

        return null;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public function createRecipient(array $data): array
    {
        $recipients = $this->repository->getRecipients();
        $email = strtolower(trim((string) ($data['email'] ?? '')));

        $this->assertUniqueEmail($recipients, $email);

        $now = $this->nowWibIso();
        $record = [
            'id' => 'rcp_'.Str::lower(Str::random(10)),
            'name' => trim((string) ($data['name'] ?? '')),
            'email' => $email,
            'is_active' => (bool) ($data['is_active'] ?? true),
            'notify_survey' => (bool) ($data['notify_survey'] ?? true),
            'notify_low_score' => (bool) ($data['notify_low_score'] ?? true),
            'notify_complaint' => (bool) ($data['notify_complaint'] ?? true),
            'notes' => trim((string) ($data['notes'] ?? '')),
            'created_at' => $now,
            'updated_at' => $now,
        ];

        $recipients[] = $record;
        $this->repository->saveRecipients($recipients);

        return $record;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>|null
     */
    public function updateRecipient(string $id, array $data): ?array
    {
        $recipients = $this->repository->getRecipients();
        $targetIndex = null;

        foreach ($recipients as $idx => $recipient) {
            if (($recipient['id'] ?? '') === $id) {
                $targetIndex = $idx;
                break;
            }
        }

        if ($targetIndex === null) {
            return null;
        }

        $current = $recipients[$targetIndex];
        $email = array_key_exists('email', $data)
            ? strtolower(trim((string) $data['email']))
            : strtolower((string) ($current['email'] ?? ''));

        $this->assertUniqueEmail($recipients, $email, $id);

        $updated = [
            'id' => $current['id'],
            'name' => array_key_exists('name', $data) ? trim((string) $data['name']) : ($current['name'] ?? ''),
            'email' => $email,
            'is_active' => array_key_exists('is_active', $data) ? (bool) $data['is_active'] : (bool) ($current['is_active'] ?? true),
            'notify_survey' => array_key_exists('notify_survey', $data) ? (bool) $data['notify_survey'] : (bool) ($current['notify_survey'] ?? false),
            'notify_low_score' => array_key_exists('notify_low_score', $data) ? (bool) $data['notify_low_score'] : (bool) ($current['notify_low_score'] ?? false),
            'notify_complaint' => array_key_exists('notify_complaint', $data) ? (bool) $data['notify_complaint'] : (bool) ($current['notify_complaint'] ?? false),
            'notes' => array_key_exists('notes', $data) ? trim((string) $data['notes']) : ($current['notes'] ?? ''),
            'created_at' => $current['created_at'] ?? $this->nowWibIso(),
            'updated_at' => $this->nowWibIso(),
        ];

        $recipients[$targetIndex] = $updated;
        $this->repository->saveRecipients($recipients);

        return $updated;
    }

    /**
     * Toggle status is_active dan/atau event flags secara instan.
     *
     * @param  array<string, bool>  $toggles
     * @return array<string, mixed>|null
     */
    public function toggleRecipient(string $id, array $toggles): ?array
    {
        $current = $this->findRecipient($id);
        if ($current === null) {
            return null;
        }

        $allowed = ['is_active', 'notify_survey', 'notify_low_score', 'notify_complaint'];
        $payload = [];

        foreach ($allowed as $field) {
            if (array_key_exists($field, $toggles)) {
                $payload[$field] = (bool) $toggles[$field];
            }
        }

        // Jika tidak ada field dikirim, balikkan saklar master is_active
        if ($payload === []) {
            $payload['is_active'] = ! (bool) ($current['is_active'] ?? true);
        }

        return $this->updateRecipient($id, $payload);
    }

    public function deleteRecipient(string $id): bool
    {
        $recipients = $this->repository->getRecipients();
        $filtered = array_values(array_filter(
            $recipients,
            static fn (array $r): bool => ($r['id'] ?? '') !== $id
        ));

        if (count($filtered) === count($recipients)) {
            return false;
        }

        $this->repository->saveRecipients($filtered);

        return true;
    }

    /**
     * Resolve penerima aktif untuk event Survei (dengan deduplikasi email).
     * Saklar master is_active === false selalu diabaikan total.
     *
     * @return array<int, array<string, mixed>>
     */
    public function resolveRecipientsForSurvey(bool $hasLowScore): array
    {
        $matched = [];
        $seen = [];

        foreach ($this->repository->getRecipients() as $recipient) {
            if (! (bool) ($recipient['is_active'] ?? false)) {
                continue;
            }

            $wantsSurvey = (bool) ($recipient['notify_survey'] ?? false);
            $wantsLowScore = (bool) ($recipient['notify_low_score'] ?? false);

            $eligible = $hasLowScore
                ? ($wantsSurvey || $wantsLowScore)
                : $wantsSurvey;

            if (! $eligible) {
                continue;
            }

            $emailKey = strtolower(trim((string) ($recipient['email'] ?? '')));
            if ($emailKey === '' || isset($seen[$emailKey])) {
                continue;
            }

            $seen[$emailKey] = true;
            $matched[] = $recipient;
        }

        return $matched;
    }

    /**
     * Resolve penerima aktif untuk event Keluhan Baru (dengan deduplikasi email).
     *
     * @return array<int, array<string, mixed>>
     */
    public function resolveRecipientsForComplaint(): array
    {
        $matched = [];
        $seen = [];

        foreach ($this->repository->getRecipients() as $recipient) {
            if (! (bool) ($recipient['is_active'] ?? false)) {
                continue;
            }

            if (! (bool) ($recipient['notify_complaint'] ?? false)) {
                continue;
            }

            $emailKey = strtolower(trim((string) ($recipient['email'] ?? '')));
            if ($emailKey === '' || isset($seen[$emailKey])) {
                continue;
            }

            $seen[$emailKey] = true;
            $matched[] = $recipient;
        }

        return $matched;
    }

    /**
     * @param  array<int, array<string, mixed>>  $recipients
     */
    private function assertUniqueEmail(array $recipients, string $email, ?string $ignoreId = null): void
    {
        foreach ($recipients as $recipient) {
            if ($ignoreId !== null && ($recipient['id'] ?? '') === $ignoreId) {
                continue;
            }
            if (strtolower(trim((string) ($recipient['email'] ?? ''))) === $email) {
                throw ValidationException::withMessages([
                    'email' => ['Alamat email tersebut sudah terdaftar di daftar penerima notifikasi.'],
                ]);
            }
        }
    }

    private function nowWibIso(): string
    {
        $tz = (string) config('kawan_notifications.brand.timezone', 'Asia/Jakarta');

        return CarbonImmutable::now($tz)->toIso8601String();
    }
}
