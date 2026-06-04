<?php
// app/Models/LifestyleRecord.php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class LifestyleRecord extends Model
{
    protected $fillable = [
        'user_id','date',
        'water_ml','calories','calories_burned',
        'steps','exercise_minutes','exercise_type',
        'mood','stress_level','focus_level','productivity',
        'study_hours','study_subject',
        'screen_time_minutes','social_media_minutes',
        'sleep_hours','sleep_bedtime','sleep_wake','sleep_quality','sleep_notes',
    ];

    protected $casts = ['date' => 'date'];

    public function user() { return $this->belongsTo(User::class); }
}
