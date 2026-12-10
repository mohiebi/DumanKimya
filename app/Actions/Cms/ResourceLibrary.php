<?php

namespace App\Actions\Cms;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * @phpstan-type ResourceEntry array{id: string, en: array<string, string|null>, tr: array<string, string|null>, shared?: array<string, string|null>}
 * @phpstan-type ResourcePage array{en?: array<string, string|null>, tr?: array<string, string|null>, items?: list<ResourceEntry>, newsMerged?: bool}
 */
class ResourceLibrary
{
    public const SECTIONS = ['news', 'articles', 'catalogues'];

    public const BUNDLED_ASSET_PATTERN = 'duman-(?:product-catalogue-en|urun-katalogu-tr)\.pdf';

    public const PRODUCT_CATALOGUE_ID = 'product-catalogue';

    /** @return ResourcePage */
    public function published(string $section): array
    {
        $content = $this->revision($section, true);

        return $section === 'articles'
            ? $this->mergeNews($content, true)
            : $content + ['items' => config("cms.pages.{$section}.defaultItems", [])];
    }

    /**
     * @param  ResourcePage  $content
     * @return ResourcePage
     */
    public function mergeNews(array $content, bool $published): array
    {
        if ($content['newsMerged'] ?? false) {
            return $content;
        }

        $articles = $content['items'] ?? array_values(config()->array('cms.pages.articles.defaultItems'));
        $usedSlugs = ['en' => [], 'tr' => []];
        foreach ($articles as $article) {
            foreach (['en', 'tr'] as $lang) {
                if ($slug = $article[$lang]['slug'] ?? null) {
                    $usedSlugs[$lang][$slug] = true;
                }
            }
        }

        foreach ($this->news($published) as $entry) {
            $entry['id'] = $this->articleId($entry['id']);
            foreach (['en', 'tr'] as $lang) {
                $original = $entry[$lang]['slug'] ?? null;
                if ($original === null) {
                    continue;
                }

                $slug = $original;
                for ($number = 1; isset($usedSlugs[$lang][$slug]); $number++) {
                    $suffix = $number === 1 ? '-news' : "-news-{$number}";
                    $slug = rtrim(substr($original, 0, 100 - strlen($suffix)), '-').$suffix;
                }
                $usedSlugs[$lang][$slug] = true;
                $entry[$lang]['slug'] = $slug;
            }
            $articles[] = $entry;
        }

        $content['items'] = $articles;

        return $content;
    }

    /** @param 'en'|'tr' $lang */
    public function articleSlugForNews(string $lang, string $slug): ?string
    {
        $news = collect($this->news(true))->firstWhere("{$lang}.slug", $slug);
        if (! $news) {
            return null;
        }

        $article = collect($this->published('articles')['items'] ?? [])->firstWhere('id', $this->articleId($news['id']));

        return $article[$lang]['slug'] ?? null;
    }

    /** @return list<ResourceEntry> */
    private function news(bool $published): array
    {
        return $this->revision('news', $published)['items'] ?? config('cms.legacy_news_items', []);
    }

    private function articleId(string $newsId): string
    {
        return 'news-'.sha1($newsId);
    }

    /** @return ResourcePage */
    private function revision(string $section, bool $published): array
    {
        $content = Schema::hasTable('cms_page_revisions')
            ? DB::table('cms_page_revisions')->where('page', $section)
                ->when($published, fn ($query) => $query->where('published', true))
                ->latest('id')->value('content')
            : null;

        return is_string($content)
            ? json_decode($content, true, flags: JSON_THROW_ON_ERROR)
            : [];
    }

    public static function bundledAsset(string $section, string $asset): ?string
    {
        if ($section !== 'catalogues' || preg_match('/^'.self::BUNDLED_ASSET_PATTERN.'$/D', $asset) !== 1) {
            return null;
        }

        $path = resource_path("brand/catalogues/{$asset}");

        return is_file($path) ? $path : null;
    }
}
