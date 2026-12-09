@extends('emails.kawan.layout')

@section('email_badge')
    <span style="display:inline-block;padding:5px 10px;border-radius:999px;background-color:#fee2e2;color:#b91c1c;font-size:10px;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;">
        KELUHAN BARU
    </span>
@endsection

@section('email_title', 'Laporan Keluhan / Pengaduan Pelanggan Baru')

@section('email_subtitle')
    Diterima pada {{ $payload['submitted_at_wib'] ?? '-' }} — memerlukan peninjauan &amp; tindak lanjut internal.
@endsection

@section('email_body')
    <p style="margin:0 0 16px 0;font-size:14px;line-height:1.6;color:#334155;">
        Halo <strong>{{ $recipient['name'] ?? 'Tim LRS' }}</strong>,
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 18px 0;border-radius:12px;background-color:#fef2f2;border:1px solid #fecaca;border-left:4px solid #dc2626;">
        <tr>
            <td style="padding:12px 16px;color:#991b1b;font-size:13px;line-height:1.55;">
                Sebuah laporan keluhan / pengaduan baru telah masuk melalui portal <strong>KAWAN LRS</strong>. Mohon segera lakukan verifikasi, penugasan PIC, dan pencatatan RCA/CAPA.
            </td>
        </tr>
    </table>

    {{-- Metadata Keluhan --}}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;margin-bottom:18px;">
        @if (!empty($payload['ticket_id']))
            <tr>
                <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;width:34%;">Nomor Tiket</td>
                <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:800;color:#2E3192;">
                    <span style="display:inline-block;padding:2px 9px;border-radius:6px;background-color:#dbeafe;color:#1e40af;font-family:monospace;">{{ $payload['ticket_id'] }}</span>
                </td>
            </tr>
        @endif
        <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;width:34%;">Proyek / Unit</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:700;color:#0f172a;">{{ $payload['project_name'] ?? '-' }}</td>
        </tr>
        <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Pelapor &amp; Kontak</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">
                {{ $payload['reporter_name'] ?? '-' }}
                <div style="font-size:12px;color:#64748b;font-weight:500;margin-top:2px;">{{ $payload['reporter_contact'] ?? '-' }}</div>
            </td>
        </tr>
        <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Jenis Keluhan</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:700;color:#b91c1c;">
                <span style="display:inline-block;padding:2px 9px;border-radius:6px;background-color:#fee2e2;color:#b91c1c;font-size:11px;font-weight:800;">{{ $payload['category'] ?? 'Teknis' }}</span>
            </td>
        </tr>
        <tr>
            <td style="padding:11px 16px;font-size:12px;font-weight:700;color:#64748b;">Waktu Diterima</td>
            <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#0f172a;">{{ $payload['submitted_at_wib'] ?? '-' }}</td>
        </tr>
    </table>

    {{-- Uraian Keluhan --}}
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:22px;border-radius:12px;background-color:#ffffff;border:1px solid #e2e8f0;border-left:4px solid {{ $brand['accent_color'] ?? '#D94126' }};">
        <tr>
            <td style="padding:14px 16px;">
                <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;margin-bottom:6px;">
                    Uraian Keluhan / Kendala
                </div>
                <div style="font-size:13.5px;line-height:1.65;color:#1e293b;">
                    {{ $payload['description'] ?? '-' }}
                </div>
            </td>
        </tr>
    </table>

    <!-- <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        <tr>
            <td align="center" style="padding-top:4px;">
                <a href="{{ $payload['admin_url'] ?? url('/admin#keluhan') }}"
                   style="display:inline-block;padding:13px 26px;background-color:{{ $brand['accent_color'] ?? '#D94126' }};color:#ffffff;text-decoration:none;border-radius:12px;font-size:13px;font-weight:700;letter-spacing:0.01em;">
                    Tindak Lanjuti di Portal Admin &rarr;
                </a>
            </td>
        </tr>
    </table> -->
@endsection
