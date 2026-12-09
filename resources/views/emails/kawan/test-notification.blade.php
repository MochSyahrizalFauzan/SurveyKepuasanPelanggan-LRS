@extends('emails.kawan.layout')

@section('email_badge')
    <span style="display:inline-block;padding:5px 10px;border-radius:999px;background-color:#d1fae5;color:#065f46;font-size:10px;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;">
        UJI COBA AKTIF
    </span>
@endsection

@section('email_title', 'Uji Coba Pengiriman Notifikasi Email')

@section('email_subtitle', 'Verifikasi koneksi server email & status aktif penerima pada sistem KAWAN LRS.')

@section('email_body')
    <p style="margin:0 0 16px 0;font-size:14px;line-height:1.6;color:#334155;">
        Halo <strong>{{ $recipient['name'] ?? 'Tim LRS' }}</strong>,
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 18px 0;border-radius:12px;background-color:#ecfdf5;border:1px solid #a7f3d0;border-left:4px solid #059669;">
        <tr>
            <td style="padding:13px 16px;color:#065f46;font-size:13px;line-height:1.55;">
                <strong>Konfirmasi Berhasil!</strong><br>
                Alamat email <strong>{{ $recipient['email'] ?? '-' }}</strong> telah terhubung dengan sistem notifikasi otomatis <strong>KAWAN LRS — PT Len Railway Systems</strong>.
            </td>
        </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;margin-bottom:22px;">
        <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;width:38%;">Waktu Pengiriman</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">{{ $sentAtWib ?? '-' }}</td>
        </tr>
        <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Driver Mailer Aktif</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:800;color:#2E3192;">
                <span style="display:inline-block;padding:2px 9px;border-radius:6px;background-color:#dbeafe;color:#1e40af;font-size:11px;text-transform:uppercase;">{{ $mailerDriver ?? 'log' }}</span>
            </td>
        </tr>
        <tr>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Status Penerima</td>
            <td style="padding:11px 16px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:700;color:{{ !empty($recipient['is_active']) ? '#059669' : '#dc2626' }};">
                {{ !empty($recipient['is_active']) ? 'Aktif' : 'Nonaktif' }}
            </td>
        </tr>
        <tr>
            <td style="padding:11px 16px;font-size:12px;font-weight:700;color:#64748b;">Event Langganan</td>
            <td style="padding:11px 16px;font-size:12px;font-weight:700;color:#334155;">
                @if (!empty($recipient['notify_survey']))
                    <span style="display:inline-block;padding:2px 8px;margin:2px 4px 2px 0;border-radius:6px;background-color:#e0f2fe;color:#0369a1;">Survei Baru</span>
                @endif
                @if (!empty($recipient['notify_low_score']))
                    <span style="display:inline-block;padding:2px 8px;margin:2px 4px 2px 0;border-radius:6px;background-color:#fef3c7;color:#b45309;">Alert Skor &lt; 4</span>
                @endif
                @if (!empty($recipient['notify_complaint']))
                    <span style="display:inline-block;padding:2px 8px;margin:2px 4px 2px 0;border-radius:6px;background-color:#fee2e2;color:#b91c1c;">Keluhan Baru</span>
                @endif
            </td>
        </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
        <tr>
            <td align="center" style="padding-top:4px;">
                <a href="{{ url('/admin#notifikasi') }}"
                   style="display:inline-block;padding:12px 24px;background-color:{{ $brand['primary_color'] ?? '#2E3192' }};color:#ffffff;text-decoration:none;border-radius:12px;font-size:13px;font-weight:700;">
                    Kelola Pengaturan Notifikasi &rarr;
                </a>
            </td>
        </tr>
    </table>
@endsection
