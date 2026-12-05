<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('cms_role')->nullable();
        });
        Schema::table('quote_requests', function (Blueprint $table) {
            $table->string('status')->default('new');
            $table->text('internal_notes')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('cms_role');
        });
        Schema::table('quote_requests', function (Blueprint $table) {
            $table->dropColumn(['status', 'internal_notes']);
        });
    }
};
