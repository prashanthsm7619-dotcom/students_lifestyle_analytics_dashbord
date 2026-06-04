<?php
// database/migrations/2024_01_01_000003_create_sleep_records_table.php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('sleep_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->date('date');
            $table->decimal('sleep_hours', 4, 1);
            $table->string('bedtime')->nullable();
            $table->string('wake_time')->nullable();
            $table->tinyInteger('quality_score')->nullable()->comment('1-10');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'date']);
        });
    }
    public function down(): void { Schema::dropIfExists('sleep_records'); }
};
