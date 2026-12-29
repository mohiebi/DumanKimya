<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $driver = DB::connection()->getDriverName();
        if (! in_array($driver, ['pgsql', 'mariadb'], true)) {
            return;
        }

        if ($driver === 'pgsql') {
            Schema::ensureVectorExtensionExists();
        }

        Schema::create('assistant_vectors', function (Blueprint $table) {
            $table->foreignId('passage_id')->primary()->constrained('assistant_passages')->cascadeOnDelete();
            $table->vector('embedding', dimensions: 256);
            $table->vectorIndex('embedding');
        });

        $expression = $driver === 'pgsql' ? 'embedding::text::vector' : 'vec_fromtext(embedding)';
        DB::table('assistant_vectors')->insertUsing(['passage_id', 'embedding'],
            DB::table('assistant_passages')->select('id')->selectRaw($expression)->whereNotNull('embedding'));
    }

    public function down(): void
    {
        if (in_array(DB::connection()->getDriverName(), ['pgsql', 'mariadb'], true)) {
            Schema::dropIfExists('assistant_vectors');
        }
    }
};
