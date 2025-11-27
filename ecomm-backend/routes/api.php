<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\JobController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\ProfileController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ✅ Test route (public)
Route::get('/hello', function () {
    return response()->json(['message' => 'Hello from Laravel!']);
});

/*
|--------------------------------------------------------------------------
| Auth Routes (Laravel Breeze API)
|--------------------------------------------------------------------------
*/
// 📝 Register new user (optional — remove if you only want seeders)
Route::post('/register', [RegisteredUserController::class, 'store']);

// 🔐 Login (returns Sanctum token)
Route::post('/login', [AuthenticatedSessionController::class, 'store']);

// 🚪 Logout (requires auth)
Route::middleware('auth:sanctum')->post('/logout', [AuthenticatedSessionController::class, 'destroy']);

// 🔄 Forgot / Reset password (optional)
Route::post('/forgot-password', [PasswordResetLinkController::class, 'store']);
Route::post('/reset-password', [NewPasswordController::class, 'store']);

//Regions 
Route::get('/regions', function () {
    return \App\Models\Region::all();
});


/*
|--------------------------------------------------------------------------
| Authenticated User Info
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum'])->get('/user', function (Request $request) {
    return $request->user();
});

/*
|--------------------------------------------------------------------------
| Protected Routes (require login)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum'])->group(function () {

    // =======================
    // PROFILE (all users)
    // =======================
    Route::get('/profile', [\App\Http\Controllers\ProfileController::class, 'show']);
    Route::post('/profile/change-password', [\App\Http\Controllers\ProfileController::class, 'updatePassword']);

    
    // 🛒 ORDER MANAGEMENT — Only Admin or Staff
    Route::prefix('orders')->middleware(['role:admin,staff'])->group(function () {
        Route::get('/', [OrderController::class, 'index']);      // list paginated
        Route::post('/import', [OrderController::class, 'import']); // upload CSV (queued)
        Route::get('/import-status/{id}', [OrderController::class, 'importStatus']);
    });

    // 📊 REPORTING — Admin, Staff, or Viewer
    Route::prefix('reports')->middleware(['role:admin,staff,viewer'])->group(function () {
        Route::post('/preview', [ReportController::class, 'preview']);
        Route::post('/export', [ReportController::class, 'export']);
        Route::get('/status/{id}', [ReportController::class, 'status']);
        Route::get('/jobs', [JobController::class, 'index']);
    });
});


/*
|--------------------------------------------------------------------------
| FOR ADMIN ONLY
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'admin'])->group(function () {

    // ============================
    // USERS MANAGEMENT
    // ============================

    // List all users
    Route::get('/admin/users', [UserController::class, 'index']);

    // Create new user (Admin creates accounts)
    Route::post('/admin/users', [UserController::class, 'store']);

    // Admin Registration (for your Register tab in UI)
    Route::post('/admin/register', [UserController::class, 'store']);

    // Update ANY user fields (name, email, password, role, etc.)
    Route::put('/admin/users/{id}', [UserController::class, 'update']);

    // Delete user
    Route::delete('/admin/users/{id}', [UserController::class, 'destroy']);

    // ============================
    // AUDIT LOGS
    // ============================
    Route::get('/admin/audit-logs', [AuditLogController::class, 'index']);
});




