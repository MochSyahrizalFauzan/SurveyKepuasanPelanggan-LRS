<?php

namespace App\Services;

use Closure;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use UnexpectedValueException;

class QrLinkRegistryStore
{
    private const REGISTRY_PATH = 'qr-link-registry/records.json';

    /**
     * @param  array<int, array<string, mixed>>  $items
     * @return array{synced: int, items: array<int, array<string, mixed>>}
     */
    public function synchronize(array $items): array
    {
        return $this->withRegistry(true, function (array &$registry) use ($items): array {
            $syncedItems = [];

            foreach ($items as $item) {
                $shortCode = mb_strtolower(trim((string) $item['short_code']));
                $qrId = trim((string) $item['qr_id']);
                $existingKey = $this->findKey($registry, $shortCode)
                    ?? $this->findKey($registry, $qrId);
                $existing = $existingKey === null ? [] : $registry[$existingKey];

                if ($existingKey !== null) {
                    unset($registry[$existingKey]);
                }

                $record = array_merge($existing, $item, [
                    'short_code' => $shortCode,
                    'qr_id' => $qrId,
                    'created_at' => $existing['created_at'] ?? now()->toIso8601String(),
                    'updated_at' => now()->toIso8601String(),
                    'open_count' => max(0, (int) ($existing['open_count'] ?? 0), (int) ($item['open_count'] ?? 0)),
                    'submit_count' => max(0, (int) ($existing['submit_count'] ?? 0), (int) ($item['submit_count'] ?? 0)),
                    'last_opened_at' => $this->latestTimestamp($existing['last_opened_at'] ?? null, $item['last_opened_at'] ?? null),
                    'last_submitted_at' => $this->latestTimestamp($existing['last_submitted_at'] ?? null, $item['last_submitted_at'] ?? null),
                    'last_device' => $this->isLaterTimestamp(
                        $item['last_opened_at'] ?? null,
                        $existing['last_opened_at'] ?? null
                    )
                        ? ($item['last_device'] ?? $existing['last_device'] ?? null)
                        : ($existing['last_device'] ?? $item['last_device'] ?? null),
                    'visit_logs' => $this->mergeVisitLogs(
                        $existing['visit_logs'] ?? [],
                        $item['visit_logs'] ?? []
                    ),
                ]);

                $registry[$shortCode] = $record;
                $syncedItems[] = $record;
            }

            return [
                'synced' => count($syncedItems),
                'items' => $syncedItems,
            ];
        });
    }

    /**
     * @return array<string, mixed>|null
     */
    public function find(string $identifier): ?array
    {
        return $this->withRegistry(false, function (array &$registry) use ($identifier): ?array {
            $key = $this->findKey($registry, $identifier);

            return $key === null ? null : $registry[$key];
        });
    }

    /**
     * @param  array<string, mixed>  $visit
     * @return array{record: array<string, mixed>, reason: string, recorded: bool}|null
     */
    public function recordVisit(string $identifier, array $visit): ?array
    {
        return $this->withRegistry(true, function (array &$registry) use ($identifier, $visit): ?array {
            $key = $this->findKey($registry, $identifier);
            if ($key === null) {
                return null;
            }

            $record = $registry[$key];
            $reason = $this->accessReason($record);
            if ($reason !== 'active') {
                return [
                    'record' => $record,
                    'reason' => $reason,
                    'recorded' => false,
                ];
            }

            $visitLogs = is_array($record['visit_logs'] ?? null) ? $record['visit_logs'] : [];
            foreach ($visitLogs as $existingVisit) {
                if (($existingVisit['visit_id'] ?? null) === $visit['visit_id']) {
                    return [
                        'record' => $record,
                        'reason' => 'active',
                        'recorded' => false,
                    ];
                }
            }

            $openedAt = now()->toIso8601String();
            array_unshift($visitLogs, [
                'visit_id' => $visit['visit_id'],
                'status' => 'opened',
                'opened_at' => $openedAt,
                'submitted_at' => null,
                'duration_seconds' => null,
                'device' => $visit['device'] ?? null,
                'respondent_id' => null,
                'submissions' => [],
            ]);

            $record['open_count'] = max(0, (int) ($record['open_count'] ?? 0)) + 1;
            $record['last_opened_at'] = $openedAt;
            $record['last_device'] = $visit['device'] ?? null;
            $record['visit_logs'] = array_slice($visitLogs, 0, 50);
            $record['updated_at'] = $openedAt;
            $registry[$key] = $record;

            return [
                'record' => $record,
                'reason' => 'active',
                'recorded' => true,
            ];
        });
    }

    public function delete(string $identifier): bool
    {
        return $this->withRegistry(true, function (array &$registry) use ($identifier): bool {
            $key = $this->findKey($registry, $identifier);
            if ($key === null) {
                return false;
            }

            unset($registry[$key]);

            return true;
        });
    }

    /**
     * @param  array<string, mixed>  $record
     */
    public function accessReason(array $record): string
    {
        if ((bool) ($record['is_revoked'] ?? false)) {
            return 'revoked';
        }

        $expiresAtMs = isset($record['expires_at_ms']) ? (int) $record['expires_at_ms'] : null;
        if ($expiresAtMs !== null && $expiresAtMs <= (int) floor(microtime(true) * 1000)) {
            return 'expired';
        }

        return 'active';
    }

    /**
     * @param  array<string, mixed>  $registry
     */
    private function findKey(array $registry, string $identifier): ?string
    {
        $cleanIdentifier = mb_strtolower(trim($identifier));
        if ($cleanIdentifier === '') {
            return null;
        }

        foreach ($registry as $key => $record) {
            if (! is_array($record)) {
                continue;
            }

            if (
                mb_strtolower((string) $key) === $cleanIdentifier
                || mb_strtolower((string) ($record['short_code'] ?? '')) === $cleanIdentifier
                || mb_strtolower((string) ($record['qr_id'] ?? '')) === $cleanIdentifier
            ) {
                return (string) $key;
            }
        }

        return null;
    }

    private function latestTimestamp(mixed $first, mixed $second): ?string
    {
        $firstValue = is_string($first) ? $first : null;
        $secondValue = is_string($second) ? $second : null;
        if ($firstValue === null || $firstValue === '') {
            return $secondValue;
        }
        if ($secondValue === null || $secondValue === '') {
            return $firstValue;
        }

        $firstTime = strtotime($firstValue);
        $secondTime = strtotime($secondValue);

        return $secondTime !== false && ($firstTime === false || $secondTime > $firstTime)
            ? $secondValue
            : $firstValue;
    }

    private function isLaterTimestamp(mixed $candidate, mixed $baseline): bool
    {
        $candidateTime = is_string($candidate) ? strtotime($candidate) : false;
        $baselineTime = is_string($baseline) ? strtotime($baseline) : false;

        return $candidateTime !== false && ($baselineTime === false || $candidateTime > $baselineTime);
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function mergeVisitLogs(mixed $existingLogs, mixed $incomingLogs): array
    {
        $visitsById = [];
        foreach ([$existingLogs, $incomingLogs] as $visitLogs) {
            if (! is_array($visitLogs)) {
                continue;
            }

            foreach ($visitLogs as $visit) {
                if (! is_array($visit) || ! is_string($visit['visit_id'] ?? null)) {
                    continue;
                }

                $visitId = $visit['visit_id'];
                $visitsById[$visitId] = array_merge($visit, $visitsById[$visitId] ?? []);
            }
        }

        $visitLogs = array_values($visitsById);
        usort($visitLogs, static function (array $first, array $second): int {
            return (strtotime((string) ($second['opened_at'] ?? '')) ?: 0)
                <=> (strtotime((string) ($first['opened_at'] ?? '')) ?: 0);
        });

        return array_slice($visitLogs, 0, 50);
    }

    private function withRegistry(bool $write, Closure $operation): mixed
    {
        $disk = Storage::disk('local');
        $disk->makeDirectory(dirname(self::REGISTRY_PATH));
        $path = $disk->path(self::REGISTRY_PATH);
        $handle = fopen($path, 'c+');

        if ($handle === false) {
            throw new RuntimeException('Unable to open the QR link registry file.');
        }

        $lock = $write ? LOCK_EX : LOCK_SH;
        if (! flock($handle, $lock)) {
            fclose($handle);
            throw new RuntimeException('Unable to lock the QR link registry file.');
        }

        try {
            rewind($handle);
            $contents = stream_get_contents($handle);
            if ($contents === false) {
                throw new RuntimeException('Unable to read the QR link registry file.');
            }

            $registry = $contents === '' ? [] : json_decode($contents, true, 512, JSON_THROW_ON_ERROR);
            if (! is_array($registry)) {
                throw new UnexpectedValueException('The QR link registry file must contain a JSON object.');
            }

            $result = $operation($registry);
            if ($write) {
                $encodedRegistry = json_encode($registry, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);
                rewind($handle);
                if (! ftruncate($handle, 0)) {
                    throw new RuntimeException('Unable to truncate the QR link registry file.');
                }
                if (fwrite($handle, $encodedRegistry) !== strlen($encodedRegistry) || ! fflush($handle)) {
                    throw new RuntimeException('Unable to write the QR link registry file.');
                }
            }

            return $result;
        } finally {
            flock($handle, LOCK_UN);
            fclose($handle);
        }
    }
}
