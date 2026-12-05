<?php

use App\Models\User;
use App\Notifications\StaffAccountCreated;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(LazilyRefreshDatabase::class);

test('public registration is unavailable', function () {
    $this->get('/register')->assertNotFound();
    $this->post('/register', [])->assertNotFound();
});

test('only admins can create staff and staff must change their password', function () {
    Notification::fake();
    $editor = User::factory()->create();
    $editor->forceFill(['cms_role' => 'editor'])->save();
    $admin = User::factory()->create();
    $admin->forceFill(['cms_role' => 'admin'])->save();
    $payload = ['name' => 'New editor', 'email' => 'editor@example.com', 'role' => 'editor'];

    $this->actingAs($editor)->post(route('cms.staff.store'), $payload)->assertForbidden();
    $this->actingAs($admin)->post(route('cms.staff.store'), $payload)->assertRedirect(route('cms.staff.index'));
    $user = User::where('email', 'editor@example.com')->firstOrFail();
    expect($user->must_change_password)->toBeTrue();
    Notification::assertSentTo($user, StaffAccountCreated::class);
    $this->actingAs($user)->get(route('dashboard'))->assertRedirect(route('initial-password.edit'));
    $this->actingAs($user)->get(route('cms.pages.edit', 'home'))->assertRedirect(route('initial-password.edit'));
});

test('the last administrator cannot be demoted', function () {
    $admin = User::factory()->create();
    $admin->forceFill(['cms_role' => 'admin'])->save();

    $this->actingAs($admin)->patch(route('cms.staff.update', $admin), ['role' => 'editor'])->assertSessionHasErrors('role');
    expect($admin->fresh()->cms_role)->toBe('admin');
});

test('the last administrator cannot delete their account', function () {
    $admin = User::factory()->create(['password' => 'password']);
    $admin->forceFill(['cms_role' => 'admin'])->save();

    $this->actingAs($admin)->delete(route('profile.destroy'), ['password' => 'password'])->assertSessionHasErrors('password');
    $this->assertModelExists($admin);
});

test('a new staff member must replace the temporary password before continuing', function () {
    $user = User::factory()->create(['password' => 'temporary-password']);
    $user->forceFill(['cms_role' => 'editor', 'must_change_password' => true])->save();

    $this->actingAs($user)->put(route('initial-password.update'), [
        'current_password' => 'wrong-password',
        'password' => 'new-password-123',
        'password_confirmation' => 'new-password-123',
    ])->assertSessionHasErrors('current_password');
    expect($user->fresh()->must_change_password)->toBeTrue();

    $this->actingAs($user)->put(route('initial-password.update'), [
        'current_password' => 'temporary-password',
        'password' => 'new-password-123',
        'password_confirmation' => 'new-password-123',
    ])->assertRedirect(route('dashboard'));
    expect($user->fresh()->must_change_password)->toBeFalse();
    $this->actingAs($user)->get(route('dashboard'))->assertOk();
});
