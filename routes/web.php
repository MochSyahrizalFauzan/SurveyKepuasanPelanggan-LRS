<?php

use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\ClientPortalController;
use App\Http\Controllers\SecurityContextController;
use Illuminate\Support\Facades\Route;

/*
 * Portal Klien — Halaman Beranda & Formulir Survei
 */
Route::get('/', [ClientPortalController::class, 'index'])->name('form');
Route::get('/form', [ClientPortalController::class, 'index']);
Route::get('/dashboard', [ClientPortalController::class, 'index'])->name('dashboard');
Route::get('/clients', [ClientPortalController::class, 'index']);
Route::get('/clients/form', [ClientPortalController::class, 'index']);
Route::get('/q/{code}', [ClientPortalController::class, 'shortQr'])
    ->where('code', '[A-Za-z0-9_-]{4,64}')
    ->name('client.qr.short');

Route::get('/verify', [ClientPortalController::class, 'verify'])->name('verify');

Route::get('/keluhan', [ClientPortalController::class, 'complaint'])->name('client.complaint');

/*
 * Endpoint Keamanan Ringan (Stateless IP & Waktu WIB)
 */
Route::get('/api/security/context', SecurityContextController::class)
    ->middleware('proto.throttle:60,60')
    ->name('api.security.context');

/*
 * Autentikasi Simulasi RBAC & Portal Admin
 */
Route::get('/admin/login', [AdminAuthController::class, 'login'])
    ->middleware('proto.throttle:30,60')
    ->name('admin.login');
Route::get('/admin/forgot-password', [AdminAuthController::class, 'forgotPassword'])
    ->middleware('proto.throttle:30,60')
    ->name('admin.forgot-password');

Route::get('/admin', [AdminDashboardController::class, 'index'])->name('admin.dashboard');
Route::get('/admin/dashboard', [AdminDashboardController::class, 'index']);
