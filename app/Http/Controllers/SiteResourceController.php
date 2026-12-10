<?php

namespace App\Http\Controllers;

use App\Actions\Cms\ResourceLibrary;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SiteResourceController extends Controller
{
    public function index(ResourceLibrary $resources, string $lang, string $section): Response
    {
        $content = $resources->published($section);
        if ($section === 'articles') {
            $content['items'] = array_map(function (array $article): array {
                unset($article['en']['body'], $article['tr']['body']);

                return $article;
            }, $content['items'] ?? []);
        }

        return Inertia::render('site/index', [
            'lang' => $lang,
            'page' => $section,
            'resourcePage' => ['key' => $section, 'content' => $content],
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
