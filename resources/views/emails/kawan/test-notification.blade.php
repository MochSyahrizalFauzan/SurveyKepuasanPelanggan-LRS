@extends('emails.kawan.layout')

@section('email_title', 'Uji Coba Pengiriman Notifikasi Email')

@section('email_body')
    <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#334155;">
        Halo <strong>{{ $recipient['name'] ?? 'Tim LRS' }}</strong>,
    </p>

    <div style="margin:0 0 18px 0;padding:12px 14px;border-radius:10px;background-color:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:13px;line-height:1.5;">
        <strong>Konfirmasi Berhasil:</strong> Alamat email <strong>{{ $recipient['email'] ?? '-' }}</strong> telah terhubung dengan sistem notifikasi <strong>KAWAN LRS</strong>.
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;">
        <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;width:40%;">Waktu Pengiriman</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:600;color:#0f172a;">{{ $sentAtWib ?? '-' }}</td>
        </tr>
        <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:12px;font-weight:700;color:#64748b;">Driver Mailer Aktif</td>
            <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:13px;font-weight:700;color:#2E3192;text-transform:uppercase;">{{ $mailerDriver ?? 'log' }}</td>
        </tr>
        <tr>
            <td style="padding:10px 14px;font-size:12px;font-weight:700;color:#64748b;">Status Penerima</td>
            <td style="padding:10px 14px;font-size:13px;font-weight:600;color:#0f172a;">{{ !empty($recipient['is_active']) ? 'Aktif' : 'Nonaktif' }}</td>
        </tr>
    </table>
@endsection
