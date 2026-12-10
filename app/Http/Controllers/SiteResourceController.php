<?php

namespace App\Http\Controllers;

use App\Actions\Cms\ResourceLibrary;
use Inertia\Inertia;
use Inertia\Response;

class SiteResourceController extends Controller
{
    public function index(ResourceLibrary $resources, string $lang, string $section): Response
    {
        return Inertia::render('site/index', [
            'lang' => $lang,
            'page' => $section,
            'resourcePage' => ['key' => $section, 'content' => $resources->published($section)],
        ]);
    }

    /** @param 'en'|'tr' $lang */
    public function show(ResourceLibrary $resources, string $slug, string $lang, string $section): Response
    {
        $entry = collect($resources->published($section)['items'] ?? [])->firstWhere("{$lang}.slug", $slug);
        abort_if(! $entry, 404);

        return Inertia::render('site/resource', [
            'lang' => $lang,
            'section' => $section,
            'entry' => $entry,
        ]);
    }
}
