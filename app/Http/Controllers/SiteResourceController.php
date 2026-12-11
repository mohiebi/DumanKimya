<?php

namespace App\Http\Controllers;

use App\Actions\Cms\ResourceLibrary;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SiteResourceController extends Controller
{
    public function redirectCatalogue(Request $request, string $lang): RedirectResponse
    {
        return redirect()->route("site.{$lang}.catalogue-reader", $request->query(), 301);
    }

    public function productCatalogue(ResourceLibrary $resources, string $lang): Response
    {
        $entries = collect($resources->published('catalogues')['items'] ?? []);
        abort_if($entries->isEmpty(), 404);

        [$catalogues, $otherCatalogues] = $entries->partition('id', ResourceLibrary::PRODUCT_CATALOGUE_ID);

        return Inertia::render('site/catalogue', [
            'lang' => $lang,
            'catalogue' => $catalogues->first(),
            'downloads' => $otherCatalogues->values()->all(),
        ]);
    }

    public function index(ResourceLibrary $resources, string $lang): Response
    {
        $content = $resources->published('articles');
        $content['items'] = array_map(function (array $article): array {
            unset($article['en']['body'], $article['tr']['body']);

            return $article;
        }, $content['items'] ?? []);

        return Inertia::render('site/index', [
            'lang' => $lang,
            'page' => 'articles',
            'resourcePage' => ['key' => 'articles', 'content' => $content],
        ]);
    }

    /** @param 'en'|'tr' $lang */
    public function show(ResourceLibrary $resources, string $slug, string $lang): Response
    {
        $entry = collect($resources->published('articles')['items'] ?? [])->firstWhere("{$lang}.slug", $slug);
        abort_if(! $entry, 404);

        return Inertia::render('site/resource', [
            'lang' => $lang,
            'entry' => $entry,
        ]);
    }

    public function redirectNews(ResourceLibrary $resources, Request $request): RedirectResponse
    {
        /** @var 'en'|'tr' $lang */
        $lang = $request->route('lang');
        $slug = $request->route('slug');
        if (! is_string($slug)) {
            return redirect()->route("site.{$lang}.articles", status: 301);
        }

        $articleSlug = $resources->articleSlugForNews($lang, $slug);
        abort_if($articleSlug === null, 404);

        return redirect()->route("site.{$lang}.articles-entry", $articleSlug, 301)
            ->header('Cache-Control', 'no-store');
    }
}
