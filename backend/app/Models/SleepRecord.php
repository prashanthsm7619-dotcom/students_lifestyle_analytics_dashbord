<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class SleepRecord extends Model
{
    protected $fillable = [
        'user_id','date','sleep_hours',
        'bedtime','wake_time','quality_score','notes',
    ];
    protected $casts = ['date' => 'date'];
    public function user() { return $this->belongsTo(User::class); }
}
