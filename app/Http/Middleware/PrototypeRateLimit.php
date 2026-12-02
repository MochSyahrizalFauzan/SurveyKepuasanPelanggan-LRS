<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class PrototypeRateLimit
{
    /**
     * Batasi laju permintaan per IP menggunakan stateless RateLimiter (aman untuk serverless).
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, int $maxAttempts = 60, int $decaySeconds = 60): Response
    {
        $clientIp = $request->ip() ?? '127.0.0.1';
        $key = sprintf('lrs_proto:%s:%s', sha1($request->path()), $clientIp);

        $limited = false;
        $retryAfter = $decaySeconds;
        $remaining = $maxAttempts;

        try {
            if (RateLimiter::tooManyAttempts($key, $maxAttempts)) {
                $limited = true;
                $retryAfter = max(1, RateLimiter::availableIn($key));
            } else {
                RateLimiter::hit($key, $decaySeconds);
                $remaining = max(0, RateLimiter::remaining($key, $maxAttempts));
            }
        } catch (Throwable) {
            // Abaikan kegagalan cache driver pada lingkungan read-only/serverless agar halaman tetap tersedia.
            return $next($request);
        }

        if ($limited) {
            if ($request->is('api/*') || $request->expectsJson()) {
                return response()->json([
                    'message' => 'Terlalu banyak permintaan dari alamat IP Anda. Silakan coba beberapa saat lagi.',
                    'ip' => $clientIp,
                    'retry_after_seconds' => $retryAfter,
                ], 429)->withHeaders([
                    'Retry-After' => (string) $retryAfter,
                    'X-RateLimit-Limit' => (string) $maxAttempts,
                    'X-RateLimit-Remaining' => '0',
                ]);
            }

            return response(
                'Terlalu banyak permintaan dari alamat IP Anda. Silakan tunggu beberapa saat sebelum mencoba kembali.',
                429,
                [
                    'Retry-After' => (string) $retryAfter,
                    'X-RateLimit-Limit' => (string) $maxAttempts,
                    'X-RateLimit-Remaining' => '0',
                ]
            );
        }

        $response = $next($request);
        $response->headers->set('X-RateLimit-Limit', (string) $maxAttempts);
        $response->headers->set('X-RateLimit-Remaining', (string) $remaining);

        return $response;
    }
}
