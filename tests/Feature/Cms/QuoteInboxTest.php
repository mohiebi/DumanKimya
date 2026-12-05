<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(LazilyRefreshDatabase::class);

test('guests and editors cannot view customer quotes', function () {
    $this->get(route('cms.quotes.index'))->assertRedirect(route('login'));
    $editor = User::factory()->create();
    $editor->forceFill(['cms_role' => 'editor'])->save();

    $this->actingAs($editor)->get(route('cms.quotes.index'))->assertForbidden();
    $this->actingAs($editor)->get(route('cms.quotes.show', 1))->assertForbidden();
    $this->actingAs($editor)->patch(route('cms.quotes.update', 1), [])->assertForbidden();
});

test('an administrator can search and update quote requests', function () {
    $admin = User::factory()->create();
    $admin->forceFill(['cms_role' => 'admin'])->save();
    $id = DB::table('quote_requests')->insertGetId([
        'company_name' => 'Example Chemical',
        'contact_person' => 'Buyer',
        'email' => 'buyer@example.com',
        'products' => '["calcium-chloride"]',
        'product_snapshot' => '{"calcium-chloride":{"en":"Calcium chloride","tr":"Kalsiyum klorür","formula":"CaCl₂"}}',
        'consent' => true,
        'language' => 'en',
        'created_at' => now(),
    ]);

    $this->actingAs($admin)->get(route('cms.quotes.index', ['search' => 'Example']))
        ->assertOk()->assertInertia(fn ($page) => $page->component('cms/quotes/index')->has('quotes.data', 1)->where('newCount', 1));
    $this->actingAs($admin)->get(route('cms.quotes.show', $id))->assertOk()
        ->assertInertia(fn ($page) => $page->where('quote.product_snapshot.calcium-chloride.en', 'Calcium chloride'));
    $this->actingAs($admin)->patch(route('cms.quotes.update', $id), [
        'status' => 'in_progress',
        'internal_notes' => 'Preparing a response',
    ])->assertRedirect(route('cms.quotes.show', $id));
    $this->assertDatabaseHas('quote_requests', ['id' => $id, 'status' => 'in_progress', 'internal_notes' => 'Preparing a response']);
});
