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
        Schema::create('quote_requests', function (Blueprint $table) {
            $table->id();
            $table->string('company_name', 200);
            $table->string('contact_person', 200);
            $table->string('email');
            $table->string('phone', 50)->nullable();
            $table->string('country', 100)->nullable();
            $table->json('products');
            $table->decimal('quantity', 40, 20)->nullable();
            $table->string('quantity_unit', 5)->nullable();
            $table->string('delivery', 500)->nullable();
            $table->text('message')->nullable();
            $table->boolean('consent');
            $table->string('language', 2);
            $table->string('source_product', 60)->nullable();
            $table->timestamp('created_at');
            $table->index(['email', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('quote_requests');
    }
};
