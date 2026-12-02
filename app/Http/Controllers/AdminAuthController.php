<?php

namespace App\Http\Controllers;

use Illuminate\View\View;

class AdminAuthController extends Controller
{
    /**
     * Tampilkan halaman Login Simulasi RBAC Portal Admin.
     */
    public function login(): View
    {
        return view('admin.auth.login');
    }

    /**
     * Tampilkan halaman Lupa Kata Sandi (OTP Simulasi) Portal Admin.
     */
    public function forgotPassword(): View
    {
        return view('admin.auth.forgot-password');
    }
}
