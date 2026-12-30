<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class QuoteInboxController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:200'],
            'status' => ['nullable', Rule::in(['new', 'in_progress', 'closed'])],
        ]);

        $quotes = DB::table('quote_requests')
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($filters['search'] ?? null, function ($query, $search) {
                $query->where(function ($query) use ($search) {
                    $query->where('company_name', 'like', '%'.$search.'%')
                        ->orWhere('contact_person', 'like', '%'.$search.'%')
                        ->orWhere('email', 'like', '%'.$search.'%');
                });
            })
            ->orderByDesc('created_at')
            ->paginate(25)
            ->withQueryString();

        return Inertia::render('cms/quotes/index', [
            'quotes' => $quotes,
            'filters' => $filters,
            'newCount' => DB::table('quote_requests')->where('status', 'new')->count(),
        ]);
    }

    public function show(int $quote): Response
    {
        $record = DB::table('quote_requests')->where('id', $quote)->first();
        abort_if($record === null, 404);
        $record->products = json_decode($record->products, true, flags: JSON_THROW_ON_ERROR);
        $record->items = json_decode($record->items ?? '[]', true, flags: JSON_THROW_ON_ERROR);
        $record->product_snapshot = json_decode($record->product_snapshot ?? '{}', true, flags: JSON_THROW_ON_ERROR);

        return Inertia::render('cms/quotes/show', ['quote' => $record]);
    }

    public function update(Request $request, int $quote): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(['new', 'in_progress', 'closed'])],
            'internal_notes' => ['nullable', 'string', 'max:10000'],
        ]);
        abort_unless(DB::table('quote_requests')->where('id', $quote)->exists(), 404);
        DB::table('quote_requests')->where('id', $quote)->update($data);

        return to_route('cms.quotes.show', $quote);
    }
}
