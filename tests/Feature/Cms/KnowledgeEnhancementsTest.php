<?php

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

beforeEach(function () {
    config(['services.assistant.key' => 'fake']);
    Http::preventStrayRequests();
    $this->withoutVite();
});

test('semantic matches supplement keywords and an outage preserves lexical search', function () {
    $this->actingAs(User::factory()->create(['cms_role' => 'admin']));
    $vector = array_fill(0, 256, 0);
    $vector[0] = 1;
    $rows = [];
    for ($i = 0; $i < 5; $i++) {
        $rows[] = ['index' => $i, 'embedding' => $i === 4 ? $vector : array_reverse($vector)];
    }
    Http::fake(['api.openai.com/v1/embeddings' => Http::sequence()->push(['data' => $rows])->push(['data' => [['index' => 0, 'embedding' => $vector]]])->push([], 503)]);
    $this->post(route('cms.knowledge.embed'))->assertRedirect();
    $this->get(route('cms.knowledge.index', ['q' => 'Unrelatedword']))->assertInertia(fn ($page) => $page->where('indexed', 5)->has('matches', 1)->where('matches.0.title', 'Can I request a meeting?'));
    $this->get(route('cms.knowledge.index', ['q' => 'Toplantı']))->assertInertia(fn ($page) => $page->where('matches.0.title', 'Can I request a meeting?'));
});

test('explicit OCR creates a private draft and incomplete transcription is rejected', function () {
    $this->actingAs(User::factory()->create(['cms_role' => 'admin']));
    $payload = ['kind' => 'catalogue', 'catalogue' => 'duman-product-catalogue-en.pdf', 'ocr' => true, 'title' => 'Scanned'];
    Http::fake(['api.openai.com/v1/responses' => Http::sequence()->push(['status' => 'completed', 'output' => [['type' => 'message', 'content' => [['text' => 'First page'], ['text' => 'Second page']]]]])->push(['status' => 'incomplete'])]);
    $this->post(route('cms.knowledge.store'), $payload)->assertSessionHasNoErrors();
    $this->assertDatabaseHas('assistant_sources', ['body' => "First page\nSecond page", 'published' => false]);
    $this->post(route('cms.knowledge.store'), $payload)->assertSessionHasErrors('pdf');
    expect(DB::table('assistant_sources')->where('title', 'Scanned')->count())->toBe(1);
});

test('only unanswered summaries are grouped and admins can resolve them', function () {
    $sequence = Http::sequence();
    foreach (['Can you export?', 'Can you export?', 'buyer@example.com', ''] as $question) {
        $answer = ['unanswered' => $question, 'reply' => 'Please contact sales.', 'review' => false, 'citations' => [],
            'draft' => ['company' => '', 'contact' => '', 'phone' => '', 'email' => '', 'country' => '', 'quantity' => '', 'unit' => 'kg', 'products' => [], 'delivery' => '', 'message' => '']];
        $sequence->push(['choices' => [['message' => ['content' => json_encode($answer)]]]]);
    }
    Http::fake(['api.openai.com/*' => $sequence]);
    for ($i = 0; $i < 4; $i++) {
        $this->postJson(route('sales-assistant.chat'), ['language' => 'en', 'conversation' => (string) Str::uuid(), 'message' => 'Private raw request'])->assertOk();
    }
    $id = DB::table('assistant_questions')->value('id');
    $this->actingAs(User::factory()->create(['cms_role' => 'editor']))->delete(route('cms.knowledge.resolve', $id))->assertForbidden();
    $this->post(route('cms.knowledge.embed'))->assertForbidden();
    $this->actingAs(User::factory()->create(['cms_role' => 'admin']))->get(route('cms.knowledge.index'))->assertInertia(fn ($page) => $page->where('questions.total', 1)->where('questions.data.0.question', 'Can you export?')->where('questions.data.0.occurrences', 2));
    $this->delete(route('cms.knowledge.resolve', $id))->assertRedirect();
    $this->assertDatabaseCount('assistant_questions', 0);
});
