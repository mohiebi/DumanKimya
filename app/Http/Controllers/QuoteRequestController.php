<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreQuoteRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class QuoteRequestController extends Controller
{
    public function __invoke(StoreQuoteRequest $request): JsonResponse
    {
        if ($request->filled('website')) {
            return response()->json(['ok' => true]);
        }

        $quote = $request->validated();
        $email = strtolower($quote['email']);
        $lock = Cache::lock('quote-request:'.hash('sha256', $email), 10);

        $stored = $lock->get(function () use ($quote, $email): bool {
            $now = now();
            $recentCount = DB::table('quote_requests')
                ->where('email', $email)
                ->where('created_at', '>=', $now->copy()->subMinutes(10))
                ->count();

            if ($recentCount >= 3) {
                return false;
            }

            $quantity = isset($quote['quantity']) ? str_replace(',', '.', $quote['quantity']) : null;

            return DB::table('quote_requests')->insert([
                'company_name' => $quote['company'],
                'contact_person' => $quote['contact'],
                'email' => $email,
                'phone' => $quote['phone'] ?? null,
                'country' => $quote['country'] ?? null,
                'products' => json_encode($quote['products'], JSON_THROW_ON_ERROR),
                'quantity' => $quantity,
                'quantity_unit' => $quantity === null ? null : $quote['unit'],
                'delivery' => $quote['delivery'] ?? null,
                'message' => $quote['message'] ?? null,
                'consent' => true,
                'language' => $quote['language'],
                'source_product' => $quote['sourceProduct'] ?? null,
                'created_at' => $now,
            ]);
        });

        if (! $stored) {
            return response()->json(['error' => 'rate'], 429);
        }

        return response()->json(['ok' => true], 201);
    }
}
