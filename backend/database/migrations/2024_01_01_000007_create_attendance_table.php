<?php
// database/migrations/2024_01_01_000007_create_attendance_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('attendance', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('subject');
            $table->date('date');
            $table->enum('status', ['present','absent','late'])->default('present');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['user_id','subject','date']);
            $table->index(['user_id','subject']);
        });
    }
    public function down(): void { Schema::dropIfExists('attendance'); }
};
