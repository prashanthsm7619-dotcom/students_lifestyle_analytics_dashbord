<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class StudyRecord extends Model
{
    protected $fillable = ['user_id','date','hours','subject','focus_level','notes'];
    protected $casts    = ['date' => 'date'];
    public function user() { return $this->belongsTo(User::class); }
}
