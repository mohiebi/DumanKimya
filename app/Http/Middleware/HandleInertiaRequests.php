<?php

namespace App\Http\Middleware;

use App\Actions\Cms\ProductCatalog;
use App\Actions\Cms\ResourceLibrary;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'salesAssistant' => filled(config('services.assistant.key')),
            'documentCatalogues' => fn () => $request->routeIs('site.*')
                ? collect(app(ResourceLibrary::class)->published('catalogues')['items'] ?? [])
                    ->map(fn (array $entry): array => [
                        'id' => $entry['id'],
                        'en' => filled($entry['en']['pdf'] ?? null) ? $entry['en']['title'] : null,
                        'tr' => filled($entry['tr']['pdf'] ?? null) ? $entry['tr']['title'] : null,
                    ])->values()->all()
                : [],
            'canManageQuotes' => $request->user()?->can('manage-quotes') ?? false,
            'canManageCms' => $request->user()?->can('manage-cms') ?? false,
            'canManageStaff' => $request->user()?->can('manage-staff') ?? false,
            'canManageKnowledge' => $request->user()?->can('manage-knowledge') ?? false,
            'cmsNavigation' => fn () => $request->user()?->can('manage-cms')
                ? collect(config()->array('cms.pages'))->map(fn (array $page, string $key) => ['key' => $key, 'title' => $page['title']])->values()->all()
                : [],
            'cmsPages' => fn () => $request->routeIs('site.*', 'cms.pages.preview', 'cms.pages.preview-product')
                ? $this->publishedPages(app(ProductCatalog::class))
                : [],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /** @return array<string, mixed> */
    private function publishedPages(ProductCatalog $catalog): array
    {
        $pages = Schema::hasTable('cms_page_revisions')
            ? DB::table('cms_page_revisions')->where('published', true)->whereNotIn('page', ResourceLibrary::SECTIONS)->orderBy('id')->pluck('content', 'page')
                ->map(fn (string $content) => json_decode($content, true, flags: JSON_THROW_ON_ERROR))->all()
            : [];

        $pages['products']['items'] = $catalog->visible($pages['products']['items'] ?? $catalog->defaults());
        $pages['navigation']['items'] ??= config()->array('cms.pages.navigation.defaultItems');

        return $pages;
    }
}
