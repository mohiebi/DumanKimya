<?php

namespace App\Actions\Cms;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AssistantKnowledge
{
    /** @param array{kind: string, title: string, keywords: ?string, body: string, published: bool} $data */
    public function save(array $data, ?int $source = null, ?int $version = null): int
    {
        return DB::transaction(function () use ($data, $source, $version): int {
            $data['updated_at'] = now();
            if ($source === null) {
                $source = DB::table('assistant_sources')->insertGetId([...$data, 'created_at' => now()]);
            } else {
                $updated = DB::table('assistant_sources')->where('id', $source)->where('version', $version)
                    ->update([...$data, 'version' => DB::raw('version + 1')]);
                if (! $updated) {
                    throw ValidationException::withMessages(['version' => 'This source changed. Reload before saving.']);
                }
                DB::table('assistant_passages')->where('source_id', $source)->delete();
            }

            if ($data['published']) {
                $rows = [];
                $labels = $data['title'].' '.$data['keywords'];
                foreach ($this->split($data['body']) as $excerpt) {
                    $rows[] = [
                        'source_id' => $source,
                        'excerpt' => $excerpt,
                        'search_text' => $this->normalize($labels.' '.$excerpt),
                    ];
                }
                foreach (array_chunk($rows, 50) as $batch) {
                    DB::table('assistant_passages')->insert($batch);
                }
            }

            return $source;
        });
    }

    /** @return list<string> */
    private function split(string $body): array
    {
        $passages = [];
        foreach (preg_split('/\n[ \t]*---[ \t]*\r?\n/u', $body) ?: [] as $page) {
            $page = trim($page);
            $length = mb_strlen($page);
            for ($start = 0; $start < $length; $start += 1000) {
                $passages[] = mb_substr($page, $start, 1200);
                if ($start + 1200 >= $length) {
                    break;
                }
            }
        }

        return $passages;
    }

    private function normalize(string $text): string
    {
        return ' '.preg_replace('/[^a-z0-9]+/', ' ', strtolower(Str::ascii($text, 'tr'))).' ';
    }

    /** @return list<array{title: string, excerpt: string}> */
    public function search(string $question, string $previous = ''): array
    {
        $keywords = $this->keywords($question, $previous);
        $semantic = app(SemanticSearch::class)->search($question);
        $results = [];
        for ($i = 0; $i < 4; $i++) {
            foreach ([$keywords[$i] ?? null, $semantic[$i] ?? null] as $hit) {
                if ($hit !== null && ! in_array($hit, $results, true)) {
                    $results[] = $hit;
                }
            }
        }

        return array_slice($results, 0, 4);
    }

    /** @return list<array{title: string, excerpt: string}> */
    private function keywords(string $question, string $previous): array
    {
        $common = explode(' ', 'the are any for from with you your does have can and how what where when will please about this our would could need want tell bir var icin ile hangi nasil nedir bana bilgi verir misiniz almak istiyorum');
        $scores = [];
        $bindings = [];
        $seen = [];
        foreach ([[$question, 16, 12], [$previous, 1, 4]] as [$text, $weight, $limit]) {
            $count = 0;
            foreach (explode(' ', $this->normalize($text)) as $term) {
                if (strlen($term) < 3 || strlen($term) > 60 || isset($seen[$term]) || in_array($term, $common, true)) {
                    continue;
                }
                $seen[$term] = true;
                $scores[] = "{$weight} * (case when p.search_text like ? then 3 when p.search_text like ? then 1 else 0 end)";
                $bindings[] = "% {$term} %";
                $bindings[] = '% '.substr($term, 0, 5).'%';
                if (++$count === $limit) {
                    break;
                }
            }
        }
        if (! $scores) {
            return [];
        }

        $ranked = DB::table('assistant_passages as p')
            ->join('assistant_sources as s', 's.id', '=', 'p.source_id')
            ->where('s.published', true)
            ->select(['s.title', 's.kind', 'p.excerpt', 'p.id'])
            ->selectRaw(implode(' + ', $scores).' as relevance', $bindings);

        $rows = DB::query()->fromSub($ranked, 'ranked_passages')->where('relevance', '>', 0)
            ->orderByDesc('relevance')->orderByRaw("case when kind = 'faq' then 0 else 1 end")
            ->orderBy('id')->limit(4)->get();
        $matches = [];
        foreach ($rows as $row) {
            $matches[] = ['title' => $row->title, 'excerpt' => $row->excerpt];
        }

        return $matches;
    }
}
