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
        $requestedProducts = [...$quote['products'], $quote['sourceProduct'] ?? null];
        $productSnapshot = collect($request->productCatalog())
            ->whereInStrict('id', $requestedProducts)
            ->mapWithKeys(fn (array $product): array => [$product['id'] => [
                'en' => $product['en']['name'],
                'tr' => $product['tr']['name'],
                'formula' => $product['shared']['formula'] ?? null,
            ]])->all();

        $stored = $lock->get(function () use ($quote, $email, $productSnapshot): bool {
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
                'items' => isset($quote['items']) ? json_encode($quote['items'], JSON_THROW_ON_ERROR) : null,
                'quantity' => $quantity,
                'quantity_unit' => $quantity === null ? null : $quote['unit'],
                'delivery' => $quote['delivery'] ?? null,
                'message' => $quote['message'] ?? null,
                'consent' => true,
                'language' => $quote['language'],
                'source_product' => $quote['sourceProduct'] ?? null,
                'product_snapshot' => json_encode((object) $productSnapshot, JSON_THROW_ON_ERROR),
                'created_at' => $now,
            ]);
        });

        if (! $stored) {
            return response()->json(['error' => 'rate'], 429);
        }

        return response()->json(['ok' => true], 201);
    }
}
