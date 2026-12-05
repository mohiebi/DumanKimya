<?php

namespace App\Http\Controllers\Auth;

use App\Concerns\PasswordValidationRules;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class InitialPasswordController extends Controller
{
    use PasswordValidationRules;

    public function edit(): Response|RedirectResponse
    {
        if (! request()->user()->must_change_password) {
            return to_route('dashboard');
        }

        return Inertia::render('auth/initial-password');
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => $this->currentPasswordRules(),
            'password' => [...$this->passwordRules(), 'different:current_password'],
        ]);
        $request->user()->forceFill([
            'password' => $validated['password'],
            'must_change_password' => false,
        ])->save();
        $request->session()->regenerate();

        return to_route('dashboard');
    }
}
