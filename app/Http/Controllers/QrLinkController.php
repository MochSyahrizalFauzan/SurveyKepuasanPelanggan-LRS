<?php

namespace App\Http\Controllers;

use App\Services\QrLinkRegistryStore;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class QrLinkController extends Controller
{
    private const PAYLOAD_FIELDS = [
        'id',
        'qr_id',
        'short_code',
        'title',
        'project_name',
        'project',
        'project_code',
        'contract_number',
        'client_name',
        'respondent_name',
        'client_institution',
        'client_section',
        'client_role',
        'client_phone',
        'pic_name',
        'personnel_name',
        'personnel',
        'category',
        'category_id',
        'category_name',
        'mode',
        'qr_type',
        'type',
        'expiry_preset',
        'expires_at',
        'expires_at_ms',
        'is_revoked',
        'revoked_reason',
        'open_count',
        'submit_count',
        'last_opened_at',
        'last_submitted_at',
        'last_device',
        'visit_logs',
    ];

    public function __construct(private QrLinkRegistryStore $registry) {}

    public function sync(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:500'],
            'items.*' => ['required', 'array'],
            'items.*.short_code' => ['required', 'string', 'regex:/\A[A-Za-z0-9_-]{4,64}\z/'],
            'items.*.qr_id' => ['required', 'string', 'max:100'],
            'items.*.id' => ['nullable', 'string', 'max:100'],
            'items.*.title' => ['nullable', 'string', 'max:255'],
            'items.*.project_name' => ['nullable', 'string', 'max:255'],
            'items.*.project' => ['nullable', 'string', 'max:255'],
            'items.*.project_code' => ['nullable', 'string', 'max:100'],
            'items.*.contract_number' => ['nullable', 'string', 'max:100'],
            'items.*.client_name' => ['nullable', 'string', 'max:255'],
            'items.*.respondent_name' => ['nullable', 'string', 'max:255'],
            'items.*.client_institution' => ['nullable', 'string', 'max:255'],
            'items.*.client_section' => ['nullable', 'string', 'max:255'],
            'items.*.client_role' => ['nullable', 'string', 'max:255'],
            'items.*.client_phone' => ['nullable', 'string', 'max:32'],
            'items.*.pic_name' => ['nullable', 'string', 'max:255'],
            'items.*.personnel_name' => ['nullable', 'string', 'max:255'],
            'items.*.personnel' => ['nullable', 'string', 'max:255'],
            'items.*.category' => ['nullable', 'string', 'max:100'],
            'items.*.category_id' => ['nullable', 'string', 'max:100'],
            'items.*.category_name' => ['nullable', 'string', 'max:255'],
            'items.*.mode' => ['nullable', 'string', 'in:general,project'],
            'items.*.qr_type' => ['nullable', 'string', 'in:general,project'],
            'items.*.type' => ['nullable', 'string', 'in:general,project'],
            'items.*.expiry_preset' => ['nullable', 'string', 'max:50'],
            'items.*.expires_at' => ['nullable', 'date'],
            'items.*.expires_at_ms' => ['nullable', 'integer', 'min:0'],
            'items.*.is_revoked' => ['sometimes', 'boolean'],
            'items.*.revoked_reason' => ['nullable', 'string', 'max:500'],
            'items.*.open_count' => ['sometimes', 'integer', 'min:0'],
            'items.*.submit_count' => ['sometimes', 'integer', 'min:0'],
            'items.*.last_opened_at' => ['nullable', 'date'],
            'items.*.last_submitted_at' => ['nullable', 'date'],
            'items.*.last_device' => ['nullable', 'string', 'max:32'],
            'items.*.visit_logs' => ['sometimes', 'array', 'max:50'],
            'items.*.visit_logs.*' => ['array'],
            'items.*.visit_logs.*.visit_id' => ['required', 'string', 'max:120'],
            'items.*.visit_logs.*.status' => ['required', 'string', 'in:opened,submitted'],
            'items.*.visit_logs.*.opened_at' => ['nullable', 'date'],
            'items.*.visit_logs.*.submitted_at' => ['nullable', 'date'],
            'items.*.visit_logs.*.device' => ['nullable', 'string', 'max:32'],
        ]);
        $shortCodes = array_map(
            static fn (array $item): string => mb_strtolower($item['short_code']),
            $validated['items']
        );
        $qrIds = array_map(
            static fn (array $item): string => mb_strtolower($item['qr_id']),
            $validated['items']
        );
        if (
            count(array_unique($shortCodes)) !== count($shortCodes)
            || count(array_unique($qrIds)) !== count($qrIds)
        ) {
            throw ValidationException::withMessages([
                'items' => ['QR short codes and QR IDs must be unique within a sync request.'],
            ]);
        }

        $items = [];
        foreach ($validated['items'] as $item) {
            $shortCode = mb_strtolower(trim($item['short_code']));
            $expiresAtMs = isset($item['expires_at_ms'])
                ? (int) $item['expires_at_ms']
                : (isset($item['expires_at']) ? (int) (strtotime($item['expires_at']) * 1000) : null);
            $payload = array_intersect_key($item, array_flip(self::PAYLOAD_FIELDS));
            $payload['short_code'] = $shortCode;
            $payload['expires_at_ms'] = $expiresAtMs;
            $payload['is_revoked'] = (bool) ($item['is_revoked'] ?? false);
            $payload['revoked_reason'] = $item['revoked_reason'] ?? null;
            $payload['visit_logs'] = array_map(
                static fn (array $visit): array => array_intersect_key(
                    $visit,
                    array_flip(['visit_id', 'status', 'opened_at', 'submitted_at', 'device'])
                ),
                $item['visit_logs'] ?? []
            );

            $items[] = $payload;
        }

        $result = $this->registry->synchronize($items);

        return response()->json($result);
    }

    public function show(string $code): JsonResponse
    {
        $record = $this->registry->find($code);
        if ($record === null) {
            return response()->json([
                'exists' => false,
                'valid' => false,
                'reason' => 'not_found',
            ], 404);
        }

        $reason = $this->registry->accessReason($record);
        $expiresAtMs = isset($record['expires_at_ms']) ? (int) $record['expires_at_ms'] : null;
        $expiresAt = $record['expires_at'] ?? ($expiresAtMs === null ? null : gmdate('c', intdiv($expiresAtMs, 1000)));

        $record['expires_at'] = $expiresAt;
        $record['expires_at_ms'] = $expiresAtMs;
        $record['is_revoked'] = (bool) ($record['is_revoked'] ?? false);

        return response()->json([
            'exists' => true,
            'valid' => $reason === 'active',
            'reason' => $reason,
            'qr_id' => $record['qr_id'],
            'item' => $record,
            'expires_at' => $expiresAt,
            'expires_at_ms' => $expiresAtMs,
            'revoked_reason' => $record['revoked_reason'] ?? null,
        ]);
    }

    public function visit(Request $request, string $code): JsonResponse
    {
        $validated = $request->validate([
            'visit_id' => ['required', 'string', 'max:120'],
            'device' => ['nullable', 'string', 'max:32'],
        ]);
        $result = $this->registry->recordVisit($code, $validated);

        if ($result === null) {
            return response()->json([
                'exists' => false,
                'valid' => false,
                'reason' => 'not_found',
            ], 404);
        }

        $record = $result['record'];
        $reason = $result['reason'];
        $expiresAtMs = isset($record['expires_at_ms']) ? (int) $record['expires_at_ms'] : null;
        $expiresAt = $record['expires_at'] ?? ($expiresAtMs === null ? null : gmdate('c', intdiv($expiresAtMs, 1000)));

        return response()->json([
            'exists' => true,
            'valid' => $reason === 'active',
            'reason' => $reason,
            'recorded' => $result['recorded'],
            'item' => $record,
            'expires_at' => $expiresAt,
            'expires_at_ms' => $expiresAtMs,
            'revoked_reason' => $record['revoked_reason'] ?? null,
        ], $reason === 'active' ? 200 : 410);
    }

    public function destroy(string $code): JsonResponse
    {
        return response()->json([
            'deleted' => $this->registry->delete($code),
        ]);
    }
}
