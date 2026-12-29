<?php

namespace App\Actions\Cms;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

class SemanticSearch
{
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
                DB::table('assistant_passages')->where('id', $row->id)->update(['embedding' => json_encode($vectors[$index], JSON_THROW_ON_ERROR)]);
            }
        });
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
        $best = [];
        $rows = DB::table('assistant_passages as p')->join('assistant_sources as s', 'p.source_id', '=', 's.id')
            ->where('s.published', true)->whereNotNull('p.embedding')->select('s.title', 'p.excerpt', 'p.embedding')->cursor();
        foreach ($rows as $row) {
            $vector = json_decode($row->embedding, true, flags: JSON_THROW_ON_ERROR);
            $score = 0.0;
            foreach ($query as $i => $value) {
                $score += $value * $vector[$i];
            }
            if ($score >= 0.32) {
                $best[] = ['score' => $score, 'title' => $row->title, 'excerpt' => $row->excerpt];
                usort($best, fn (array $a, array $b): int => $b['score'] <=> $a['score']);
                $best = array_slice($best, 0, 4);
            }
        }

        return array_map(fn (array $hit): array => ['title' => $hit['title'], 'excerpt' => $hit['excerpt']], $best);
    }
}
