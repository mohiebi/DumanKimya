<?php

use App\Http\Controllers\Auth\InitialPasswordController;
use App\Http\Controllers\Cms\AssistantKnowledgeController;
use App\Http\Controllers\Cms\PageEditorController;
use App\Http\Controllers\Cms\PageMediaController;
use App\Http\Controllers\Cms\QuoteInboxController;
use App\Http\Controllers\Cms\StaffController;
use App\Http\Controllers\QuoteRequestController;
use App\Http\Controllers\SalesAssistantController;
use App\Http\Controllers\SiteHomeController;
use App\Http\Controllers\SiteProductController;
use App\Http\Controllers\SiteResourceController;
use Illuminate\Support\Facades\Route;

Route::get('/', SiteHomeController::class)->name('home');

$localizedSegments = [
    'en' => [
        'home' => '/',
        'facility' => 'facility',
        'products' => 'products',
        'industries' => 'industries',
        'certificates' => 'certificates',
        'about' => 'about',
        'contact' => 'contact',
        'privacy' => 'privacy',
    ],
    'tr' => [
        'home' => '/',
        'facility' => 'tesis',
        'products' => 'urunler',
        'industries' => 'sektorler',
        'certificates' => 'sertifikalar',
        'about' => 'hakkimizda',
        'contact' => 'iletisim',
        'privacy' => 'gizlilik',
    ],
];

$resourceSegments = [
    'en' => ['articles' => 'articles', 'catalogues' => 'catalogues'],
    'tr' => ['articles' => 'makaleler', 'catalogues' => 'kataloglar'],
];

foreach ($localizedSegments as $lang => $segments) {
    Route::prefix($lang)->name("site.{$lang}.")->group(function () use ($lang, $segments, $resourceSegments): void {
        foreach ($segments as $page => $segment) {
            Route::inertia($segment, 'site/index', ['lang' => $lang, 'page' => $page])->name($page);
        }

        Route::get($segments['products'].'/{slug}', SiteProductController::class)
            ->where('slug', '[a-z0-9]+(?:-[a-z0-9]+)*')->defaults('lang', $lang)->name('product');

        foreach ($resourceSegments[$lang] as $section => $segment) {
            if ($section === 'catalogues') {
                $downloadSegment = $lang === 'tr' ? 'indir' : 'download';
                $readerSegment = $lang === 'tr' ? 'urun-katalogu' : 'product-catalogue';
                Route::get($segment, [SiteResourceController::class, 'redirectCatalogue'])
                    ->defaults('lang', $lang)->name($section);
                Route::get("{$segment}/{$readerSegment}", [SiteResourceController::class, 'productCatalogue'])
                    ->defaults('lang', $lang)->name('catalogue-reader');
                Route::get("{$segment}/{id}/{$downloadSegment}", [PageMediaController::class, 'downloadCatalogue'])
                    ->where('id', '[A-Za-z0-9_-]+')->defaults('lang', $lang)->name('catalogue-download');
            } else {
                Route::get($segment, [SiteResourceController::class, 'index'])
                    ->defaults('lang', $lang)->name($section);
                Route::get($segment.'/{slug}', [SiteResourceController::class, 'show'])
                    ->where('slug', '[a-z0-9]+(?:-[a-z0-9]+)*')
                    ->defaults('lang', $lang)->name('articles-entry');
            }
        }

        $legacyNews = $lang === 'tr' ? 'haberler' : 'news';
        Route::get($legacyNews, [SiteResourceController::class, 'redirectNews'])
            ->defaults('lang', $lang)->name('news-legacy');
        Route::get($legacyNews.'/{slug}', [SiteResourceController::class, 'redirectNews'])
            ->where('slug', '[a-z0-9]+(?:-[a-z0-9]+)*')->defaults('lang', $lang)->name('news-entry-legacy');
    });
}

Route::post('sales-assistant', SalesAssistantController::class)
    ->middleware('throttle:10,1')->name('sales-assistant.chat');

Route::post('quote-requests', QuoteRequestController::class)->name('quote-requests.store');
Route::get('site-media/{page}/{asset}', [PageMediaController::class, 'show'])
    ->where('asset', PageMediaController::ASSET_PATTERN)->name('site.media.show');

Route::middleware('auth')->group(function () {
    Route::get('initial-password', [InitialPasswordController::class, 'edit'])->name('initial-password.edit');
    Route::put('initial-password', [InitialPasswordController::class, 'update'])->name('initial-password.update');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::prefix('dashboard/knowledge')->name('cms.knowledge.')->middleware('can:manage-knowledge')->group(function () {
        Route::get('/', [AssistantKnowledgeController::class, 'index'])->name('index');
        Route::post('embed', [AssistantKnowledgeController::class, 'embed'])->name('embed');
        Route::delete('questions/{question}', [AssistantKnowledgeController::class, 'resolve'])->whereNumber('question')->name('resolve');
        Route::post('/', [AssistantKnowledgeController::class, 'store'])->name('store');
        Route::patch('{source}', [AssistantKnowledgeController::class, 'update'])->whereNumber('source')->name('update');
        Route::delete('{source}', [AssistantKnowledgeController::class, 'destroy'])->whereNumber('source')->name('destroy');
    });
    Route::prefix('dashboard/content')->name('cms.pages.')->middleware('can:manage-cms')->group(function () {
        Route::get('{page}', [PageEditorController::class, 'edit'])->name('edit');
        Route::post('{page}', [PageEditorController::class, 'store'])->name('store');
        Route::get('{page}/preview/{lang}', [PageEditorController::class, 'preview'])->whereIn('lang', ['en', 'tr'])->name('preview');
        Route::get('products/preview/{product}/{lang}', [PageEditorController::class, 'previewProduct'])
            ->where('product', '[A-Za-z0-9_-]+')->whereIn('lang', ['en', 'tr'])->name('preview-product');
        Route::post('{page}/restore/{revision}', [PageEditorController::class, 'restore'])->whereNumber('revision')->name('restore');
        Route::post('{page}/media/{kind}', [PageMediaController::class, 'upload'])->whereIn('kind', ['image', 'pdf'])->name('media.upload');
        Route::get('{page}/media/{asset}', [PageMediaController::class, 'preview'])->where('asset', PageMediaController::ASSET_PATTERN)->name('media.preview');
    });
    Route::get('dashboard/quotes', [QuoteInboxController::class, 'index'])->middleware('can:manage-quotes')->name('cms.quotes.index');
    Route::get('dashboard/quotes/{quote}', [QuoteInboxController::class, 'show'])->middleware('can:manage-quotes')->name('cms.quotes.show');
    Route::patch('dashboard/quotes/{quote}', [QuoteInboxController::class, 'update'])->middleware('can:manage-quotes')->name('cms.quotes.update');
    Route::get('dashboard/staff', [StaffController::class, 'index'])->middleware('can:manage-staff')->name('cms.staff.index');
    Route::post('dashboard/staff', [StaffController::class, 'store'])->middleware('can:manage-staff')->name('cms.staff.store');
    Route::patch('dashboard/staff/{user}', [StaffController::class, 'update'])->middleware('can:manage-staff')->name('cms.staff.update');
});

require __DIR__.'/settings.php';
