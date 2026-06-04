<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name', 'email', 'password',
        'college', 'course', 'year',
        'avatar', 'xp', 'level',
        'notification_preferences',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'email_verified_at'         => 'datetime',
        'password'                  => 'hashed',
        'notification_preferences'  => 'array',
    ];

    // ── Relationships ────────────────────────────────────────────────────────
    public function lifestyleRecords()    { return $this->hasMany(LifestyleRecord::class); }
    public function sleepRecords()        { return $this->hasMany(SleepRecord::class); }
    public function studyRecords()        { return $this->hasMany(StudyRecord::class); }
    public function goals()               { return $this->hasMany(Goal::class); }
    public function notifications()       { return $this->hasMany(Notification::class); }
    public function attendanceRecords()   { return $this->hasMany(Attendance::class); }
}
