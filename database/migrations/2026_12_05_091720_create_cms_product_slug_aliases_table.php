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
        Schema::create('cms_product_slug_aliases', function (Blueprint $table) {
            $table->string('lang', 2);
            $table->string('slug', 100);
            $table->string('product_id', 64);
            $table->primary(['lang', 'slug']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cms_product_slug_aliases');
    }
};
