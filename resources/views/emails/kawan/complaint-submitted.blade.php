@extends('emails.kawan.layout')

@section('email_title', 'Laporan Keluhan / Pengaduan Pelanggan Baru')

@section('email_body')
    <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#334155;">
        Halo <strong>{{ $recipient['name'] ?? 'Tim LRS' }}</strong>,
    </p>

    <div style="margin:0 0 18px 0;padding:12px 14px;border-radius:10px;background-color:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-size:13px;line-height:1.5;">
        Sebuah laporan keluhan / pengaduan baru telah masuk melalui portal <strong>KAWAN LRS</strong> dan menunggu peninjauan tim terkait.
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:18px;">
        <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;width:36%;">Waktu Diterima</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">{{ $payload['submitted_at_wib'] ?? '-' }}</td>
        </tr>
        @if (!empty($payload['ticket_id']))
            <tr>
                <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Nomor Tiket</td>
                <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:700;color:#2E3192;">{{ $payload['ticket_id'] }}</td>
            </tr>
        @endif
        <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Proyek / Unit</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">{{ $payload['project_name'] ?? '-' }}</td>
        </tr>
        <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Pelapor &amp; Kontak</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">
                {{ $payload['reporter_name'] ?? '-' }}
                <span style="color:#64748b;font-weight:500;">({{ $payload['reporter_contact'] ?? '-' }})</span>
            </td>
        </tr>
        <tr>
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#64748b;">Jenis Keluhan</td>
            <td style="padding:10px 14px;font-size:13px;font-weight:700;color:#b91c1c;">{{ $payload['category'] ?? 'Teknis' }}</td>
        </tr>
    </table>

    <div style="margin-bottom:20px;padding:14px;border-radius:10px;background-color:#ffffff;border:1px solid #e2e8f0;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#64748b;margin-bottom:6px;">Uraian Keluhan</div>
        <div style="font-size:13px;line-height:1.6;color:#1e293b;">{{ $payload['description'] ?? '-' }}</div>
    </div>

    <div style="text-align:center;margin-top:8px;">
        <a href="{{ $payload['admin_url'] ?? url('/admin#keluhan') }}"
           style="display:inline-block;padding:12px 22px;background-color:{{ $brand['accent_color'] ?? '#D94126' }};color:#ffffff;text-decoration:none;border-radius:10px;font-size:13px;font-weight:700;">
            Buka Daftar Keluhan (/admin#keluhan)
        </a>
    </div>
@endsection
