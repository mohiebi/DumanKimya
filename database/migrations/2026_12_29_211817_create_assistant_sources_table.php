<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assistant_sources', function (Blueprint $table) {
            $table->id();
            $table->string('kind', 16);
            $table->string('title');
            $table->string('keywords')->nullable();
            $table->mediumText('body');
            $table->boolean('published')->default(false);
            $table->unsignedInteger('version')->default(1);
            $table->timestamps();
        });

        Schema::create('assistant_passages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('source_id')->constrained('assistant_sources')->cascadeOnDelete();
            $table->text('excerpt');
            $table->text('search_text');
        });

        foreach ([
            ['Can I ask about a material outside the catalog?', 'Choose Other and describe the material in the message. Sales will check availability.', 'unlisted catalogue katalog dışı ürün'],
            ['What are the price and lead time?', 'Sales can confirm pricing and lead time. Include the material, quantity and destination if known.', 'cost delivery fiyat teslimat süre'],
            ['Where is your facility?', 'Refer to the published facility information and contact address.', 'location factory address tesis fabrika adres nerede'],
            ['How do I request a quote?', 'Specify your materials, company, contact name and email. Review and consent before sending. Quantity and delivery details are optional.', 'quotation teklif talep'],
            ['Can I request a meeting?', 'Include your preferred time and time zone in the request. Sales must confirm the appointment.', 'appointment call görüşme toplantı randevu'],
        ] as [$title, $body, $keywords]) {
            $id = DB::table('assistant_sources')->insertGetId([
                'kind' => 'faq', 'title' => $title, 'body' => $body, 'keywords' => $keywords,
                'published' => true, 'created_at' => now(), 'updated_at' => now(),
            ]);
            DB::table('assistant_passages')->insert([
                'source_id' => $id, 'excerpt' => $body,
                'search_text' => ' '.preg_replace('/[^a-z0-9]+/', ' ', strtolower(Str::ascii("$title $keywords $body", 'tr'))).' ',
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('assistant_passages');
        Schema::dropIfExists('assistant_sources');
    }
};
