<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

uses(LazilyRefreshDatabase::class);

beforeEach(function () {
    $this->withoutVite();
});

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

test('contact details and localized copy are shared with the public site only after publishing', function () {
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $content = [
        'en' => ['title' => 'Contact sales', 'sub' => 'Get in touch', 'companyAddress' => 'English address'],
        'tr' => ['title' => 'Satış ekibi', 'sub' => 'Bize ulaşın', 'companyAddress' => 'Türkçe adres'],
        'shared' => ['phone' => '+90 212 555 1234', 'email' => 'sales@example.com', 'mapUrl' => 'https://example.com/map'],
    ];

    $this->actingAs($editor)->post(route('cms.pages.store', 'contact'), [
        'content' => array_replace($content, ['shared' => ['mapUrl' => 'http://example.com/map']]),
        'publish' => false,
    ])->assertSessionHasErrors('content.shared.mapUrl');
    $this->post(route('cms.pages.store', 'contact'), ['content' => $content, 'publish' => false])->assertRedirect();
    $this->get(route('site.en.about'))->assertInertia(fn ($page) => $page->missing('cmsPages.contact'));

    $this->post(route('cms.pages.store', 'contact'), [
        'base_revision' => DB::table('cms_page_revisions')->value('id'),
        'content' => $content,
        'publish' => true,
    ])->assertRedirect();
    $this->get(route('site.tr.contact'))->assertInertia(fn ($page) => $page
        ->where('cmsPages.contact.tr.companyAddress', 'Türkçe adres'));
    $this->get(route('site.en.home'))->assertInertia(fn ($page) => $page
        ->where('cmsPages.contact.shared.email', 'sales@example.com'));
});

test('a localized page can be edited and published while other pages keep their revisions', function (string $key, array $fields) {
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $content = [
        'en' => ['title' => 'English heading', 'seoTitle' => 'English SEO'] + $fields,
        'tr' => ['title' => 'Türkçe başlık', 'seoTitle' => 'Türkçe SEO'] + $fields,
    ];

    $this->actingAs($editor)->get(route('cms.pages.edit', $key))->assertOk()
        ->assertInertia(fn ($page) => $page->component('cms/pages/edit')->where('pageKey', $key));
    $this->post(route('cms.pages.store', $key), ['content' => $content, 'publish' => true])->assertRedirect();
    $this->get(route("site.tr.{$key}"))->assertInertia(fn ($page) => $page
        ->where("cmsPages.{$key}.tr.title", 'Türkçe başlık')
        ->where("cmsPages.{$key}.tr.seoTitle", 'Türkçe SEO')
        ->missing('cmsPages.home'));
})->with([
    'privacy policy' => ['privacy', ['body' => "First paragraph.\n\nSecond paragraph."]],
    'certificates' => ['certificates', ['sub' => 'Certificates introduction']],
    'about' => ['about', ['sub' => 'About introduction', 'body' => 'Company history']],
    'facility' => ['facility', ['sub' => 'Facility introduction', 'tourTitle' => 'Photo tour']],
    'industries' => ['industries', ['sub' => 'Industry introduction']],
    'products' => ['products', ['sub' => 'Products introduction']],
]);

test('certificate files stay private until a live entry references them', function () {
    Storage::fake('local');
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $upload = route('cms.pages.media.upload', ['certificates', 'pdf']);
    $file = UploadedFile::fake()->createWithContent('certificate.pdf', "%PDF-1.4\n%%EOF");

    $this->postJson($upload, ['file' => $file])->assertUnauthorized();
    $this->actingAs($editor)->postJson($upload, ['file' => UploadedFile::fake()->create('wrong.txt', 1)])
        ->assertUnprocessable();
    $asset = $this->postJson($upload, ['file' => $file])->assertCreated()->json('asset');
    $public = route('site.media.show', ['certificates', $asset]);
    $private = route('cms.pages.media.preview', ['certificates', $asset]);
    $this->get($public)->assertNotFound();
    $this->get($private)->assertOk();
    $this->actingAs(User::factory()->create())->get($private)->assertForbidden();

    $content = [
        'en' => ['title' => 'Certificates', 'sub' => 'Quality documents'],
        'tr' => ['title' => 'Sertifikalar', 'sub' => 'Kalite belgeleri'],
        'items' => [[
            'id' => 'quality',
            'en' => ['title' => 'Quality certificate'],
            'tr' => [],
            'shared' => ['pdf' => $asset],
        ]],
    ];
    $store = route('cms.pages.store', 'certificates');
    $this->actingAs($editor)->post($store, ['content' => $content, 'publish' => true])
        ->assertSessionHasErrors('content.items.0.tr.title');
    $this->post($store, ['content' => $content, 'publish' => false])->assertRedirect();
    $draft = DB::table('cms_page_revisions')->value('id');
    $this->get($public)->assertNotFound();

    $content['items'][0]['tr']['title'] = 'Kalite belgesi';
    $this->post($store, ['content' => $content, 'publish' => true, 'base_revision' => $draft])->assertRedirect();
    $this->get($public)->assertOk()->assertHeader('X-Content-Type-Options', 'nosniff');
    $this->get(route('site.tr.certificates'))->assertInertia(fn ($page) => $page
        ->where('cmsPages.certificates.items.0.tr.title', 'Kalite belgesi'));

    $live = DB::table('cms_page_revisions')->max('id');
    $this->post($store, ['content' => ['items' => []], 'publish' => true, 'base_revision' => $live])->assertRedirect();
    $this->get($public)->assertNotFound();
    $this->get($private)->assertOk();
    Storage::disk('local')->assertExists("cms/certificates/{$asset}");
});
