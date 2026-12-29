<?php

use App\Models\User;
use Illuminate\Http\Client\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Str;
use Symfony\Component\Process\ExecutableFinder;

test('only administrators can read, import or change assistant knowledge', function () {
    $this->get(route('cms.knowledge.index'))->assertRedirect(route('login'));
    $editor = User::factory()->create(['cms_role' => 'editor']);
    $this->actingAs($editor)->get(route('cms.knowledge.index'))->assertForbidden();
    $this->post(route('cms.knowledge.store'))->assertForbidden();
    $this->patch(route('cms.knowledge.update', 1))->assertForbidden();
    $this->delete(route('cms.knowledge.destroy', 1))->assertForbidden();
});

test('admins review drafts, publish, replace, withdraw and delete indexed FAQ answers', function () {
    $this->withoutVite();
    $this->actingAs(User::factory()->create(['cms_role' => 'admin']));
    $entry = ['title' => 'Is pickup possible?', 'kind' => 'faq', 'keywords' => 'depo', 'body' => 'Collect from the warehouse.'];
    $this->post(route('cms.knowledge.store'), [...$entry, 'published' => true])->assertRedirect();
    $id = DB::table('assistant_sources')->where('title', $entry['title'])->value('id');
    $url = route('cms.knowledge.index', ['source' => $id, 'q' => 'pickup']);
    $this->get($url)->assertInertia(fn ($page) => $page->component('cms/knowledge/index')
        ->where('selected.published', false)->where('selected.body', $entry['body'])->has('matches', 0));

    $update = route('cms.knowledge.update', $id);
    $this->patch($update, [...$entry, 'published' => true, 'version' => 1])->assertRedirect();
    $this->get($url)->assertInertia(fn ($page) => $page->where('matches.0.excerpt', $entry['body']));
    $this->patch($update, [...$entry, 'published' => false, 'version' => 1])->assertSessionHasErrors('version');
    $this->patch($update, [...$entry, 'body' => 'Arrange pickup first.', 'published' => true, 'version' => 2])->assertRedirect();
    $this->get($url)->assertInertia(fn ($page) => $page->has('matches', 1)->where('matches.0.excerpt', 'Arrange pickup first.'));
    $this->patch($update, [...$entry, 'published' => false, 'version' => 3])->assertRedirect();
    $this->get($url)->assertInertia(fn ($page) => $page->has('matches', 0));
    $this->patch($update, [...$entry, 'published' => true, 'version' => 4])->assertRedirect();
    $this->delete(route('cms.knowledge.destroy', $id), ['version' => 5])->assertRedirect(route('cms.knowledge.index'));
    $this->assertDatabaseMissing('assistant_sources', ['id' => $id]);
    $this->assertDatabaseMissing('assistant_passages', ['source_id' => $id]);
});

test('the chat uses only relevant published passages and shows only verified source titles', function () {
    config(['services.assistant.key' => 'fake']);
    $admin = User::factory()->create(['cms_role' => 'admin']);
    $this->actingAs($admin);
    $entry = ['kind' => 'note', 'title' => 'Warehouse guide', 'body' => "Unrelated page\n\n---\n\n".str_repeat('Background ', 150).'Paletler için depolama notları.'];
    $this->post(route('cms.knowledge.store'), $entry)->assertRedirect();
    $id = DB::table('assistant_sources')->where('title', $entry['title'])->value('id');
    $this->patch(route('cms.knowledge.update', $id), [...$entry, 'published' => true, 'version' => 1])->assertRedirect();
    $this->post(route('cms.knowledge.store'), [...$entry, 'title' => 'Private paletler'])->assertRedirect();
    auth()->logout();
    $reply = [
        'reply' => 'Paletler', 'review' => false, 'citations' => [1, 999],
        'draft' => ['company' => '', 'contact' => '', 'email' => '', 'phone' => '', 'country' => '', 'quantity' => '',
            'unit' => 'tonne', 'products' => [], 'delivery' => '', 'message' => ''],
    ];
    Http::fake(['api.openai.com/*' => Http::response(['choices' => [['message' => ['content' => json_encode($reply)]]]])]);
    $this->postJson(route('sales-assistant.chat'), [
        'language' => 'tr', 'conversation' => (string) Str::uuid(), 'message' => 'Paletler için bilgi verir misiniz?',
    ])->assertOk()->assertJsonPath('sources', ['Warehouse guide'])->assertJsonPath('draft', null);
    Http::assertSent(function (Request $request): bool {
        $knowledge = json_decode($request['messages'][1]['content'], true)['knowledge'];

        return count($knowledge) === 1 && $knowledge[0]['title'] === 'Warehouse guide'
            && str_contains($knowledge[0]['excerpt'], 'depolama notları') && ! str_contains($knowledge[0]['excerpt'], 'Unrelated page');
    });
});

test('exact product words outrank shared prefixes and Turkish keywords find the editable starter FAQs', function () {
    $this->withoutVite();
    $this->actingAs(User::factory()->create(['cms_role' => 'admin']));
    foreach (['Chlorine', 'Chloride'] as $title) {
        $entry = ['title' => $title, 'kind' => 'note', 'body' => 'Ask sales for details.'];
        $this->post(route('cms.knowledge.store'), $entry)->assertRedirect();
        $id = DB::table('assistant_sources')->where('title', $title)->value('id');
        $this->patch(route('cms.knowledge.update', $id), [...$entry, 'published' => true, 'version' => 1])->assertRedirect();
    }
    $this->get(route('cms.knowledge.index', ['q' => 'Chloride']))->assertInertia(fn ($page) => $page->where('matches.0.title', 'Chloride'));
    $this->get(route('cms.knowledge.index', ['q' => 'Toplantı']))->assertInertia(fn ($page) => $page->where('matches.0.title', 'Can I request a meeting?'));
});

test('a PDF upload creates only a reviewable text draft', function () {
    Process::fake(['*' => Process::result(output: "Shipment details\fDelivery terms\f")]);
    $this->actingAs(User::factory()->create(['cms_role' => 'admin']))
        ->post(route('cms.knowledge.store'), [
            'kind' => 'pdf', 'title' => 'Terms', 'pdf' => UploadedFile::fake()->create('terms.pdf', 200, 'application/pdf'),
        ])->assertRedirect();
    $this->assertDatabaseHas('assistant_sources', ['title' => 'Terms', 'body' => "Shipment details\n\n---\n\nDelivery terms", 'published' => false]);
    Process::assertRan(fn ($process) => in_array('-enc', $process->command, true));
});

test('invalid uploads, inaccessible catalogues and scans cannot create an empty source', function () {
    Process::fake(['*' => Process::result(output: "\f\n")]);
    $this->actingAs(User::factory()->create(['cms_role' => 'admin']));
    $url = route('cms.knowledge.store');
    $this->post($url, ['title' => 'Invalid', 'kind' => 'catalogue', 'catalogue' => '../private.pdf'])->assertSessionHasErrors('catalogue');
    $this->post($url, ['title' => 'Invalid', 'kind' => 'pdf', 'pdf' => UploadedFile::fake()->create('note.txt', 10, 'text/plain')])->assertSessionHasErrors('pdf');
    Process::assertNothingRan();
    $this->post($url, ['title' => 'Invalid', 'kind' => 'pdf', 'pdf' => UploadedFile::fake()->create('scan.pdf', 10, 'application/pdf')])->assertSessionHasErrors('pdf');
    $this->assertDatabaseMissing('assistant_sources', ['title' => 'Invalid']);
});

test('bundled catalogues yield readable text before review', function (string $file, string $phrase) {
    $this->actingAs(User::factory()->create(['cms_role' => 'admin']))
        ->post(route('cms.knowledge.store'), ['kind' => 'catalogue', 'title' => 'Imported', 'catalogue' => $file])
        ->assertSessionHasNoErrors()->assertRedirect();
    $source = DB::table('assistant_sources')->where('title', 'Imported')->first();
    expect($source->body)->toContain($phrase);
    expect((bool) $source->published)->toBeFalse();
})->with([
    ['duman-product-catalogue-en.pdf', 'Liquid caustic soda'],
    ['duman-urun-katalogu-tr.pdf', 'Sıvı kostik soda'],
])->skip(fn () => ! is_file(config('services.assistant.pdftotext')) && ! (new ExecutableFinder)->find('pdftotext'), 'Poppler is unavailable.');
