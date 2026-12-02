<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SecurityContextController extends Controller
{
    /**
     * Kembalikan konteks keamanan ringan (IP terdeteksi dan waktu server WIB).
     */
    public function __invoke(Request $request): JsonResponse
    {
        return response()->json([
            'ip' => $request->ip() ?? '127.0.0.1',
            'server_time_wib' => now('Asia/Jakarta')->toIso8601String(),
        ]);
    }
}
