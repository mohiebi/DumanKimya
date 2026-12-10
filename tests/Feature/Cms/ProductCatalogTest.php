<?php

use App\Actions\Cms\ProductCatalog;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
});

test('only published products change localized routes and quote options', function () {
    config(['cms.public_product_ids' => [...config()->array('cms.public_product_ids'), 'new-product']]);
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $content = [
        'en' => ['title' => 'Products', 'sub' => 'Our catalog'],
        'tr' => ['title' => 'Ürünler', 'sub' => 'Ürün kataloğu'],
        'items' => app(ProductCatalog::class)->defaults(),
    ];
    $content['items'][0]['tr']['slug'] = 'yeni-sivi-kostik';
    $content['items'][] = [
        'id' => 'new-product',
        'en' => ['name' => 'New product', 'slug' => 'new-product', 'summary' => 'English description', 'applications' => "Water treatment\nProcess cleaning", 'customers' => 'Water treatment operators'],
        'tr' => ['name' => 'Yeni ürün', 'slug' => 'yeni-urun', 'summary' => 'Türkçe açıklama'],
        'shared' => ['industries' => 'water', 'ec' => '231-765-0', 'molarMass' => '34.02 g/mol'],
    ];
    $store = route('cms.pages.store', 'products');
    $old = route('site.tr.product', 'sivi-kostik-soda');
    $changed = route('site.tr.product', 'yeni-sivi-kostik');
    $new = route('site.tr.product', 'yeni-urun');
    $preview = route('cms.pages.preview-product', ['new-product', 'tr']);
    $quote = [
        'company' => 'Example buyer',
        'contact' => 'Buyer',
        'email' => 'buyer@example.com',
        'unit' => 'kg',
        'consent' => true,
        'language' => 'tr',
        'products' => ['new-product'],
        'sourceProduct' => 'new-product',
    ];

    $this->get($preview)->assertRedirect(route('login'));
    $this->actingAs($editor)->post($store, ['content' => $content, 'publish' => false])->assertRedirect();
    $draft = DB::table('cms_page_revisions')->value('id');
    $this->get($old)->assertOk();
    $this->get($changed)->assertNotFound();
    $this->get($new)->assertNotFound();
    $this->get($preview)->assertOk()->assertHeader('X-Robots-Tag', 'noindex, nofollow')
        ->assertInertia(fn ($page) => $page->component('site/product')->where('productEntry.tr.name', 'Yeni ürün'));
    $this->postJson(route('quote-requests.store'), $quote)->assertUnprocessable();

    $this->post($store, ['content' => $content, 'publish' => true, 'base_revision' => $draft])->assertRedirect();
    $this->get($old)->assertRedirect($changed)->assertStatus(301);
    $this->get($changed)->assertInertia(fn ($page) => $page->where('lang', 'tr')->where('productEntry.id', 'liquid-caustic-soda'));
    $this->get(route('site.en.product', 'liquid-caustic-soda'))->assertOk();
    $this->get($new)->assertInertia(fn ($page) => $page
        ->where('productEntry.tr.name', 'Yeni ürün')
        ->where('productEntry.en.applications', "Water treatment\nProcess cleaning")
        ->where('productEntry.en.customers', 'Water treatment operators')
        ->where('productEntry.shared.ec', '231-765-0')
        ->where('productEntry.shared.molarMass', '34.02 g/mol'));
    $this->postJson(route('quote-requests.store'), $quote)->assertCreated();

    $live = DB::table('cms_page_revisions')->max('id');
    $removed = array_pop($content['items']);
    $content['items'][0]['tr']['slug'] = 'sivi-kostik-soda';
    $this->post($store, ['content' => $content, 'publish' => true, 'base_revision' => $live])->assertRedirect();
    $this->get($new)->assertNotFound();
    $this->get($changed)->assertRedirect($old)->assertStatus(301);
    $this->postJson(route('quote-requests.store'), $quote)->assertUnprocessable();
    expect(json_decode(DB::table('quote_requests')->value('product_snapshot'), true))
        ->toHaveKey('new-product.tr', 'Yeni ürün');

    $latest = DB::table('cms_page_revisions')->max('id');
    $content['items'][0]['tr']['slug'] = $removed['tr']['slug'];
    $this->post($store, ['content' => $content, 'publish' => true, 'base_revision' => $latest])
        ->assertSessionHasErrors('content.items.0.tr.slug');
});

test('catalog update publishes the supplied products and preserves CMS customisations and unpublished copy', function () {
    $caustic = [
        'id' => 'liquid-caustic-soda',
        'en' => ['slug' => 'custom-caustic', 'name' => 'Liquid caustic soda 48%', 'summary' => 'Old summary', 'packaging' => 'Bulk tanker'],
        'tr' => ['slug' => 'sivi-kostik-soda', 'name' => 'Sıvı kostik soda %48', 'summary' => 'Eski açıklama'],
    ];
    $other = [
        'id' => 'other-chemical',
        'en' => ['slug' => 'other-chemical', 'name' => 'Other chemical', 'summary' => 'Custom summary'],
        'tr' => ['slug' => 'diger-kimyasal', 'name' => 'Diğer kimyasal', 'summary' => 'Özel açıklama'],
    ];
    $published = ['en' => ['title' => 'Live products'], 'items' => [$caustic, $other]];
    $draft = array_replace($published, ['en' => ['title' => 'Draft products']]);
    $publishedId = DB::table('cms_page_revisions')->insertGetId([
        'page' => 'products', 'published' => true, 'content' => json_encode($published, JSON_THROW_ON_ERROR),
    ]);
    DB::table('cms_page_revisions')->insert([
        'page' => 'products', 'published' => false, 'content' => json_encode($draft, JSON_THROW_ON_ERROR),
    ]);

    $migration = require database_path('migrations/2026_12_09_074704_update_industrial_product_catalog.php');
    $migration->up();
    $migration->up();

    $this->assertDatabaseCount('cms_page_revisions', 4);
    $this->assertDatabaseHas('cms_page_revisions', ['id' => $publishedId, 'published' => false, 'content' => json_encode($published, JSON_THROW_ON_ERROR)]);
    expect(app(ProductCatalog::class)->content(true))->toHaveKey('items.1', $other);
    expect(app(ProductCatalog::class)->content(false))->toHaveKey('en.title', 'Draft products');
    $this->get(route('site.en.products'))->assertInertia(fn ($page) => $page
        ->where('cmsPages.products.en.title', 'Live products')
        ->has('cmsPages.products.items', 3));
    $this->get(route('site.en.product', 'custom-caustic'))->assertInertia(fn ($page) => $page
        ->where('productEntry.en.name', 'Liquid caustic soda 50%')
        ->where('productEntry.en.packaging', 'Bulk tanker'));
    $this->get(route('site.en.product', 'hydrogen-peroxide'))->assertInertia(fn ($page) => $page
        ->where('productEntry.shared.cas', '7722-84-1'));
    $this->get(route('site.tr.product', 'sitrik-asit-monohidrat'))->assertInertia(fn ($page) => $page
        ->where('productEntry.tr.name', 'Sitrik asit monohidrat')
        ->where('productEntry.shared.cas', '5949-29-1'));
});

test('four-product sync updates existing revisions without losing calcium chloride documents or a pending draft', function () {
    $calciumChloride = [
        'id' => 'calcium-chloride',
        'en' => ['slug' => 'custom-calcium-chloride', 'name' => 'Calcium chloride', 'summary' => 'Old summary', 'grade' => 'Industrial grade'],
        'tr' => ['slug' => 'kalsiyum-klorur', 'name' => 'Kalsiyum klorür', 'summary' => 'Eski açıklama'],
        'shared' => ['formula' => 'CaCl₂', 'sds' => 'e6d3cdc7-ddba-4ac7-a303-bd65592a8ae7.pdf'],
    ];
    $published = ['en' => ['title' => 'Published catalog'], 'items' => [$calciumChloride]];
    $draft = array_replace($published, ['en' => ['title' => 'Pending catalog copy']]);
    $oldRevision = DB::table('cms_page_revisions')->insertGetId([
        'page' => 'products', 'published' => true, 'content' => json_encode($published, JSON_THROW_ON_ERROR),
    ]);
    DB::table('cms_page_revisions')->insert([
        'page' => 'products', 'published' => false, 'content' => json_encode($draft, JSON_THROW_ON_ERROR),
    ]);

    $migration = require database_path('migrations/2026_12_10_101820_sync_four_product_catalog.php');
    $migration->up();
    $migration->up();

    $this->assertDatabaseCount('cms_page_revisions', 4);
    $this->assertDatabaseHas('cms_page_revisions', ['id' => $oldRevision, 'published' => false]);
    expect(app(ProductCatalog::class)->content(false))->toHaveKey('en.title', 'Pending catalog copy');
    $this->get(route('site.en.products'))->assertInertia(fn ($page) => $page
        ->where('cmsPages.products.en.title', 'Published catalog')
        ->has('cmsPages.products.items', 4)
        ->where('cmsPages.products.items.3.id', 'calcium-chloride'));
    $this->get(route('site.en.product', 'custom-calcium-chloride'))->assertInertia(fn ($page) => $page
        ->where('productEntry.en.applications', fn (string $applications): bool => str_contains($applications, 'Refrigeration brines'))
        ->where('productEntry.en.grade', 'Industrial grade')
        ->where('productEntry.shared.sds', 'e6d3cdc7-ddba-4ac7-a303-bd65592a8ae7.pdf'));
    $this->get(route('site.tr.product', 'sitrik-asit-monohidrat'))->assertInertia(fn ($page) => $page
        ->where('productEntry.tr.grade', 'Miktar tayini %99,5–100,5 · E330 / BP / USP / FCC'));
});
