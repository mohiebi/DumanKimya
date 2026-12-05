<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(LazilyRefreshDatabase::class);

test('only staff can access the home page editor', function () {
    $this->get(route('cms.home.edit'))->assertRedirect(route('login'));
    $user = User::factory()->create();
    $this->actingAs($user)->get(route('cms.home.edit'))->assertForbidden();
});

test('drafts stay private and publishing changes the public home text', function () {
    $editor = User::factory()->create();
    $editor->forceFill(['cms_role' => 'editor'])->save();
    $content = [
        'en' => ['heroTitle' => 'English title', 'heroAccent' => 'English accent', 'heroSub' => 'English introduction'],
        'tr' => ['heroTitle' => 'Türkçe başlık', 'heroAccent' => 'Türkçe vurgu', 'heroSub' => 'Türkçe açıklama'],
    ];

    $this->actingAs($editor)->post(route('cms.home.store'), ['base_revision' => null, 'content' => $content, 'publish' => false])->assertRedirect();
    $draft = DB::table('cms_page_revisions')->first();
    $this->get('/en')->assertInertia(fn ($page) => $page->where('cmsHome', null));
    $this->actingAs($editor)->post(route('cms.home.store'), ['base_revision' => $draft->id, 'content' => $content, 'publish' => true])->assertRedirect();
    $this->get('/tr')->assertInertia(fn ($page) => $page->where('cmsHome.tr.heroTitle', 'Türkçe başlık'));
    $this->actingAs($editor)->post(route('cms.home.store'), ['base_revision' => $draft->id, 'content' => $content, 'publish' => true])->assertSessionHasErrors('base_revision');
    $this->assertDatabaseCount('cms_page_revisions', 2);
});
