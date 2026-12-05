<?php

namespace App\Http\Controllers;

use App\Actions\Cms\ProductCatalog;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SiteProductController extends Controller
{
    /** @param 'en'|'tr' $lang */
    public function __invoke(ProductCatalog $catalog, string $slug, string $lang): Response|RedirectResponse
    {
        $entry = $catalog->resolve($lang, $slug);
        abort_if(! $entry, 404);
        if ($entry[$lang]['slug'] !== $slug) {
            return redirect()->route("site.{$lang}.product", $entry[$lang]['slug'], 301)
                ->header('Cache-Control', 'no-store');
        }

        return Inertia::render('site/product', [
            'lang' => $lang,
            'slug' => $slug,
            'productEntry' => $entry,
        ]);
    }
}
