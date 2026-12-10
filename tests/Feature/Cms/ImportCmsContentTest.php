<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

uses(LazilyRefreshDatabase::class);

test('import populates the original site once and preserves existing staff revisions', function () {
    $this->withoutVite();
    Storage::fake('local');
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $this->actingAs($editor)->post(route('cms.pages.store', 'home'), [
        'content' => ['en' => ['heroTitle' => 'Staff draft']],
        'publish' => false,
    ])->assertRedirect();

    $this->artisan('cms:import')->expectsOutput('Skipped Home page')->assertSuccessful();
    $this->assertDatabaseCount('cms_page_revisions', 11);
    $this->get(route('site.tr.products'))->assertInertia(fn ($page) => $page
        ->where('cmsPages.products.tr.title', 'Ürünler')
        ->has('cmsPages.products.items', 4)
        ->where('cmsPages.products.items.0.id', 'liquid-caustic-soda')
        ->where('cmsPages.products.items.1.id', 'hydrogen-peroxide')
        ->where('cmsPages.products.items.2.id', 'citric-acid-monohydrate')
        ->where('cmsPages.products.items.3.id', 'calcium-chloride')
        ->has('cmsPages.industries.items', 10)
        ->where('cmsPages.facility.tr.title', 'Ergene tesisimiz')
        ->missing('cmsPages.home'));
    $about = json_decode(DB::table('cms_page_revisions')->where('page', 'about')->value('content'), true);
    $photo = $about['shared']['mainImage'];
    Storage::disk('local')->assertExists("cms/about/{$photo}");
    $this->get(route('site.media.show', ['about', $photo]))->assertOk();

    $this->artisan('cms:import')->expectsOutput('Skipped About page')->assertSuccessful();
    $this->assertDatabaseCount('cms_page_revisions', 11);
    expect(DB::table('cms_page_revisions')->where('page', 'home')->value('content'))
        ->toContain('Staff draft');
});
