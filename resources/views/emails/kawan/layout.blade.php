@php
    $logoPath = public_path('images/logo.png');
    $logoSrc = (isset($message) && is_file($logoPath))
        ? $message->embed($logoPath)
        : asset('images/logo.png');
    $primary = $brand['primary_color'] ?? '#2E3192';
    $accent = $brand['accent_color'] ?? '#D94126';
@endphp
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $brand['system_name'] ?? 'KAWAN LRS — PT Len Railway Systems' }}</title>
</head>
<body style="margin:0;padding:0;background-color:#eef2f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;-webkit-font-smoothing:antialiased;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#eef2f7;padding:28px 12px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background-color:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #dbe3ee;box-shadow:0 8px 24px rgba(15,23,42,0.06);">
                    {{-- Garis Aksen Tri-Warna Korporat PT Len Railway Systems --}}
                    <tr>
                        <td style="height:5px;background:linear-gradient(90deg, {{ $primary }} 0%, #0ea5e9 55%, {{ $accent }} 100%);font-size:0;line-height:0;">&nbsp;</td>
                    </tr>

                    {{-- Header Korporat dengan Logo Resmi PT Len Railway Systems --}}
                    <tr>
                        <td style="background-color:#0f2757;background:linear-gradient(135deg, #0f2757 0%, {{ $primary }} 100%);padding:22px 28px;">
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                                <tr>
                                    <td valign="middle" style="width:68%;">
                                        <table role="presentation" cellspacing="0" cellpadding="0">
                                            <tr>
                                                <td valign="middle" style="background-color:#ffffff;border-radius:12px;padding:7px 11px;">
                                                    <img src="{{ $logoSrc }}"
                                                         alt="PT Len Railway Systems"
                                                         height="30"
                                                         style="display:block;height:30px;width:auto;border:0;outline:none;">
                                                </td>
                                                <td valign="middle" style="padding-left:12px;">
                                                    <div style="font-size:15px;font-weight:800;letter-spacing:0.02em;color:#ffffff;line-height:1.2;">
                                                        KAWAN LRS
                                                    </div>
                                                    <div style="font-size:11px;font-weight:500;color:#cbd5e1;margin-top:2px;line-height:1.2;">
                                                        {{ $brand['company_name'] ?? 'PT Len Railway Systems' }}
                                                    </div>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                    <td valign="middle" align="right" style="width:32%;">
                                        @yield('email_badge')
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    {{-- Judul Email --}}
                    <tr>
                        <td style="padding:24px 28px 14px 28px;border-bottom:1px solid #f1f5f9;">
                            <h1 style="margin:0;font-size:20px;line-height:1.35;font-weight:800;color:#0f172a;letter-spacing:-0.01em;">
                                @yield('email_title')
                            </h1>
                            @hasSection('email_subtitle')
                                <p style="margin:6px 0 0 0;font-size:13px;line-height:1.5;color:#64748b;">
                                    @yield('email_subtitle')
                                </p>
                            @endif
                        </td>
                    </tr>

                    {{-- Konten Utama --}}
                    <tr>
                        <td style="padding:22px 28px 26px 28px;">
                            @yield('email_body')
                        </td>
                    </tr>

                    {{-- Footer SMAP ISO 37001 --}}
                    <tr>
                        <td style="padding:18px 28px;background-color:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;">
                            <div style="font-size:11px;font-weight:700;color:#334155;line-height:1.5;">
                                <a href="https://lrs.co.id/about-us/smap"
                                   target="_blank"
                                   rel="noopener noreferrer"
                                   style="color:{{ $primary }};text-decoration:none;">
                                    {{ $brand['smap_footer'] ?? 'Sistem Manajemen Anti Penyuapan (SMAP) ISO 37001 • PT Len Railway Systems' }}
                                </a>
                            </div>
                            <div style="font-size:10px;color:#94a3b8;margin-top:5px;line-height:1.5;">
                                Email ini dikirim otomatis oleh Portal <strong>KAWAN LRS</strong>. Mohon tidak membalas langsung ke alamat ini.
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
