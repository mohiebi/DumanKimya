<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

uses(LazilyRefreshDatabase::class);

test('the document center lists published catalogue titles without exposing upload paths', function () {
    $this->withoutVite()->get(route('site.en.home'))->assertInertia(fn ($page) => $page
        ->where('documentCatalogues.0.id', 'product-catalogue')
        ->where('documentCatalogues.0.en', 'Duman Kimya Product Catalogue')
        ->missing('documentCatalogues.0.pdf'));
});

test('bilingual editorial drafts stay private until both versions are published', function () {
    $this->withoutVite();
    $section = 'articles';
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $content = [
        'en' => ['title' => 'Updates', 'sub' => 'From Duman Kimya'],
        'tr' => ['title' => 'Güncel yazılar', 'sub' => 'Duman Kimya’dan'],
        'items' => [[
            'id' => 'spring-update',
            'en' => ['title' => 'Spring update', 'slug' => 'spring-update', 'summary' => 'An update for customers.', 'body' => 'English body.'],
            'tr' => ['title' => 'Bahar güncellemesi', 'slug' => 'bahar-guncellemesi', 'summary' => 'Müşterilerimize duyuru.', 'body' => 'Türkçe içerik.'],
        ]],
    ];

    $this->actingAs($editor)->post(route('cms.pages.store', $section), [
        'content' => $content, 'publish' => false,
    ])->assertRedirect(route('cms.pages.edit', $section));

    $this->get(route('cms.pages.preview', [$section, 'tr']))
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow')
        ->assertInertia(fn ($page) => $page->where('cmsPreview.content.items.0.tr.title', 'Bahar güncellemesi'));
    $this->get(route("site.en.{$section}"))
        ->assertInertia(fn ($page) => $page->has('resourcePage.content.items', 2)
            ->where('resourcePage.content.items.0.id', 'prepare-a-quote-request'));
    $this->get(route("site.en.{$section}-entry", 'spring-update'))->assertNotFound();

    $this->post(route('cms.pages.store', $section), [
        'content' => $content, 'publish' => true, 'base_revision' => DB::table('cms_page_revisions')->where('page', $section)->max('id'),
    ])->assertRedirect(route('cms.pages.edit', $section));

    $this->get(route("site.en.{$section}"))
        ->assertInertia(fn ($page) => $page
            ->where('resourcePage.content.items.0.en.title', 'Spring update')
            ->missing('resourcePage.content.items.0.en.body'));
    $this->get(route("site.en.{$section}-entry", 'spring-update'))
        ->assertInertia(fn ($page) => $page->component('site/resource')->where('entry.en.body', 'English body.'));
    $this->get(route("site.tr.{$section}-entry", 'bahar-guncellemesi'))
        ->assertInertia(fn ($page) => $page->component('site/resource')->where('entry.tr.body', 'Türkçe içerik.'));
    $this->get(route('site.en.home'))->assertInertia(fn ($page) => $page->missing("cmsPages.{$section}"));
});

test('publishing rejects missing translations and duplicate slugs within a section', function () {
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $content = [
        'en' => ['title' => 'News', 'sub' => 'Updates'],
        'tr' => ['title' => 'Haberler', 'sub' => 'Gelişmeler'],
        'items' => [
            [
                'id' => 'first',
                'en' => ['title' => 'Update', 'slug' => 'update', 'summary' => 'Summary.', 'body' => 'Body.'],
                'tr' => ['title' => 'Duyuru', 'slug' => 'duyuru', 'summary' => 'Özet.'],
            ],
            [
                'id' => 'second',
                'en' => ['title' => 'Second update', 'slug' => 'update', 'summary' => 'Summary.', 'body' => 'Body.'],
                'tr' => ['title' => 'İkinci duyuru', 'slug' => 'ikinci-duyuru', 'summary' => 'Özet.', 'body' => 'İçerik.'],
            ],
        ],
    ];

    $this->actingAs($editor)->post(route('cms.pages.store', 'articles'), [
        'content' => $content, 'publish' => true,
    ])->assertSessionHasErrors(['content.items.0.tr.body', 'content.items.1.en.slug']);

    $this->assertDatabaseCount('cms_page_revisions', 0);
});

test('published news moves into Articles while its old links and cover still work', function () {
    $this->withoutVite();
    Storage::fake('local');
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $cover = 'b9e90fd6-f9ff-4c75-b2ac-e3bc291579ca.jpg';
    Storage::disk('local')->put("cms/news/{$cover}", 'Old news cover');
    $news = [
        'id' => 'shared-id',
        'en' => ['title' => 'Company announcement', 'slug' => 'company-update', 'summary' => 'A company update.', 'body' => 'The original update.'],
        'tr' => ['title' => 'Şirket duyurusu', 'slug' => 'sirket-duyurusu', 'summary' => 'Şirketten bir duyuru.', 'body' => 'Duyuru içeriği.'],
        'shared' => ['image' => $cover],
    ];
    $article = [
        'id' => 'shared-id',
        'en' => ['title' => 'An existing article', 'slug' => 'company-update', 'summary' => 'An article.', 'body' => 'Article body.'],
        'tr' => ['title' => 'Mevcut makale', 'slug' => 'mevcut-makale', 'summary' => 'Bir makale.', 'body' => 'Makale içeriği.'],
    ];
    $pageCopy = ['en' => ['title' => 'Articles', 'sub' => 'Updates'], 'tr' => ['title' => 'Makaleler', 'sub' => 'Gelişmeler']];
    DB::table('cms_page_revisions')->insert([
        ['page' => 'news', 'published' => true, 'content' => json_encode(['items' => [$news]], JSON_THROW_ON_ERROR)],
        ['page' => 'articles', 'published' => true, 'content' => json_encode([...$pageCopy, 'items' => [$article]], JSON_THROW_ON_ERROR)],
    ]);

    $this->get('/en/news')->assertStatus(301)->assertRedirectToRoute('site.en.articles');
    $this->get('/tr/haberler/sirket-duyurusu')->assertStatus(301)
        ->assertRedirectToRoute('site.tr.articles-entry', 'sirket-duyurusu');
    $this->get('/en/news/company-update')->assertStatus(301)
        ->assertRedirectToRoute('site.en.articles-entry', 'company-update-news');
    $this->get('/en/articles/company-update')->assertInertia(fn ($page) => $page
        ->where('entry.en.title', 'An existing article'));
    $this->get('/en/articles/company-update-news')->assertInertia(fn ($page) => $page
        ->where('entry.en.title', 'Company announcement'));
    $this->get(route('site.media.show', ['articles', $cover]))->assertOk()->assertStreamedContent('Old news cover');
    $this->get(route('site.media.show', ['news', $cover]))->assertOk();

    $response = $this->actingAs($editor)->get(route('cms.pages.edit', 'articles'));
    $response->assertOk()->assertInertia(fn ($page) => $page->where('cmsNavigation', fn ($links) => $links->contains('key', 'articles') && ! $links->contains('key', 'news')));
    $editorPage = $response->viewData('page')['props']['revision'];
    $merged = json_decode($editorPage->content, true, flags: JSON_THROW_ON_ERROR);
    expect($merged['items'])->toHaveCount(2);
    $this->get(route('cms.pages.edit', 'news'))->assertRedirectToRoute('cms.pages.edit', 'articles');

    $this->post(route('cms.pages.store', 'articles'), [
        'content' => $merged, 'publish' => true, 'base_revision' => $editorPage->id,
    ])->assertRedirectToRoute('cms.pages.edit', 'articles');
    $this->get('/en/news/company-update')->assertRedirectToRoute('site.en.articles-entry', 'company-update-news');

    $this->post(route('cms.pages.store', 'articles'), [
        'content' => [...$pageCopy, 'items' => [$article]],
        'publish' => true,
        'base_revision' => DB::table('cms_page_revisions')->where('page', 'articles')->max('id'),
    ])->assertRedirectToRoute('cms.pages.edit', 'articles');
    $this->get('/en/news/company-update')->assertNotFound();
    $this->get(route('site.media.show', ['news', $cover]))->assertNotFound();
});

test('an unpublished legacy news draft is available in the article preview only', function () {
    $this->withoutVite();
    $editor = User::factory()->create(['cms_role' => 'editor']);
    DB::table('cms_page_revisions')->insert([
        'page' => 'news',
        'published' => false,
        'content' => json_encode(['items' => [[
            'id' => 'internal-update',
            'en' => ['slug' => 'internal-update', 'title' => 'Internal update'],
            'tr' => ['slug' => 'dahili-duyuru', 'title' => 'Dahili duyuru'],
        ]]], JSON_THROW_ON_ERROR),
    ]);

    $this->get('/en/news/internal-update')->assertNotFound();
    $this->get('/en/articles/internal-update')->assertNotFound();
    $this->actingAs($editor)->get(route('cms.pages.preview', ['articles', 'tr']))
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow')
        ->assertInertia(fn ($page) => $page->where('cmsPreview.content.items.1.tr.title', 'Dahili duyuru'));
});

test('catalogue uploads are downloaded in the selected language only after publication', function () {
    $this->withoutVite();
    Storage::fake('local');
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $englishPdf = "%PDF-1.4\nEnglish brochure";
    $turkishPdf = "%PDF-1.4\nTürkçe broşür";
    $upload = route('cms.pages.media.upload', ['catalogues', 'pdf']);
    $englishAsset = $this->actingAs($editor)->postJson($upload, [
        'file' => UploadedFile::fake()->createWithContent('english.pdf', $englishPdf),
    ])->assertCreated()->json('asset');
    $turkishAsset = $this->postJson($upload, [
        'file' => UploadedFile::fake()->createWithContent('turkish.pdf', $turkishPdf),
    ])->assertCreated()->json('asset');
    $content = [
        'en' => ['title' => 'Catalogues', 'sub' => 'Download brochures'],
        'tr' => ['title' => 'Kataloglar', 'sub' => 'Broşürleri indirin'],
        'items' => [[
            'id' => 'industrial-range',
            'en' => ['title' => 'Industrial Range', 'summary' => 'English brochure', 'pdf' => $englishAsset],
            'tr' => ['title' => 'Endüstriyel Ürünler', 'summary' => 'Türkçe broşür', 'pdf' => $turkishAsset],
        ]],
    ];

    $this->post(route('cms.pages.store', 'catalogues'), [
        'content' => $content, 'publish' => false,
    ])->assertRedirect();
    $this->get(route('site.en.catalogue-download', 'industrial-range'))->assertNotFound();
    $this->get(route('site.media.show', ['catalogues', $englishAsset]))->assertNotFound();

    $this->post(route('cms.pages.store', 'catalogues'), [
        'content' => $content, 'publish' => true, 'base_revision' => DB::table('cms_page_revisions')->where('page', 'catalogues')->max('id'),
    ])->assertRedirect(route('cms.pages.edit', 'catalogues'));
    $this->app['auth']->forgetGuards();

    $this->get(route('site.en.catalogue-download', 'industrial-range'))
        ->assertDownload('industrial-range-en.pdf')->assertStreamedContent($englishPdf);
    $this->get(route('site.tr.catalogue-download', 'industrial-range'))
        ->assertDownload('endustriyel-urunler-tr.pdf')->assertStreamedContent($turkishPdf);
    $this->get(route('site.tr.catalogue-reader'))->assertInertia(fn ($page) => $page
        ->component('site/catalogue')
        ->where('catalogue', null)
        ->where('downloads.0.tr.title', 'Endüstriyel Ürünler'));

    $this->actingAs($editor)->post(route('cms.pages.store', 'catalogues'), [
        'content' => [...$content, 'items' => []],
        'publish' => true,
        'base_revision' => DB::table('cms_page_revisions')->where('page', 'catalogues')->max('id'),
    ])->assertRedirect();
    $this->get(route('site.tr.catalogue-download', 'industrial-range'))->assertNotFound();
    $this->get(route('site.en.catalogue-download', 'product-catalogue'))->assertNotFound();
    $this->get(route('site.en.catalogue-reader'))->assertNotFound();
});

test('the starter brochure is visible to visitors and editable by staff before any revisions exist', function () {
    $this->withoutVite();
    $editor = User::factory()->create(['cms_role' => 'editor']);

    $this->get(route('site.en.catalogue-download', 'product-catalogue'))
        ->assertDownload('duman-kimya-product-catalogue-en.pdf')
        ->assertHeader('Cache-Control', 'no-store, private');
    $this->get(route('site.tr.catalogue-download', 'product-catalogue'))
        ->assertDownload('duman-kimya-urun-katalogu-tr.pdf');
    $this->get(route('cms.pages.edit', 'catalogues'))->assertRedirect(route('login'));
    $this->actingAs($editor)->get(route('cms.pages.edit', 'catalogues'))
        ->assertInertia(fn ($page) => $page->where('definition.defaultItems.0.id', 'product-catalogue'));
    $this->get(route('cms.pages.preview', ['catalogues', 'tr']))
        ->assertInertia(fn ($page) => $page
            ->where('cmsPreview.content.items.0.tr.title', 'Duman Kimya Ürün Kataloğu'));
});

test('old catalogue links permanently redirect to the reader in the same language', function (string $oldPath, string $readerPath) {
    $this->get($oldPath.'?utm_source=brochure')
        ->assertMovedPermanently()
        ->assertRedirect($readerPath.'?utm_source=brochure');
})->with([
    'English' => ['/en/catalogues', '/en/catalogues/product-catalogue'],
    'Turkish' => ['/tr/kataloglar', '/tr/kataloglar/urun-katalogu'],
]);

test('the interactive catalogue uses the published product range and the selected language', function (string $language, string $title) {
    $this->withoutVite();

    $this->get(route("site.{$language}.catalogue-reader"))->assertInertia(fn ($page) => $page
        ->component('site/catalogue')
        ->where('lang', $language)
        ->where("catalogue.{$language}.title", $title)
        ->has('cmsPages.products.items', 4)
        ->where('cmsPages.products.items.0.id', 'liquid-caustic-soda'));
})->with([
    'English' => ['en', 'Duman Kimya Product Catalogue'],
    'Turkish' => ['tr', 'Duman Kimya Ürün Kataloğu'],
]);
