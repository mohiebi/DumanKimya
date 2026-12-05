<?php

use App\Http\Controllers\Cms\PageEditorController;
use App\Http\Controllers\Cms\QuoteInboxController;
use App\Http\Controllers\QuoteRequestController;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

Route::inertia('/', 'welcome')->name('home');

$productSlugs = File::json(resource_path('js/data/product-slugs.json'));

$localizedSegments = [
    'en' => [
        'home' => '/',
        'products' => 'products',
        'industries' => 'industries',
        'certificates' => 'certificates',
        'about' => 'about',
        'contact' => 'contact',
        'privacy' => 'privacy',
    ],
    'tr' => [
        'home' => '/',
        'products' => 'urunler',
        'industries' => 'sektorler',
        'certificates' => 'sertifikalar',
        'about' => 'hakkimizda',
        'contact' => 'iletisim',
        'privacy' => 'gizlilik',
    ],
];

foreach ($localizedSegments as $lang => $segments) {
    Route::prefix($lang)->name("site.{$lang}.")->group(function () use ($lang, $productSlugs, $segments): void {
        foreach ($segments as $page => $segment) {
            Route::inertia($segment, 'site/index', ['lang' => $lang, 'page' => $page])->name($page);
        }

        Route::get($segments['products'].'/{slug}', fn (string $slug): Response => Inertia::render('site/product', [
            'lang' => $lang,
            'slug' => $slug,
        ]))->whereIn('slug', array_column($productSlugs, $lang))->name('product');
    });
}

Route::post('quote-requests', QuoteRequestController::class)->name('quote-requests.store');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
    Route::get('dashboard/content/home', [PageEditorController::class, 'edit'])->middleware('can:manage-cms')->name('cms.home.edit');
    Route::post('dashboard/content/home', [PageEditorController::class, 'store'])->middleware('can:manage-cms')->name('cms.home.store');
    Route::get('dashboard/quotes', [QuoteInboxController::class, 'index'])->middleware('can:manage-quotes')->name('cms.quotes.index');
    Route::get('dashboard/quotes/{quote}', [QuoteInboxController::class, 'show'])->middleware('can:manage-quotes')->name('cms.quotes.show');
    Route::patch('dashboard/quotes/{quote}', [QuoteInboxController::class, 'update'])->middleware('can:manage-quotes')->name('cms.quotes.update');
});

require __DIR__.'/settings.php';
