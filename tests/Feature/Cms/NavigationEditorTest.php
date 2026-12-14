<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;

beforeEach(function () {
    $this->withoutVite();
});

test('only CMS staff can edit or publish the main menu', function () {
    $edit = route('cms.pages.edit', 'navigation');
    $save = route('cms.pages.store', 'navigation');

    $this->get($edit)->assertRedirect(route('login'));
    $this->actingAs(User::factory()->create())->get($edit)->assertForbidden();
    $this->post($save, ['content' => ['items' => []], 'publish' => true])->assertForbidden();
});

test('menu drafts preview privately and publishing applies the new order and destinations in both languages', function () {
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $edit = route('cms.pages.edit', 'navigation');
    $save = route('cms.pages.store', 'navigation');
    $items = [
        ['id' => 'contact', 'en' => ['label' => 'Sales'], 'tr' => ['label' => 'Satış'], 'shared' => ['destination' => 'contact']],
        ['id' => 'company-materials', 'en' => ['label' => 'Materials', 'url' => '/en/catalogues/product-catalogue'], 'tr' => ['label' => 'Malzemeler', 'url' => 'https://example.com/tr/materials'], 'shared' => ['destination' => 'custom']],
        ['id' => 'products', 'en' => [], 'tr' => [], 'shared' => ['destination' => 'products']],
    ];

    $this->actingAs($editor)->get($edit)->assertInertia(fn ($page) => $page
        ->where('definition.title', 'Main menu')
        ->has('definition.defaultItems', 9)
        ->where('definition.defaultItems.0.shared.destination', 'home'));
    $this->post($save, ['content' => ['items' => $items], 'publish' => false])->assertRedirect($edit);
    $draft = DB::table('cms_page_revisions')->where('page', 'navigation')->value('id');

    $this->get(route('site.en.home'))->assertInertia(fn ($page) => $page
        ->has('cmsPages.navigation.items', 9)
        ->where('cmsPages.navigation.items.0.shared.destination', 'home')
        ->where('cmsPages.navigation.items.1.shared.destination', 'about'));
    $this->get(route('cms.pages.preview', ['navigation', 'tr']))
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow')
        ->assertInertia(fn ($page) => $page
            ->where('page', 'home')
            ->where('lang', 'tr')
            ->where('cmsPreview.page', 'navigation')
            ->where('cmsPreview.content.items.0.tr.label', 'Satış'));

    $this->post($save, ['base_revision' => $draft, 'content' => ['items' => $items], 'publish' => true])->assertRedirect($edit);
    $this->get(route('site.en.home'))->assertInertia(fn ($page) => $page
        ->has('cmsPages.navigation.items', 3)
        ->where('cmsPages.navigation.items.0.shared.destination', 'contact')
        ->where('cmsPages.navigation.items.0.en.label', 'Sales')
        ->where('cmsPages.navigation.items.1.en.url', '/en/catalogues/product-catalogue')
        ->where('cmsPages.navigation.items.2.shared.destination', 'products'));
    $this->get(route('site.tr.industries'))->assertInertia(fn ($page) => $page
        ->where('cmsPages.navigation.items.0.tr.label', 'Satış')
        ->where('cmsPages.navigation.items.1.tr.url', 'https://example.com/tr/materials'));
});

test('publishing an empty menu removes all public header links', function () {
    $editor = User::factory()->create(['cms_role' => 'editor']);

    $this->actingAs($editor)->post(route('cms.pages.store', 'navigation'), [
        'content' => ['items' => []],
        'publish' => true,
    ])->assertRedirect();

    $this->get(route('site.en.home'))->assertInertia(fn ($page) => $page->has('cmsPages.navigation.items', 0));
});

test('published custom links require a label and URL in each language', function () {
    $editor = User::factory()->create(['cms_role' => 'editor']);

    $this->actingAs($editor)->post(route('cms.pages.store', 'navigation'), [
        'content' => ['items' => [[
            'id' => 'materials',
            'shared' => ['destination' => 'custom'],
            'en' => ['label' => 'Materials', 'url' => 'https://example.com/materials'],
        ]]],
        'publish' => true,
    ])->assertSessionHasErrors(['content.items.0.tr.label', 'content.items.0.tr.url']);
});

test('menu drafts reject unsafe or ambiguous URLs', function (string $url) {
    $editor = User::factory()->create(['cms_role' => 'editor']);

    $this->actingAs($editor)->post(route('cms.pages.store', 'navigation'), [
        'content' => ['items' => [[
            'id' => 'materials',
            'shared' => ['destination' => 'custom'],
            'en' => ['label' => 'Materials', 'url' => $url],
        ]]],
        'publish' => false,
    ])->assertSessionHasErrors(['content.items.0.en.url' => 'Enter a site path beginning with / or an https:// URL.']);
})->with(['javascript:alert(1)', '//example.com', '/\\example.com']);

test('menu drafts reject unknown site destinations', function () {
    $editor = User::factory()->create(['cms_role' => 'editor']);

    $this->actingAs($editor)->post(route('cms.pages.store', 'navigation'), [
        'content' => ['items' => [['id' => 'unknown', 'shared' => ['destination' => 'unknown']]]],
        'publish' => false,
    ])->assertSessionHasErrors('content.items.0.shared.destination');
});
