<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\StaffAccountCreated;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class StaffController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('cms/staff/index', [
            'staff' => User::query()->whereIn('cms_role', ['admin', 'editor'])
                ->orderBy('name')->get(['id', 'name', 'email', 'cms_role', 'email_verified_at']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->merge(['email' => strtolower((string) $request->input('email'))]);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::in(['admin', 'editor'])],
        ]);
        $password = Str::password(24);

        DB::transaction(function () use ($validated, $password) {
            $user = User::create([
                'name' => $validated['name'],
                'email' => strtolower($validated['email']),
                'password' => $password,
            ]);
            $user->forceFill(['cms_role' => $validated['role'], 'must_change_password' => true])->save();
            $user->notify(new StaffAccountCreated($password));
        });

        return to_route('cms.staff.index')->with('success', 'Staff account created.');
    }

    public function update(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate(['role' => ['required', Rule::in(['admin', 'editor'])]]);
        DB::transaction(function () use ($user, $validated) {
            $admins = User::where('cms_role', 'admin')->lockForUpdate()->get();
            $user->refresh();
            if ($user->cms_role === 'admin' && $validated['role'] !== 'admin' && $admins->count() <= 1) {
                throw ValidationException::withMessages(['role' => 'The last administrator must retain admin access.']);
            }
            $user->forceFill(['cms_role' => $validated['role']])->save();
        });

        return to_route('cms.staff.index')->with('success', 'Role updated.');
    }
}
