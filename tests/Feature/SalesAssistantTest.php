<?php

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

beforeEach(function () {
    config(['services.assistant.key' => 'fake']);
    Http::preventStrayRequests();
    $this->chat = ['language' => 'en', 'conversation' => (string) Str::uuid(), 'message' => 'Can I request a meeting?'];
    $this->draft = [
        'company' => 'Example', 'contact' => 'Sam', 'email' => 'sam@example.com', 'phone' => '',
        'country' => '', 'products' => ['other'], 'quantity' => '', 'unit' => 'tonne',
        'delivery' => '', 'message' => 'Meeting requested for Tuesday at 10:00 Istanbul time.',
    ];
});

it('stays disabled without a key', function () {
    config(['services.assistant.key' => null]);
    $this->postJson(route('sales-assistant.chat'), $this->chat)->assertNotFound();
    Http::assertNothingSent();
});

it('rejects invalid client input before contacting the provider', function () {
    $this->postJson(route('sales-assistant.chat'), [...$this->chat, 'message' => str_repeat('a', 1201)])
        ->assertUnprocessable()->assertJsonValidationErrors('message');
    Http::assertNothingSent();
});

it('requires explicit consent through the existing quote endpoint', function () {
    $answer = ['reply' => 'Please review your request.', 'review' => true, 'draft' => $this->draft];
    Http::fake(['api.openai.com/*' => Http::response(['choices' => [['message' => ['content' => json_encode($answer)]]]])]);
    $this->postJson(route('sales-assistant.chat'), $this->chat)->assertOk()->assertJsonPath('draft', $this->draft);
    $this->assertDatabaseCount('quote_requests', 0);

    $form = [...$this->draft, 'language' => 'en'];
    $this->postJson(route('quote-requests.store'), $form)->assertJsonValidationErrors('consent');
    $this->assertDatabaseCount('quote_requests', 0);
    $this->postJson(route('quote-requests.store'), [...$form, 'consent' => true])->assertCreated();
    $this->assertDatabaseHas('quote_requests', ['message' => $form['message'], 'email' => $form['email']]);
});

it('blocks unknown product IDs and attempts to set consent', function () {
    $responses = Http::sequence();
    foreach ([['products' => ['unknown-id']], ['consent' => true]] as $change) {
        $answer = ['reply' => 'Review', 'review' => true, 'draft' => [...$this->draft, ...$change]];
        $responses->push(['choices' => [['message' => ['content' => json_encode($answer)]]]]);
    }
    Http::fake(['api.openai.com/*' => $responses]);
    $this->postJson(route('sales-assistant.chat'), $this->chat)->assertStatus(502);
    $this->postJson(route('sales-assistant.chat'), $this->chat)->assertStatus(502);
    $this->assertDatabaseCount('quote_requests', 0);
});

it('withholds an incomplete draft even if the assistant asks for review', function () {
    $answer = ['reply' => 'Your email?', 'review' => true, 'draft' => [...$this->draft, 'email' => '']];
    Http::fake(['api.openai.com/*' => Http::response(['choices' => [['message' => ['content' => json_encode($answer)]]]])]);

    $this->postJson(route('sales-assistant.chat'), $this->chat)
        ->assertOk()->assertExactJson(['reply' => 'Your email?', 'draft' => null, 'sources' => []]);
    $this->assertDatabaseCount('quote_requests', 0);
});

it('keeps provider errors private', function () {
    Http::fake(['api.openai.com/*' => Http::response(['error' => 'provider secret'], 429)]);
    $this->postJson(route('sales-assistant.chat'), $this->chat)
        ->assertStatus(503)->assertExactJson(['error' => 'unavailable']);
});
