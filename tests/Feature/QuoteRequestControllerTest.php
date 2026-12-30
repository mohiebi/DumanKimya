<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(LazilyRefreshDatabase::class);

/**
 * @return array{company: string, contact: string, email: string, products: list<string>, quantity: string, unit: string, consent: true, language: string, sourceProduct: string}
 */
function quoteRequestPayload(): array
{
    return [
        'company' => 'Example Chemical Buyer',
        'contact' => 'Example Buyer',
        'email' => 'Buyer@example.com',
        'products' => ['calcium-chloride'],
        'quantity' => '12,5',
        'unit' => 'tonne',
        'consent' => true,
        'language' => 'tr',
        'sourceProduct' => 'calcium-chloride',
    ];
}

test('individual material quantities and packaging reach the admin inbox', function () {
    $items = [
        ['id' => 'calcium-chloride', 'quantity' => '12.5', 'unit' => 'kg', 'packaging' => 'Bag'],
        ['id' => 'liquid-caustic-soda', 'quantity' => '3', 'unit' => 'tonne', 'packaging' => 'Bulk'],
    ];
    $data = [...quoteRequestPayload(), 'quantity' => null, 'products' => array_column($items, 'id'), 'items' => $items];
    $this->postJson(route('quote-requests.store'), $data)->assertCreated();
    $this->withoutVite()->actingAs(User::factory()->create(['cms_role' => 'admin']))
        ->get(route('cms.quotes.show', DB::table('quote_requests')->value('id')))
        ->assertInertia(fn ($page) => $page->where('quote.items', $items)->where('quote.quantity', null));
});

test('an inquiry rejects conflicting or invalid item details', function () {
    $item = ['id' => 'calcium-chloride', 'quantity' => '2', 'unit' => 'kg'];
    $data = [...quoteRequestPayload(), 'quantity' => null];
    foreach ([['id' => 'liquid-caustic-soda'], ['quantity' => '0'], ['unit' => 'liter'], ['packaging' => str_repeat('a', 151)]] as $change) {
        $this->postJson(route('quote-requests.store'), [...$data, 'items' => [[...$item, ...$change]]])->assertUnprocessable();
    }
    $this->postJson(route('quote-requests.store'), [...quoteRequestPayload(), 'items' => [$item]])->assertJsonValidationErrors('quantity');
    $this->assertDatabaseCount('quote_requests', 0);
});

test('stores a localized quote with its normalized email and quantity', function () {
    $response = $this->postJson(route('quote-requests.store'), quoteRequestPayload());

    $response->assertCreated()->assertExactJson(['ok' => true]);
    $this->assertDatabaseHas('quote_requests', [
        'company_name' => 'Example Chemical Buyer',
        'contact_person' => 'Example Buyer',
        'email' => 'buyer@example.com',
        'products' => '["calcium-chloride"]',
        'quantity' => 12.5,
        'quantity_unit' => 'tonne',
        'consent' => true,
        'language' => 'tr',
        'source_product' => 'calcium-chloride',
    ]);
});

test('returns localized validation keys for an invalid quote', function () {
    $response = $this->postJson(route('quote-requests.store'), [
        ...quoteRequestPayload(),
        'products' => ['unknown'],
        'quantity' => '0,00',
        'consent' => false,
    ]);

    $response->assertUnprocessable()->assertInvalid([
        'products.0' => 'products',
        'quantity' => 'number',
        'consent' => 'consent',
    ]);
    $this->assertDatabaseEmpty('quote_requests');
});

test('ignores a quote when the honeypot is filled', function () {
    $response = $this->postJson(route('quote-requests.store'), ['website' => 'https://example.com']);

    $response->assertOk()->assertExactJson(['ok' => true]);
    $this->assertDatabaseEmpty('quote_requests');
});

test('rejects quote requests for a hidden product', function () {
    $response = $this->postJson(route('quote-requests.store'), [
        ...quoteRequestPayload(),
        'products' => ['flake-caustic-soda'],
        'sourceProduct' => 'flake-caustic-soda',
    ]);

    $response->assertUnprocessable()->assertInvalid(['products.0', 'sourceProduct']);
    $this->assertDatabaseEmpty('quote_requests');
});

test('returns 429 after three recent quotes from the same email', function () {
    $this->freezeTime();
    $existingQuote = [
        'company_name' => 'Example Chemical Buyer',
        'contact_person' => 'Example Buyer',
        'email' => 'buyer@example.com',
        'products' => '["calcium-chloride"]',
        'consent' => true,
        'language' => 'tr',
        'created_at' => now()->subMinutes(9),
    ];
    DB::table('quote_requests')->insert(array_fill(0, 3, $existingQuote));

    $response = $this->postJson(route('quote-requests.store'), quoteRequestPayload());

    $response->assertTooManyRequests()->assertExactJson(['error' => 'rate']);
    $this->assertDatabaseCount('quote_requests', 3);
});
