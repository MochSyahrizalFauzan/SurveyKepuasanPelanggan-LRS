<?php

namespace App\Http\Controllers;

use App\Services\Notification\EmailDispatcherService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationDispatchController extends Controller
{
    public function __construct(
        private readonly EmailDispatcherService $dispatcher
    ) {}

    /**
     * Endpoint ringan & fail-safe dari form /survei & /keluhan.
     * KEAMANAN: Tidak pernah menerima daftar email tujuan dari browser;
     * seluruh penerima 100% dibaca dari storage/app/kawan/notification_recipients.json.
     */
    public function dispatch(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'event_type' => ['required', 'string', 'in:survey,complaint'],
            'project_name' => ['nullable', 'string', 'max:200'],
            'project_code' => ['nullable', 'string', 'max:80'],
            'respondent_name' => ['nullable', 'string', 'max:150'],
            'category_id' => ['nullable', 'string', 'max:10'],
            'category_name' => ['nullable', 'string', 'max:120'],
            'avg_importance' => ['nullable', 'numeric', 'min:0', 'max:5'],
            'avg_satisfaction' => ['nullable', 'numeric', 'min:0', 'max:5'],
            'general_notes' => ['nullable', 'string', 'max:2000'],
            'submitted_at' => ['nullable', 'string', 'max:64'],
            'answers' => ['nullable', 'array', 'max:30'],
            'answers.*.question_id' => ['nullable', 'string', 'max:10'],
            'answers.*.kepentingan' => ['nullable', 'integer', 'min:1', 'max:5'],
            'answers.*.kepuasan' => ['nullable', 'integer', 'min:1', 'max:5'],
            'answers.*.reason' => ['nullable', 'string', 'max:1000'],
            // Field khusus keluhan
            'ticket_id' => ['nullable', 'string', 'max:60'],
            'reporter_name' => ['nullable', 'string', 'max:150'],
            'reporter_contact' => ['nullable', 'string', 'max:150'],
            'category' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:3000'],
        ]);

        // Ambil hanya field tervalidasi (abaikan field asing seperti recipients/to/emails dari klien)
        $result = $validated['event_type'] === 'complaint'
            ? $this->dispatcher->dispatchComplaint($validated)
            : $this->dispatcher->dispatchSurvey($validated);

        return response()->json([
            'ok' => true,
            'event_type' => $result['event_type'],
            'targeted' => $result['targeted'],
            'sent' => $result['sent'],
            'failed' => $result['failed'],
        ]);
    }
}
