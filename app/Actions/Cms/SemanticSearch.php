<?php

namespace App\Actions\Cms;

use Illuminate\Database\Query\Builder;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class SemanticSearch
{
    private const MIN_SIMILARITY = 0.32;

    /** @param list<string> $texts
     * @return list<list<float>>
     */
    private function vectors(array $texts): array
    {
        $key = config('services.assistant.key');
        if (! $key) {
            return [];
        }
        try {
            $response = Http::withToken($key)->connectTimeout(3)->timeout(8)
                ->post('https://api.openai.com/v1/embeddings', [
                    'model' => 'text-embedding-3-small', 'dimensions' => 256, 'input' => $texts,
                ]);
        } catch (ConnectionException) {
            return [];
        }
        if (! $response->successful()) {
            return [];
        }
        $vectors = [];
        foreach (array_keys($texts) as $index) {
            $vector = $response->json("data.$index.embedding");
            if ($response->json("data.$index.index") !== $index || ! is_array($vector) || ! array_is_list($vector) || count($vector) !== 256 || count(array_filter($vector, 'is_numeric')) !== 256) {
                return [];
            }
            $vectors[] = array_map('floatval', $vector);
        }

        return $vectors;
    }

    public function indexBatch(): void
    {
        $rows = DB::table('assistant_passages as p')->join('assistant_sources as s', 'p.source_id', '=', 's.id')
            ->where('s.published', true)->whereNull('p.embedding')->orderBy('p.id')->limit(32)
            ->get(['p.id', 's.title', 's.keywords', 'p.excerpt']);
        if ($rows->isEmpty()) {
            return;
        }
        $texts = [];
        foreach ($rows as $row) {
            $texts[] = $row->title."\n".$row->keywords."\n".$row->excerpt;
        }
        $vectors = $this->vectors($texts);
        if (! $vectors) {
            throw ValidationException::withMessages(['index' => 'Embedding service unavailable. Check your API key and try again.']);
        }
        DB::transaction(function () use ($rows, $vectors): void {
            foreach ($rows as $index => $row) {
                $updated = DB::table('assistant_passages')->where('id', $row->id)->whereNull('embedding')
                    ->update(['embedding' => json_encode($vectors[$index], JSON_THROW_ON_ERROR)]);
                $driver = DB::connection()->getDriverName();
                if ($updated && in_array($driver, ['pgsql', 'mariadb'], true)) {
                    $expression = $driver === 'pgsql' ? 'embedding::text::vector' : 'vec_fromtext(embedding)';
                    DB::table('assistant_vectors')->insertUsing(['passage_id', 'embedding'],
                        DB::table('assistant_passages')->select('id')->selectRaw($expression)->where('id', $row->id));
                }
            }
        });
    }

    /** @param list<float> $vector */
    public function nearest(Builder $passages, array $vector): Builder
    {
        return $passages->join('assistant_vectors as v', 'v.passage_id', '=', 'p.id')
            ->whereVectorSimilarTo('v.embedding', $vector, minSimilarity: self::MIN_SIMILARITY)
            ->select('s.title', 'p.excerpt')->limit(4);
    }

    /** @return list<array{title:string,excerpt:string}> */
    public function search(string $question): array
    {
        if (! config('services.assistant.key') || ! DB::table('assistant_passages')->whereNotNull('embedding')->exists()) {
            return [];
        }
        $query = $this->vectors([$question])[0] ?? null;
        if (! $query) {
            return [];
        }
        $passages = DB::table('assistant_passages as p')->join('assistant_sources as s', 'p.source_id', '=', 's.id')
            ->where('s.published', true)->whereNotNull('p.embedding');
        $best = [];
        if (in_array(DB::connection()->getDriverName(), ['pgsql', 'mariadb'], true)) {
            foreach ($this->nearest($passages, $query)->get() as $row) {
                $best[] = ['title' => $row->title, 'excerpt' => $row->excerpt];
            }

            return $best;
        }
        $rows = $passages->select('s.title', 'p.excerpt', 'p.embedding')->cursor();
        foreach ($rows as $row) {
            $vector = json_decode($row->embedding, true, flags: JSON_THROW_ON_ERROR);
            $score = 0.0;
            foreach ($query as $i => $value) {
                $score += $value * $vector[$i];
            }
            if ($score >= self::MIN_SIMILARITY) {
                $best[] = ['score' => $score, 'title' => $row->title, 'excerpt' => $row->excerpt];
                usort($best, fn (array $a, array $b): int => $b['score'] <=> $a['score']);
                $best = array_slice($best, 0, 4);
            }
        }

        return array_map(fn (array $hit): array => ['title' => $hit['title'], 'excerpt' => $hit['excerpt']], $best);
    }
}
