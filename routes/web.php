<?php

use App\Http\Controllers\Admin\CityController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Employee\BusinessTripController;
use App\Http\Controllers\ExcelImportStatusController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\Sdm\ApprovalController;
use App\Models\User;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('dashboard');
})->middleware('auth');

Route::get('/dashboard', DashboardController::class)
    ->middleware(['auth', 'role:'.User::ROLE_EMPLOYEE.'|'.User::ROLE_SDM])
    ->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'role:'.User::ROLE_SDM])->group(function () {
    Route::patch('/users/{user}/reset-password', [UserController::class, 'resetPassword'])->name('users.reset-password');
    Route::get('/users/export', [UserController::class, 'export'])->name('users.export');
    Route::get('/users/template', [UserController::class, 'template'])->name('users.template');
    Route::post('/users/import', [UserController::class, 'import'])->name('users.import');
    Route::resource('users', UserController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::get('/master-kota/export', [CityController::class, 'export'])->name('master-kota.export');
    Route::get('/master-kota/template', [CityController::class, 'template'])->name('master-kota.template');
    Route::post('/master-kota/import', [CityController::class, 'import'])->name('master-kota.import');
    Route::resource('master-kota', CityController::class)
        ->parameters(['master-kota' => 'city'])
        ->only(['index', 'store', 'update', 'destroy']);
    Route::get('/imports/{excelImport}/status', ExcelImportStatusController::class)->name('imports.status');
});

Route::middleware(['auth', 'role:'.User::ROLE_EMPLOYEE])->group(function () {
    Route::resource('pengajuan', BusinessTripController::class)
        ->parameters(['pengajuan' => 'business_trip'])
        ->only(['index', 'store', 'show', 'update', 'destroy']);
    Route::patch('/pengajuan/{business_trip}/cancel', [BusinessTripController::class, 'cancel'])->name('pengajuan.cancel');
});

Route::middleware(['auth', 'role:'.User::ROLE_SDM])->group(function () {
    Route::get('/approval', [ApprovalController::class, 'index'])->name('approval.index');
    Route::get('/approval/{business_trip}', [ApprovalController::class, 'show'])->name('approval.show');
    Route::patch('/approval/{business_trip}/process', [ApprovalController::class, 'process'])->name('approval.process');
});

Route::get('/reports', ReportController::class)
    ->middleware(['auth', 'role:'.User::ROLE_SDM])
    ->name('reports.index');

require __DIR__.'/auth.php';
