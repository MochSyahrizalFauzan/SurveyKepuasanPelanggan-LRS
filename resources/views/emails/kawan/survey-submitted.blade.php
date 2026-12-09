@extends('emails.kawan.layout')

@section('email_title')
    {{ !empty($payload['has_low_score']) ? ($priorityLabel ?? 'Perhatian: Skor Kepuasan < 4') : 'Notifikasi Survei Kepuasan Pelanggan Baru' }}
@endsection

@section('email_body')
    <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#334155;">
        Halo <strong>{{ $recipient['name'] ?? 'Tim LRS' }}</strong>,
    </p>

    @if (!empty($payload['has_low_score']))
        <div style="margin:0 0 18px 0;padding:12px 14px;border-radius:10px;background-color:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-size:13px;line-height:1.5;">
            <strong>{{ $priorityLabel ?? 'Perhatian: Skor Kepuasan < 4' }}</strong> — Terdapat {{ count($payload['low_score_items'] ?? []) }} indikator dengan penilaian kepuasan di bawah 4 yang memerlukan perhatian tindak lanjut.
        </div>
    @else
        <p style="margin:0 0 16px 0;font-size:14px;line-height:1.6;color:#475569;">
            Formulir survei kepuasan pelanggan baru telah diterima melalui portal <strong>KAWAN LRS</strong>.
        </p>
    @endif

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:18px;">
        <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;width:36%;">Waktu Diterima</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">{{ $payload['submitted_at_wib'] ?? '-' }}</td>
        </tr>
        <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Proyek</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">
                {{ $payload['project_name'] ?? '-' }}
                @if (!empty($payload['project_code']))
                    <span style="color:#64748b;font-weight:500;">({{ $payload['project_code'] }})</span>
                @endif
            </td>
        </tr>
        <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Responden</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">{{ $payload['respondent_name'] ?? '-' }}</td>
        </tr>
        <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Kategori</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">
                {{ $payload['category_id'] ?? '' }}{{ !empty($payload['category_name']) ? ' — '.$payload['category_name'] : '' }}
            </td>
        </tr>
        <tr>
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#64748b;">Rata-rata Skor</td>
            <td style="padding:10px 14px;font-size:13px;font-weight:700;color:#0f172a;">
                Kepentingan: {{ $payload['avg_importance'] !== null ? number_format((float) $payload['avg_importance'], 2) : '-' }} / 5.00
                &nbsp;•&nbsp;
                Kepuasan: {{ $payload['avg_satisfaction'] !== null ? number_format((float) $payload['avg_satisfaction'], 2) : '-' }} / 5.00
            </td>
        </tr>
    </table>

    @if (!empty($payload['low_score_items']))
        <div style="margin-bottom:18px;">
            <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#b91c1c;margin-bottom:8px;">
                Daftar Indikator Skor &lt; 4 &amp; Alasan
            </div>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:1px solid #fecaca;border-radius:10px;">
                @foreach ($payload['low_score_items'] as $item)
                    <tr>
                        <td style="padding:10px 12px;border-bottom:1px solid #fee2e2;font-size:12px;color:#0f172a;">
                            <strong style="color:#b91c1c;">{{ $item['question_id'] ?? '-' }}</strong>
                            (Skor Kepuasan: <strong>{{ $item['kepuasan'] ?? '-' }}/5</strong>)
                            <div style="margin-top:4px;color:#475569;">
                                {{ !empty($item['reason']) ? $item['reason'] : 'Tidak ada alasan tertulis.' }}
                            </div>
                        </td>
                    </tr>
                @endforeach
            </table>
        </div>
    @endif

    @if (!empty($payload['general_notes']))
        <div style="margin-bottom:20px;padding:12px 14px;border-radius:10px;background-color:#f8fafc;border:1px solid #e2e8f0;">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;margin-bottom:4px;">Saran &amp; Masukan</div>
            <div style="font-size:13px;line-height:1.5;color:#334155;">{{ $payload['general_notes'] }}</div>
        </div>
    @endif

    <div style="text-align:center;margin-top:8px;">
        <a href="{{ $payload['admin_url'] ?? url('/admin#data-survei') }}"
           style="display:inline-block;padding:12px 22px;background-color:{{ $brand['primary_color'] ?? '#2E3192' }};color:#ffffff;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;">
            Buka Rekap Survei di Portal Admin
        </a>
    </div>
@endsection
