<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\GoalsController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\LifestyleController;
use App\Http\Controllers\AIController;
use App\Http\Controllers\AttendanceController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ─── Public Auth Routes ───────────────────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('/register',        [AuthController::class, 'register']);
    Route::post('/login',           [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password',  [AuthController::class, 'resetPassword']);
});

// ─── Protected Routes ─────────────────────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::prefix('auth')->group(function () {
        Route::get('/profile',           [AuthController::class, 'profile']);
        Route::put('/profile',           [AuthController::class, 'updateProfile']);
        Route::post('/logout',           [AuthController::class, 'logout']);
        Route::post('/change-password',  [AuthController::class, 'changePassword']);
    });

    // Dashboard
    Route::get('/dashboard/summary',     [DashboardController::class, 'summary']);
    Route::get('/dashboard/widgets',     [DashboardController::class, 'widgets']);

    // Lifestyle Logging
    Route::prefix('lifestyle')->group(function () {
        Route::post('/log',           [LifestyleController::class, 'log']);
        Route::get('/today',          [LifestyleController::class, 'today']);
        Route::get('/history',        [LifestyleController::class, 'history']);
        Route::put('/{id}',           [LifestyleController::class, 'update']);
        Route::delete('/{id}',        [LifestyleController::class, 'destroy']);
    });

    // Analytics
    Route::prefix('analytics')->group(function () {
        Route::get('/sleep',          [AnalyticsController::class, 'sleep']);
        Route::get('/study',          [AnalyticsController::class, 'study']);
        Route::get('/fitness',        [AnalyticsController::class, 'fitness']);
        Route::get('/diet',           [AnalyticsController::class, 'diet']);
        Route::get('/mood',           [AnalyticsController::class, 'mood']);
        Route::get('/screen-time',    [AnalyticsController::class, 'screenTime']);
        Route::get('/academic',       [AnalyticsController::class, 'academic']);
        Route::get('/weekly-report',  [AnalyticsController::class, 'weeklyReport']);
        Route::get('/export-pdf',     [AnalyticsController::class, 'exportPDF']);
    });

    // Goals
    Route::apiResource('goals', GoalsController::class);
    Route::patch('/goals/{id}/complete', [GoalsController::class, 'complete']);
    Route::patch('/goals/{id}/progress', [GoalsController::class, 'updateProgress']);

    // Notifications
    Route::prefix('notifications')->group(function () {
        Route::get('/',                  [NotificationController::class, 'index']);
        Route::patch('/{id}/read',       [NotificationController::class, 'markRead']);
        Route::post('/mark-all-read',    [NotificationController::class, 'markAllRead']);
        Route::delete('/{id}',           [NotificationController::class, 'destroy']);
        Route::get('/preferences',       [NotificationController::class, 'preferences']);
        Route::put('/preferences',       [NotificationController::class, 'updatePreferences']);
    });

    // Attendance
    Route::prefix('attendance')->group(function () {
        Route::get('/',                  [AttendanceController::class, 'index']);
        Route::post('/mark',             [AttendanceController::class, 'mark']);
        Route::get('/summary',           [AttendanceController::class, 'summary']);
        Route::put('/{id}',              [AttendanceController::class, 'update']);
        Route::delete('/{id}',           [AttendanceController::class, 'destroy']);
    });

    // Subjects & Timetable
    Route::prefix('timetable')->group(function () {
        Route::get('/subjects', [App\Http\Controllers\TimetableController::class, 'getSubjects']);
        Route::post('/subjects', [App\Http\Controllers\TimetableController::class, 'storeSubject']);
        Route::delete('/subjects/{id}', [App\Http\Controllers\TimetableController::class, 'deleteSubject']);
        Route::get('/', [App\Http\Controllers\TimetableController::class, 'getTimetable']);
        Route::post('/', [App\Http\Controllers\TimetableController::class, 'storeTimetableEntry']);
        Route::delete('/{id}', [App\Http\Controllers\TimetableController::class, 'deleteTimetableEntry']);
    });

    // AI Routes
    Route::prefix('ai')->group(function () {
        Route::get('/insights',          [AIController::class, 'insights']);
        Route::get('/burnout-risk',      [AIController::class, 'burnoutRisk']);
        Route::get('/recommendations/study',    [AIController::class, 'studyRecommendations']);
        Route::get('/recommendations/diet',     [AIController::class, 'dietRecommendations']);
        Route::get('/recommendations/focus',    [AIController::class, 'focusRecommendations']);
        Route::post('/timetable/generate',      [AIController::class, 'generateTimetable']);
        Route::get('/performance-prediction',   [AIController::class, 'performancePrediction']);
        Route::get('/sleep-analysis',           [AIController::class, 'sleepAnalysis']);
        Route::get('/goal-suggestions',         [AIController::class, 'goalSuggestions']);
        Route::post('/chat',                    [AIController::class, 'chat']);
    });
});


