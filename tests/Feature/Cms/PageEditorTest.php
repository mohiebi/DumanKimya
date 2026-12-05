<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(LazilyRefreshDatabase::class);

test('only staff can access the home page editor', function () {
    $this->get(route('cms.pages.edit', 'home'))->assertRedirect(route('login'));
    $this->get(route('cms.pages.preview', ['home', 'en']))->assertRedirect(route('login'));
    $user = User::factory()->create();
    $this->actingAs($user)->get(route('cms.pages.edit', 'home'))->assertForbidden();
    $this->get(route('cms.pages.preview', ['home', 'tr']))->assertForbidden();
    $this->post(route('cms.pages.restore', ['home', 1]))->assertForbidden();
});

test('drafts stay private and publishing changes the public home text', function () {
    $editor = User::factory()->create();
    $editor->forceFill(['cms_role' => 'editor'])->save();
    $content = [
        'en' => ['heroTitle' => 'English title', 'heroAccent' => 'English accent', 'heroSub' => 'English introduction'],
        'tr' => ['heroTitle' => 'Türkçe başlık', 'heroAccent' => 'Türkçe vurgu', 'heroSub' => 'Türkçe açıklama'],
    ];

    $this->actingAs($editor)->post(route('cms.pages.store', 'home'), ['base_revision' => null, 'content' => $content, 'publish' => false])->assertRedirect();
    $draft = DB::table('cms_page_revisions')->first();
    $this->get('/en')->assertInertia(fn ($page) => $page->missing('cmsPages.home'));
    $this->get(route('cms.pages.preview', ['home', 'tr']))->assertOk()
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow')
        ->assertInertia(fn ($page) => $page->component('site/index')
            ->where('lang', 'tr')->where('cmsPreview.content.tr.heroTitle', 'Türkçe başlık'));
    $this->actingAs($editor)->post(route('cms.pages.store', 'home'), ['base_revision' => $draft->id, 'content' => $content, 'publish' => true])->assertRedirect();
    $this->get('/tr')->assertInertia(fn ($page) => $page->where('cmsPages.home.tr.heroTitle', 'Türkçe başlık'));
    $this->actingAs($editor)->post(route('cms.pages.store', 'home'), ['base_revision' => $draft->id, 'content' => $content, 'publish' => true])->assertSessionHasErrors('base_revision');
    $this->assertDatabaseCount('cms_page_revisions', 2);
});

test('one language can be saved but both are required to publish', function () {
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $content = ['en' => ['heroTitle' => 'Draft']];

    $this->actingAs($editor)->post(route('cms.pages.store', 'home'), ['content' => $content, 'publish' => false])->assertRedirect();
    $id = DB::table('cms_page_revisions')->value('id');
    $this->post(route('cms.pages.store', 'home'), ['base_revision' => $id, 'content' => $content, 'publish' => true])
        ->assertSessionHasErrors(['content.en.heroSub', 'content.tr.heroTitle']);
    $this->assertDatabaseCount('cms_page_revisions', 1);
});

test('restoring an older revision creates a draft and leaves the published copy live', function () {
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $content = [
        'en' => ['heroTitle' => 'Original', 'heroAccent' => 'Accent', 'heroSub' => 'Introduction'],
        'tr' => ['heroTitle' => 'İlk başlık', 'heroAccent' => 'Vurgu', 'heroSub' => 'Açıklama'],
    ];

    $this->actingAs($editor)->post(route('cms.pages.store', 'home'), ['content' => $content, 'publish' => true])->assertRedirect();
    $original = DB::table('cms_page_revisions')->value('id');
    $this->post(route('cms.pages.store', 'home'), [
        'base_revision' => $original,
        'content' => ['en' => ['heroTitle' => 'Updated']],
        'publish' => true,
    ])->assertRedirect();
    $latest = DB::table('cms_page_revisions')->max('id');
    $this->post(route('cms.pages.restore', ['home', $original]), ['base_revision' => $latest])->assertRedirect();
    $this->get('/en')->assertInertia(fn ($page) => $page->where('cmsPages.home.en.heroTitle', 'Updated'));
    $this->get(route('cms.pages.preview', ['home', 'en']))
        ->assertInertia(fn ($page) => $page->where('cmsPreview.content.en.heroTitle', 'Original'));
});
