<?php

use App\Actions\Cms\SemanticSearch;
use Illuminate\Database\MariaDbConnection;
use Illuminate\Database\PostgresConnection;

test('native search delegates cosine filtering and nearest ordering to the database', function (string $driver, string $distance) {
    $connection = $driver === 'pgsql' ? new PostgresConnection(null) : new MariaDbConnection(null);
    $passages = $connection->table('assistant_passages as p')
        ->join('assistant_sources as s', 'p.source_id', '=', 's.id')->where('s.published', true);
    $vector = array_fill(0, 256, 0.0);
    $vector[0] = 1.0;
    $query = app(SemanticSearch::class)->nearest($passages, $vector);
    $sql = $query->toSql();

    expect($sql)->toContain('assistant_vectors', 'order by', 'limit 4');
    expect(substr_count($sql, $distance))->toBe(2);
    expect($query->getBindings()[2])->toEqualWithDelta(0.68, 0.00001);
})->with([
    ['pgsql', '<=>'],
    ['mariadb', 'vec_distance_cosine'],
]);
