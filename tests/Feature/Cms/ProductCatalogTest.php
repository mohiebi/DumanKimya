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
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $content = [
        'en' => ['title' => 'Products', 'sub' => 'Our catalog'],
        'tr' => ['title' => 'Ürünler', 'sub' => 'Ürün kataloğu'],
        'items' => app(ProductCatalog::class)->defaults(),
    ];
    $content['items'][0]['tr']['slug'] = 'yeni-sivi-kostik';
    $content['items'][] = [
        'id' => 'new-product',
        'en' => ['name' => 'New product', 'slug' => 'new-product', 'summary' => 'English description'],
        'tr' => ['name' => 'Yeni ürün', 'slug' => 'yeni-urun', 'summary' => 'Türkçe açıklama'],
        'shared' => ['industries' => 'water'],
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
    $this->get($new)->assertInertia(fn ($page) => $page->where('productEntry.tr.name', 'Yeni ürün'));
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
