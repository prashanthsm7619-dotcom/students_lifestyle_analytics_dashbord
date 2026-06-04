<?php

use Illuminate\Support\Facades\Route;

// Redirect root to API docs or frontend
Route::get('/', function () {
    return response()->json([
        'app'     => 'StudentsLifeDash API',
        'version' => '1.0.0',
        'docs'    => url('/api'),
    ]);
});
