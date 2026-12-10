<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

uses(LazilyRefreshDatabase::class);

test('bilingual editorial drafts stay private until both versions are published', function (string $section) {
    $this->withoutVite();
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
        ->assertInertia(fn ($page) => $page->has('resourcePage.content.items', 1)
            ->where('resourcePage.content.items.0.id', fn (string $id) => $id !== 'spring-update'));
    $this->get(route("site.en.{$section}-entry", 'spring-update'))->assertNotFound();

    $this->post(route('cms.pages.store', $section), [
        'content' => $content, 'publish' => true, 'base_revision' => DB::table('cms_page_revisions')->where('page', $section)->max('id'),
    ])->assertRedirect(route('cms.pages.edit', $section));

    $this->get(route("site.en.{$section}"))
        ->assertInertia(fn ($page) => $page->where('resourcePage.content.items.0.en.title', 'Spring update'));
    $this->get(route("site.en.{$section}-entry", 'spring-update'))
        ->assertInertia(fn ($page) => $page->component('site/resource')->where('entry.en.body', 'English body.'));
    $this->get(route("site.tr.{$section}-entry", 'bahar-guncellemesi'))
        ->assertInertia(fn ($page) => $page->component('site/resource')->where('entry.tr.body', 'Türkçe içerik.'));
    $this->get(route('site.en.home'))->assertInertia(fn ($page) => $page->missing("cmsPages.{$section}"));
})->with(['news', 'articles']);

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

    $this->actingAs($editor)->post(route('cms.pages.store', 'news'), [
        'content' => $content, 'publish' => true,
    ])->assertSessionHasErrors(['content.items.0.tr.body', 'content.items.1.en.slug']);

    $this->assertDatabaseCount('cms_page_revisions', 0);
});

test('catalogue uploads are downloaded in the selected language only after publication', function () {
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

    $this->actingAs($editor)->post(route('cms.pages.store', 'catalogues'), [
        'content' => [...$content, 'items' => []],
        'publish' => true,
        'base_revision' => DB::table('cms_page_revisions')->where('page', 'catalogues')->max('id'),
    ])->assertRedirect();
    $this->get(route('site.tr.catalogue-download', 'industrial-range'))->assertNotFound();
    $this->get(route('site.en.catalogue-download', 'product-catalogue'))->assertNotFound();
});

test('the starter brochure is visible to visitors and editable by staff before any revisions exist', function () {
    $this->withoutVite();
    $editor = User::factory()->create(['cms_role' => 'editor']);

    $this->get(route('site.tr.catalogues'))->assertInertia(fn ($page) => $page
        ->where('resourcePage.content.items.0.tr.title', 'Duman Kimya Ürün Kataloğu'));
    $this->get(route('site.en.catalogue-download', 'product-catalogue'))
        ->assertDownload('duman-kimya-product-catalogue-en.pdf')
        ->assertHeader('Cache-Control', 'no-store, private');
    $this->get(route('site.tr.catalogue-download', 'product-catalogue'))
        ->assertDownload('duman-kimya-urun-katalogu-tr.pdf');
    $this->get(route('cms.pages.edit', 'catalogues'))->assertRedirect(route('login'));
    $this->actingAs($editor)->get(route('cms.pages.edit', 'catalogues'))
        ->assertInertia(fn ($page) => $page->where('definition.defaultItems.0.id', 'product-catalogue'));
});
