<?php

namespace App\Support;

use Carbon\Carbon;
use DateTimeInterface;

class ConfirmationDateTime
{
    private const ID_MONTHS = [
        1 => 'Januari',
        2 => 'Februari',
        3 => 'Maret',
        4 => 'April',
        5 => 'Mei',
        6 => 'Juni',
        7 => 'Juli',
        8 => 'Agustus',
        9 => 'September',
        10 => 'Oktober',
        11 => 'November',
        12 => 'Desember',
    ];

    private const EN_MONTHS = [
        1 => 'January',
        2 => 'February',
        3 => 'March',
        4 => 'April',
        5 => 'May',
        6 => 'June',
        7 => 'July',
        8 => 'August',
        9 => 'September',
        10 => 'October',
        11 => 'November',
        12 => 'December',
    ];

    /**
     * Format timestamp ke format lengkap WIB (Asia/Jakarta) sesuai bahasa aktif (id/en).
     */
    public static function formatWib(DateTimeInterface|string|null $timestamp = null, string $locale = 'id'): string
    {
        $carbon = $timestamp instanceof DateTimeInterface
            ? Carbon::instance($timestamp)
            : ($timestamp !== null && trim($timestamp) !== '' ? Carbon::parse($timestamp) : Carbon::now());

        $wib = $carbon->copy()->timezone('Asia/Jakarta');
        $isEn = strtolower(trim($locale)) === 'en';

        $day = $wib->format('d');
        $monthNum = (int) $wib->format('n');
        $monthName = $isEn
            ? (self::EN_MONTHS[$monthNum] ?? $wib->format('F'))
            : (self::ID_MONTHS[$monthNum] ?? $wib->format('F'));
        $year = $wib->format('Y');
        $time = $isEn ? $wib->format('H:i') : $wib->format('H.i');

        return "{$day} {$monthName} {$year} • {$time} WIB";
    }
}
