<?php

namespace App\Repositories\Notification;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Facades\Storage;
use Throwable;

class JsonNotificationRepository
{
    public function getRecipients(): array
    {
        $data = $this->readJson(
            (string) config('kawan_notifications.storage.recipients_path', 'kawan/notification_recipients.json'),
            ['recipients' => []]
        );

        $recipients = $data['recipients'] ?? [];

        return is_array($recipients) ? array_values($recipients) : [];
    }

    /**
     * @param  array<int, array<string, mixed>>  $recipients
     */
    public function saveRecipients(array $recipients): void
    {
        $this->writeJson(
            (string) config('kawan_notifications.storage.recipients_path', 'kawan/notification_recipients.json'),
            ['recipients' => array_values($recipients)]
        );
    }

    public function getLogs(?int $limit = null): array
    {
        $data = $this->readJson(
            (string) config('kawan_notifications.storage.logs_path', 'kawan/notification_logs.json'),
            ['logs' => []]
        );

        $logs = is_array($data['logs'] ?? null) ? array_values($data['logs']) : [];

        if ($limit !== null && $limit > 0) {
            return array_slice($logs, 0, $limit);
        }

        return $logs;
    }

    /**
     * @param  array<string, mixed>  $entry
     */
    public function appendLog(array $entry): void
    {
        $maxLogs = max(1, (int) config('kawan_notifications.storage.max_logs', 100));
        $logs = $this->getLogs();
        array_unshift($logs, $entry);

        if (count($logs) > $maxLogs) {
            $logs = array_slice($logs, 0, $maxLogs);
        }

        $this->writeJson(
            (string) config('kawan_notifications.storage.logs_path', 'kawan/notification_logs.json'),
            ['logs' => $logs]
        );
    }

    public function clearLogs(): void
    {
        $this->writeJson(
            (string) config('kawan_notifications.storage.logs_path', 'kawan/notification_logs.json'),
            ['logs' => []]
        );
    }

    private function disk(): Filesystem
    {
        $diskName = (string) config('kawan_notifications.storage.disk', 'local');

        return Storage::disk($diskName);
    }

    /**
     * @param  array<string, mixed>  $default
     * @return array<string, mixed>
     */
    private function readJson(string $path, array $default): array
    {
        $disk = $this->disk();

        try {
            if (! $disk->exists($path)) {
                $this->writeJson($path, $default);

                return $default;
            }

            $raw = $disk->get($path);
            if (! is_string($raw) || trim($raw) === '') {
                $this->writeJson($path, $default);

                return $default;
            }

            $decoded = json_decode($raw, true);
            if (! is_array($decoded)) {
                $this->writeJson($path, $default);

                return $default;
            }

            return $decoded;
        } catch (Throwable) {
            return $default;
        }
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function writeJson(string $path, array $payload): void
    {
        $disk = $this->disk();
        $encoded = json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        if ($encoded === false) {
            return;
        }

        $dir = dirname($path);
        if ($dir !== '' && $dir !== '.' && ! $disk->exists($dir)) {
            $disk->makeDirectory($dir);
        }

        // Gunakan LOCK_EX saat menulis ke path fisik agar aman dari concurrent writes
        try {
            $fullPath = $disk->path($path);
            $parentDir = dirname($fullPath);
            if (! is_dir($parentDir)) {
                @mkdir($parentDir, 0775, true);
            }
            if (is_dir($parentDir) && is_writable($parentDir)) {
                $written = @file_put_contents($fullPath, $encoded, LOCK_EX);
                if ($written !== false) {
                    return;
                }
            }
        } catch (Throwable) {
            // Fallback ke Storage::put untuk disk non-lokal / fake
        }

        $disk->put($path, $encoded);
    }
}
