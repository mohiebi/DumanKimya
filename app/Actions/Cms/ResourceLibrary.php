<?php

namespace App\Actions\Cms;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * @phpstan-type ResourceEntry array{id: string, en: array<string, string|null>, tr: array<string, string|null>, shared?: array<string, string|null>}
 * @phpstan-type ResourcePage array{en?: array<string, string|null>, tr?: array<string, string|null>, items?: list<ResourceEntry>}
 */
class ResourceLibrary
{
    public const SECTIONS = ['news', 'articles', 'catalogues'];

    public const BUNDLED_ASSET_PATTERN = 'duman-(?:product-catalogue-en|urun-katalogu-tr)\.pdf';

    /** @return ResourcePage */
    public function published(string $section): array
    {
        $content = Schema::hasTable('cms_page_revisions')
            ? DB::table('cms_page_revisions')->where('page', $section)->where('published', true)->latest('id')->value('content')
            : null;

        $published = is_string($content)
            ? json_decode($content, true, flags: JSON_THROW_ON_ERROR)
            : [];

        return $published + ['items' => config("cms.pages.{$section}.defaultItems", [])];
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
