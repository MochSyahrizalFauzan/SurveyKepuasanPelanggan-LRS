<?php

use App\Http\Controllers\Admin\NotificationSettingController;
use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\ClientPortalController;
use App\Http\Controllers\NotificationDispatchController;
use App\Http\Controllers\QrLinkController;
use App\Http\Controllers\SecurityContextController;
use Illuminate\Support\Facades\Route;

/*
 * Portal Klien — Gerbang Pemilihan (Gateway), Survei Kepuasan, & Keluhan
 */
Route::get('/', [ClientPortalController::class, 'gateway'])->name('portal.gateway');
Route::get('/survei', [ClientPortalController::class, 'index'])->name('survey.index');
Route::get('/form', [ClientPortalController::class, 'index'])->name('form');
Route::get('/dashboard', [ClientPortalController::class, 'index'])->name('dashboard');
Route::get('/clients', [ClientPortalController::class, 'index']);
Route::get('/clients/form', [ClientPortalController::class, 'index']);
Route::get('/q/{code}', [ClientPortalController::class, 'shortQr'])
    ->where('code', '[A-Za-z0-9_-]{4,64}')
    ->name('client.qr.short');
Route::get('/qr/{code}', [ClientPortalController::class, 'shortQr'])
    ->where('code', '[A-Za-z0-9_-]{4,64}')
    ->name('client.qr.legacy');

Route::get('/verify', [ClientPortalController::class, 'verify'])->name('verify');

Route::get('/keluhan', [ClientPortalController::class, 'complaint'])->name('complaint.create');

/*
 * Endpoint Keamanan Ringan (Stateless IP & Waktu WIB)
 */
Route::get('/api/security/context', SecurityContextController::class)
    ->middleware('proto.throttle:60,60')
    ->name('api.security.context');
Route::post('/api/qr-links/sync', [QrLinkController::class, 'sync'])
    ->middleware('proto.throttle:30,60')
    ->name('api.qr-links.sync');
Route::get('/api/qr-links/{code}', [QrLinkController::class, 'show'])
    ->where('code', '[A-Za-z0-9_-]{4,100}')
    ->middleware('proto.throttle:60,60')
    ->name('api.qr-links.show');
Route::post('/api/qr-links/{code}/visits', [QrLinkController::class, 'visit'])
    ->where('code', '[A-Za-z0-9_-]{4,100}')
    ->middleware('proto.throttle:60,60')
    ->name('api.qr-links.visits.store');
Route::delete('/api/qr-links/{code}', [QrLinkController::class, 'destroy'])
    ->where('code', '[A-Za-z0-9_-]{4,100}')
    ->middleware('proto.throttle:30,60')
    ->name('api.qr-links.destroy');

/*
 * Autentikasi Simulasi RBAC & Portal Admin
 */
Route::redirect('/login', '/admin/login')->name('login');
Route::get('/admin/login', [AdminAuthController::class, 'login'])
    ->middleware('proto.throttle:30,60')
    ->name('admin.login');
Route::get('/admin/forgot-password', [AdminAuthController::class, 'forgotPassword'])
    ->middleware('proto.throttle:30,60')
    ->name('admin.forgot-password');

Route::get('/admin', [AdminDashboardController::class, 'index'])->name('admin.dashboard');
Route::get('/admin/dashboard', [AdminDashboardController::class, 'index']);

/*
 * Notifikasi Email Dinamis Berbasis File JSON Server (Tanpa Database)
 */
Route::post('/api/notifications/dispatch', [NotificationDispatchController::class, 'dispatch'])
    ->middleware('throttle:30,1')
    ->name('api.notifications.dispatch');

Route::prefix('/api/admin')->group(function (): void {
    Route::get('/notification-recipients', [NotificationSettingController::class, 'index'])
        ->name('api.admin.notifications.index');
    Route::post('/notification-recipients', [NotificationSettingController::class, 'store'])
        ->name('api.admin.notifications.store');
    Route::put('/notification-recipients/{id}', [NotificationSettingController::class, 'update'])
        ->where('id', '[A-Za-z0-9_-]{3,64}')
        ->name('api.admin.notifications.update');
    Route::patch('/notification-recipients/{id}/toggle', [NotificationSettingController::class, 'toggle'])
        ->where('id', '[A-Za-z0-9_-]{3,64}')
        ->name('api.admin.notifications.toggle');
    Route::delete('/notification-recipients/{id}', [NotificationSettingController::class, 'destroy'])
        ->where('id', '[A-Za-z0-9_-]{3,64}')
        ->name('api.admin.notifications.destroy');
    Route::post('/notification-recipients/{id}/test', [NotificationSettingController::class, 'sendTest'])
        ->where('id', '[A-Za-z0-9_-]{3,64}')
        ->middleware('throttle:15,1')
        ->name('api.admin.notifications.test');
    Route::delete('/notification-logs', [NotificationSettingController::class, 'clearLogs'])
        ->name('api.admin.notifications.logs.clear');
});
