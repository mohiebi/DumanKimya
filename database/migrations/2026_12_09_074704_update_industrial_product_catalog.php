<?php

use App\Actions\Cms\ProductCatalog;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public $withinTransaction = false;

    public function up(): void
    {
        $catalog = app(ProductCatalog::class);
        $updates = Arr::only(array_column($catalog->defaults(), null, 'id'), [
            'liquid-caustic-soda', 'hydrogen-peroxide', 'citric-acid-monohydrate',
        ]);

        Cache::lock('cms-page:products', 30)->block(5, function () use ($catalog, $updates): void {
            DB::transaction(function () use ($catalog, $updates): void {
                $revisions = DB::table('cms_page_revisions')->where('page', 'products')->latest('id');
                $latest = (clone $revisions)->first();
                $published = (clone $revisions)->where('published', true)->first();

                foreach (array_filter([$published, $latest?->id !== $published?->id ? $latest : null]) as $revision) {
                    $content = json_decode($revision->content, true, flags: JSON_THROW_ON_ERROR);
                    if (! isset($content['items'])) {
                        continue;
                    }

                    $items = array_column($content['items'], null, 'id');
                    foreach ($updates as $id => $update) {
                        if (! isset($items[$id])) {
                            $items[$id] = $update;

                            continue;
                        }

                        $items[$id] = array_replace_recursive($items[$id], [
                            'en' => Arr::only($update['en'], ['name', 'summary', 'applications', 'customers', 'grade']),
                            'tr' => Arr::only($update['tr'], ['name', 'summary', 'applications', 'customers', 'grade']),
                            'shared' => Arr::only(array_filter($update['shared'] ?? []), ['formula', 'cas', 'ec', 'molarMass', 'industries']),
                        ]);
                    }

                    $items = array_values($items);
                    if ($items === $content['items']) {
                        continue;
                    }

                    if ($revision->published) {
                        $catalog->reserveSlugs($items);
                        DB::table('cms_page_revisions')->where('id', $revision->id)->update(['published' => false]);
                    }

                    $content['items'] = $items;
                    DB::table('cms_page_revisions')->insert([
                        'page' => 'products',
                        'content' => json_encode($content, JSON_THROW_ON_ERROR),
                        'published' => (bool) $revision->published,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            });
        });
    }

    /** Keep catalog revisions on rollback because editors may have based later work on them. */
    public function down(): void {}
};
