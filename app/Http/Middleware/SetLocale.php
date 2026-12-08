<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    /**
     * Sinkronkan bahasa portal klien dari parameter URL (?lang=id|en) ke session & App locale.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $queryLang = $request->query('lang');

        if (is_string($queryLang) && in_array($queryLang, ['id', 'en'], true)) {
            session(['locale' => $queryLang]);
            app()->setLocale($queryLang);
        } else {
            $sessionLocale = session('locale', 'id');
            $resolvedLocale = in_array($sessionLocale, ['id', 'en'], true) ? $sessionLocale : 'id';
            app()->setLocale($resolvedLocale);
        }

        return $next($request);
    }
}
