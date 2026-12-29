<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('assistant_passages', function (Blueprint $table) {
            $table->json('embedding')->nullable();
        });
        Schema::create('assistant_questions', function (Blueprint $table) {
            $table->id();
            $table->string('fingerprint', 64)->unique();
            $table->string('language', 2);
            $table->text('question');
            $table->unsignedInteger('occurrences')->default(1);
            $table->timestamp('last_seen');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assistant_questions');
        Schema::table('assistant_passages', function (Blueprint $table) {
            $table->dropColumn('embedding');
        });
    }
};
