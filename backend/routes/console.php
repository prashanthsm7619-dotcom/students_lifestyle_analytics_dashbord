<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote')->hourly();

// Schedule AI notification generation daily at 8 AM
Schedule::command('notifications:generate')->dailyAt('08:00');

// Schedule weekly report generation every Monday at 9 AM  
Schedule::command('reports:weekly')->weeklyOn(1, '09:00');
