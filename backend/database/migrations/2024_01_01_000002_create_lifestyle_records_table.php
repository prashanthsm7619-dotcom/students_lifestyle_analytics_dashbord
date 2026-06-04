<?php
// database/migrations/2024_01_01_000002_create_lifestyle_records_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('lifestyle_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->date('date');
            // Health metrics
            $table->unsignedSmallInteger('water_ml')->nullable();
            $table->unsignedSmallInteger('calories')->nullable();
            $table->unsignedSmallInteger('calories_burned')->nullable();
            $table->unsignedInteger('steps')->nullable();
            $table->unsignedSmallInteger('exercise_minutes')->nullable();
            $table->string('exercise_type')->nullable();
            // Wellness metrics
            $table->tinyInteger('mood')->nullable()->comment('1-10');
            $table->tinyInteger('stress_level')->nullable()->comment('1-5');
            $table->tinyInteger('focus_level')->nullable()->comment('1-10');
            $table->tinyInteger('productivity')->nullable()->comment('0-100');
            // Study
            $table->decimal('study_hours', 4, 1)->nullable();
            $table->string('study_subject')->nullable();
            // Screen time
            $table->unsignedSmallInteger('screen_time_minutes')->nullable();
            $table->unsignedSmallInteger('social_media_minutes')->nullable();
            // Sleep (denormalised copy for quick dashboard)
            $table->decimal('sleep_hours', 4, 1)->nullable();
            $table->string('sleep_bedtime')->nullable();
            $table->string('sleep_wake')->nullable();
            $table->string('sleep_quality')->nullable();
            $table->text('sleep_notes')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'date']);
        });
    }

    public function down(): void { Schema::dropIfExists('lifestyle_records'); }
};
