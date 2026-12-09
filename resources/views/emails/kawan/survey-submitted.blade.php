@extends('emails.kawan.layout')

@php
    $isLow = !empty($payload['has_low_score']);
    $avgImp = $payload['avg_importance'] !== null ? (float) $payload['avg_importance'] : null;
    $avgSat = $payload['avg_satisfaction'] !== null ? (float) $payload['avg_satisfaction'] : null;
    $satColor = $avgSat === null ? '#64748b' : ($avgSat >= 4.0 ? '#059669' : ($avgSat >= 3.0 ? '#d97706' : '#dc2626'));
    $satBg = $avgSat === null ? '#f8fafc' : ($avgSat >= 4.0 ? '#ecfdf5' : ($avgSat >= 3.0 ? '#fffbeb' : '#fef2f2'));
@endphp

@section('email_badge')
    @if ($isLow)
        <span style="display:inline-block;padding:5px 10px;border-radius:999px;background-color:#fee2e2;color:#b91c1c;font-size:10px;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;">
            PRIORITAS &lt; 4
        </span>
    @else
        <span style="display:inline-block;padding:5px 10px;border-radius:999px;background-color:#dbeafe;color:#1e40af;font-size:10px;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;">
            SURVEI BARU
        </span>
    @endif
@endsection

@section('email_title')
    {{ $isLow ? ($priorityLabel ?? 'Perhatian: Skor Kepuasan < 4') : 'Notifikasi Survei Kepuasan Pelanggan Baru' }}
@endsection

@section('email_subtitle')
    Diterima pada {{ $payload['submitted_at_wib'] ?? '-' }} melalui Portal KAWAN LRS.
@endsection

@section('email_body')
    <p style="margin:0 0 16px 0;font-size:14px;line-height:1.6;color:#334155;">
        Halo <strong>{{ $recipient['name'] ?? 'Tim LRS' }}</strong>,
    </p>

    @if ($isLow)
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 18px 0;border-radius:12px;background-color:#fef2f2;border:1px solid #fecaca;border-left:4px solid #dc2626;">
            <tr>
                <td style="padding:12px 16px;color:#991b1b;font-size:13px;line-height:1.55;">
                    <strong>{{ $priorityLabel ?? 'Perhatian: Skor Kepuasan < 4' }}</strong><br>
                    Terdapat <strong>{{ count($payload['low_score_items'] ?? []) }} indikator</strong> dengan skor kepuasan di bawah 4 yang memerlukan evaluasi dan tindak lanjut tim terkait.
                </td>
            </tr>
        </table>
    @else
        <p style="margin:0 0 18px 0;font-size:14px;line-height:1.6;color:#475569;">
            Formulir survei kepuasan pelanggan baru telah diterima dan tercatat pada sistem pemantauan mutu <strong>PT Len Railway Systems</strong>.
        </p>
    @endif

    <!-- {{-- 2 Kartu KPI Ringkas (Kepentingan & Kepuasan) --}}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:18px;">
        <tr>
            <td width="48%" valign="top" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;">
                    Rata-rata Kepentingan
                </div>
                <div style="font-size:24px;font-weight:800;color:#0f2757;margin-top:4px;line-height:1.1;">
                    {{ $avgImp !== null ? number_format($avgImp, 2) : '-' }}
                    <span style="font-size:12px;font-weight:600;color:#94a3b8;">/ 5.00</span>
                </div>
            </td>
            <td width="4%">&nbsp;</td>
            <td width="48%" valign="top" style="background-color:{{ $satBg }};border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;">
                <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;">
                    Rata-rata Kepuasan
                </div>
                <div style="font-size:24px;font-weight:800;color:{{ $satColor }};margin-top:4px;line-height:1.1;">
                    {{ $avgSat !== null ? number_format($avgSat, 2) : '-' }}
                    <span style="font-size:12px;font-weight:600;color:#94a3b8;">/ 5.00</span>
                </div>
            </td>
        </tr>
    </table> -->

    {{-- Ringkasan Detail Survei --}}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;margin-bottom:18px;">
        <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;width:34%;">Proyek</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:700;color:#0f172a;">
                {{ $payload['project_name'] ?? '-' }}
                @if (!empty($payload['project_code']))
                    <span style="display:inline-block;margin-left:4px;padding:2px 7px;border-radius:6px;background-color:#e2e8f0;color:#334155;font-size:11px;font-weight:600;">{{ $payload['project_code'] }}</span>
                @endif
            </td>
        </tr>
        <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Responden</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">{{ $payload['respondent_name'] ?? '-' }}</td>
        </tr>
        <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Kategori Survei</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">
                <span style="display:inline-block;padding:2px 8px;border-radius:6px;background-color:#dbeafe;color:#1e40af;font-size:11px;font-weight:800;margin-right:6px;">{{ $payload['category_id'] ?? '-' }}</span>
                {{ $payload['category_name'] ?? '' }}
            </td>
        </tr>
        <tr>
            <td style="padding:11px 16px;font-size:12px;font-weight:700;color:#64748b;">Waktu Diterima</td>
            <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#0f172a;">{{ $payload['submitted_at_wib'] ?? '-' }}</td>
        </tr>
    </table>

    @if (!empty($payload['low_score_items']))
        <div style="margin-bottom:18px;">
            <div style="font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#b91c1c;margin-bottom:8px;">
                Rincian Indikator Skor &lt; 4 &amp; Alasan Pelanggan
            </div>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0;border:1px solid #fecaca;border-radius:12px;overflow:hidden;background-color:#ffffff;">
                @foreach ($payload['low_score_items'] as $item)
                    <tr>
                        <td style="padding:11px 14px;border-bottom:1px solid #fee2e2;font-size:12.5px;color:#0f172a;">
                            <span style="display:inline-block;padding:2px 7px;border-radius:6px;background-color:#fee2e2;color:#b91c1c;font-weight:800;font-size:11px;margin-right:6px;">{{ $item['question_id'] ?? '-' }}</span>
                            <span style="font-weight:700;color:#dc2626;">Skor Kepuasan: {{ $item['kepuasan'] ?? '-' }}/5</span>
                            <div style="margin-top:5px;color:#475569;line-height:1.5;">
                                {{ !empty($item['reason']) ? $item['reason'] : 'Tidak ada alasan tertulis.' }}
                            </div>
                        </td>
                    </tr>
                @endforeach
            </table>
        </div>
    @endif

    @if (!empty($payload['general_notes']))
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px;border-radius:12px;background-color:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #0ea5e9;">
            <tr>
                <td style="padding:12px 16px;">
                    <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;margin-bottom:4px;">Saran &amp; Masukan Pelanggan</div>
                    <div style="font-size:13px;line-height:1.55;color:#334155;font-style:italic;">"{{ $payload['general_notes'] }}"</div>
                </td>
            </tr>
        </table>
    @endif

    <!-- <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        <tr>
            <td align="center" style="padding-top:4px;">
                <a href="{{ $payload['admin_url'] ?? url('/admin#data-survei') }}"
                   style="display:inline-block;padding:13px 26px;background-color:{{ $brand['primary_color'] ?? '#2E3192' }};color:#ffffff;text-decoration:none;border-radius:12px;font-size:13px;font-weight:700;letter-spacing:0.01em;">
                    Buka Rekap Survei di Portal Admin &rarr;
                </a>
            </td>
        </tr>
    </table> -->
@endsection
