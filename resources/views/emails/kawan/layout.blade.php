<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $brand['system_name'] ?? 'KAWAN LRS — PT Len Railway Systems' }}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:28px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
                    {{-- Garis Aksen Korporat Navy -> Merah LRS --}}
                    <tr>
                        <td style="height:6px;background:linear-gradient(90deg, {{ $brand['primary_color'] ?? '#2E3192' }} 0%, #0ea5e9 55%, {{ $brand['accent_color'] ?? '#D94126' }} 100%);font-size:0;line-height:0;">&nbsp;</td>
                    </tr>

                    {{-- Header --}}
                    <tr>
                        <td style="padding:22px 28px 16px 28px;border-bottom:1px solid #f1f5f9;">
                            <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:{{ $brand['primary_color'] ?? '#2E3192' }};">
                                {{ $brand['system_name'] ?? 'KAWAN LRS — PT Len Railway Systems' }}
                            </div>
                            <h1 style="margin:6px 0 0 0;font-size:20px;line-height:1.3;font-weight:800;color:#0f172a;">
                                @yield('email_title')
                            </h1>
                        </td>
                    </tr>

                    {{-- Konten Utama --}}
                    <tr>
                        <td style="padding:22px 28px;">
                            @yield('email_body')
                        </td>
                    </tr>

                    {{-- Footer SMAP --}}
                    <tr>
                        <td style="padding:16px 28px;background-color:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;">
                            <div style="font-size:11px;font-weight:600;color:#64748b;line-height:1.5;">
                                {{ $brand['smap_footer'] ?? 'Sistem Manajemen Anti Penyuapan (SMAP) ISO 37001 • PT Len Railway Systems' }}
                            </div>
                            <div style="font-size:10px;color:#94a3b8;margin-top:4px;">
                                Email ini dikirim otomatis oleh sistem KAWAN LRS. Mohon tidak membalas langsung ke alamat ini.
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
