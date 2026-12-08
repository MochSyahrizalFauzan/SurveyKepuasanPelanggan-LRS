<?php

namespace App\Http\Controllers;

use App\Services\QrLinkRegistryStore;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class ClientPortalController extends Controller
{
    /**
     * Normalisasi berbagai representasi kode/slug kategori survei menjadi A, B, atau C.
     */
    private function normalizeCategoryCode(?string $raw): ?string
    {
        if ($raw === null) {
            return null;
        }

        $value = mb_strtolower(trim($raw));
        if ($value === '' || $value === 'all' || $value === 'semua' || $value === 'semua_lingkup') {
            return null;
        }

        $normalized = str_replace([' ', '-', '&'], '_', $value);
        $normalized = preg_replace('/_+/', '_', $normalized) ?? $normalized;

        return match ($normalized) {
            'a', 'layanan_dukungan', 'layanan_dan_dukungan', 'layanan', 'services_support', 'services_and_support' => 'A',
            'b', 'pelaksanaan_proyek', 'proyek', 'project_execution' => 'B',
            'c', 'masa_pemeliharaan', 'pemeliharaan', 'maintenance_period', 'maintenance' => 'C',
            default => null,
        };
    }

    /**
     * Tampilkan halaman gerbang pemilihan awal (Decision Gate) KAWAN LRS.
     */
    public function gateway(Request $request, QrLinkRegistryStore $registry): View
    {
        $queryParams = $request->query();
        $qrLookup = $request->query('short_code') ?? $request->query('qr') ?? $request->query('qr_id');
        $qrRecord = null;
        if ((is_string($qrLookup) || is_numeric($qrLookup)) && trim((string) $qrLookup) !== '') {
            $qrRecord = $registry->find(trim((string) $qrLookup));
        }

        $modeValue = mb_strtolower(trim((string) (
            $request->query('mode')
            ?? $request->query('type')
            ?? ($qrRecord['mode'] ?? $qrRecord['qr_type'] ?? $qrRecord['type'] ?? '')
        )));
        $resolvedQrId = strtoupper(trim((string) ($qrRecord['qr_id'] ?? $qrLookup ?? '')));
        $resolvedShortCode = mb_strtolower(trim((string) ($qrRecord['short_code'] ?? $qrLookup ?? '')));
        $isGeneral = $modeValue === 'general'
            || $resolvedQrId === 'QR-GENERAL'
            || $resolvedShortCode === 'qr-general';

        $rawCategory = $request->query('auto_category')
            ?? $request->query('category')
            ?? $request->query('kategori')
            ?? ($qrRecord['category_id'] ?? $qrRecord['category'] ?? null);
        $presetCategory = ! $isGeneral
            ? $this->normalizeCategoryCode(is_string($rawCategory) || is_numeric($rawCategory) ? (string) $rawCategory : null)
            : null;

        $surveyQuery = $queryParams;
        if ($presetCategory !== null) {
            $surveyQuery['auto_category'] = $presetCategory;
        } else {
            unset($surveyQuery['auto_category']);
        }

        return view('clients.gateway', [
            'locale' => app()->getLocale(),
            'queryParams' => $queryParams,
            'surveyUrl' => route('survey.index', $surveyQuery),
            'complaintUrl' => route('complaint.create', $queryParams),
            'presetCategory' => $presetCategory,
            'isGeneralQr' => $isGeneral,
            'qrRecord' => $qrRecord,
        ]);
    }

    /**
     * Tampilkan halaman portal klien (Survei, Masukan, dan Keluhan).
     *
     * Halaman ini beroperasi secara Zero-Login pada fase prototipe,
     * merender kuesioner dari konfigurasi dan menyimpan interaksi ke localStorage.
     */
    public function index(): View
    {
        /** @var array<int, array{code: string, name: string, name_en?: string, icon: string, badge_class: string, description?: string, description_en?: string, indicators: array<int, array{code: string, text: string, text_en?: string}>}> $categories */
        $categories = config('survey.categories', []);
        $clientName = 'Bapak/Ibu PIC';

        // Hitung total pertanyaan untuk progress bar (21 pertanyaan * 2 metrik = 42 input)
        $totalQuestions = 0;
        foreach ($categories as $category) {
            $totalQuestions += count($category['indicators']);
        }
        $totalInputs = $totalQuestions * 2;

        return view('clients.form', [
            'categories' => $categories,
            'clientName' => $clientName,
            'totalQuestions' => $totalQuestions,
            'totalInputs' => $totalInputs,
            'isGeneralMode' => request()->query('mode') === 'general',
        ]);
    }

    /**
     * Tampilkan halaman Verifikasi Akses Klien (Zero-Login via Nomor Kontrak / Token).
     */
    public function verify(): View
    {
        return view('clients.verify');
    }

    /**
     * Redirect short QR links to the client form without exposing project metadata in the URL.
     */
    public function shortQr(Request $request, string $code): RedirectResponse
    {
        $query = ['short_code' => $code];
        $allowedQueryParameters = [
            'qr_id',
            'qr',
            'exp',
            'expires_at',
            'type',
            'mode',
            'prj',
            'ctr',
            'cln',
            'pic',
            'personel',
            'category',
            'kategori',
            'auto_category',
            'lang',
            'source',
            'session',
            'visit',
        ];

        foreach ($allowedQueryParameters as $key) {
            $value = $request->query($key);
            if ((is_string($value) || is_numeric($value)) && strlen((string) $value) <= 255) {
                $query[$key] = (string) $value;
            }
        }

        return redirect()->route('portal.gateway', $query);
    }

    /**
     * Tampilkan halaman mandiri Pusat Keluhan Klien (Zero-Login).
     */
    public function complaint(): View
    {
        return view('clients.complaint');
    }
}
