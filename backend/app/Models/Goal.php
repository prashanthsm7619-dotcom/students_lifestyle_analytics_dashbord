<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Goal extends Model
{
    protected $fillable = [
        'user_id','title','category','priority',
        'target_date','target_value','current_value',
        'unit','description','progress','completed',
    ];
    protected $casts = [
        'target_date' => 'date',
        'completed'   => 'boolean',
        'progress'    => 'integer',
    ];
    public function user() { return $this->belongsTo(User::class); }
}
