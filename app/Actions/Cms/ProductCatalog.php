<?php

namespace App\Actions\Cms;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use UnexpectedValueException;

/**
 * @phpstan-type PublishedTranslation array{slug: string, name: string, summary: string, applications?: string|null, customers?: string|null, grade?: string|null, packaging?: string|null, seoTitle?: string|null, seoDescription?: string|null}
 * @phpstan-type PublishedProduct array{id: string, en: PublishedTranslation, tr: PublishedTranslation, shared?: array<string, string|null>}
 * @phpstan-type DraftProduct array{id: string, en?: array<string, string|null>, tr?: array<string, string|null>, shared?: array<string, string|null>}
 */
class ProductCatalog
{
    /** @return list<PublishedProduct> */
    public function defaults(): array
    {
        $entries = File::json(resource_path('js/data/catalog-defaults.json'), JSON_THROW_ON_ERROR);
        if (! array_is_list($entries)) {
            throw new UnexpectedValueException('The default product catalog must be a list.');
        }

        return $entries;
    }

    /** @return list<PublishedProduct> */
    public function live(): array
    {
        return $this->visible($this->content(true)['items'] ?? $this->defaults());
    }

    /**
     * @param  list<PublishedProduct>  $items
     * @return list<PublishedProduct>
     */
    public function visible(array $items): array
    {
        $public = config()->array('cms.public_product_ids');

        return array_values(array_filter($items, fn (array $item): bool => in_array($item['id'], $public, true)));
    }

    /**
     * @return ($published is true ? array{items?: list<PublishedProduct>, ...} : array{items?: list<DraftProduct>, ...})
     */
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

    /**
     * @param  'en'|'tr'  $lang
     * @return PublishedProduct|null
     */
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

    /** @param list<PublishedProduct> $items */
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

    /**
     * @param  'en'|'tr'  $lang
     * @return array<array-key, string>
     */
    private function originalSlugs(string $lang): array
    {
        return collect($this->defaults())->mapWithKeys(fn (array $entry): array => [$entry[$lang]['slug'] => $entry['id']])->all();
    }
}
