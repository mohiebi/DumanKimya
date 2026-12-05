<?php

namespace App\Actions\Cms;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;

class ProductCatalog
{
    public function defaults(): array
    {
        return File::json(resource_path('js/data/catalog-defaults.json'));
    }

    public function live(): array
    {
        return $this->content(true)['items'] ?? $this->defaults();
    }

    public function content(bool $published): array
    {
        if (! Schema::hasTable('cms_page_revisions')) {
            return [];
        }

        $revision = DB::table('cms_page_revisions')->where('page', 'products')
            ->when($published, fn ($query) => $query->where('published', true))
            ->latest('id')->value('content');

        return $revision ? json_decode($revision, true, flags: JSON_THROW_ON_ERROR) : [];
    }

    public function resolve(string $lang, string $slug): ?array
    {
        $live = $this->live();
        $current = collect($live)->first(fn (array $entry): bool => $entry[$lang]['slug'] === $slug);
        if ($current) {
            return $current;
        }

        $id = $this->originalSlugs($lang)[$slug] ?? null;
        if ($id === null && Schema::hasTable('cms_product_slug_aliases')) {
            $id = DB::table('cms_product_slug_aliases')->where('lang', $lang)->where('slug', $slug)->value('product_id');
        }

        return collect($live)->first(fn (array $entry): bool => $entry['id'] === $id);
    }

    public function reserveSlugs(array $items): void
    {
        $claims = [];

        foreach (['en', 'tr'] as $lang) {
            $reserved = $this->originalSlugs($lang) + DB::table('cms_product_slug_aliases')
                ->where('lang', $lang)->pluck('product_id', 'slug')->all();
            $used = [];

            foreach ($items as $index => $item) {
                $slug = $item[$lang]['slug'];
                if (isset($used[$slug]) || (isset($reserved[$slug]) && $reserved[$slug] !== $item['id'])) {
                    throw ValidationException::withMessages([
                        "content.items.{$index}.{$lang}.slug" => 'This URL is already used by another product.',
                    ]);
                }

                $used[$slug] = true;
                $claims[] = ['lang' => $lang, 'slug' => $slug, 'product_id' => $item['id']];
            }
        }

        if ($claims) {
            DB::table('cms_product_slug_aliases')->insertOrIgnore($claims);
        }
    }

    private function originalSlugs(string $lang): array
    {
        return collect($this->defaults())->mapWithKeys(fn (array $entry): array => [$entry[$lang]['slug'] => $entry['id']])->all();
    }
}
