<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_trips', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->index()->constrained()->cascadeOnDelete();
            $table->text('purpose');
            $table->date('departure_date');
            $table->date('return_date');
            $table->foreignId('origin_city_id')->index()->constrained('cities')->restrictOnDelete();
            $table->foreignId('destination_city_id')->index()->constrained('cities')->restrictOnDelete();
            $table->unsignedInteger('duration_days');
            $table->decimal('distance_km', 10, 2);
            $table->string('allowance_currency', 3)->default('IDR');
            $table->decimal('allowance_per_day', 15, 2);
            $table->decimal('total_allowance', 15, 2);
            $table->string('status')->index()->default('DRAFT');
            $table->text('approval_note')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('business_trips');
    }
};
