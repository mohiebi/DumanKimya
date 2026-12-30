<?php

namespace App\Http\Requests;

use App\Actions\Cms\ProductCatalog;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** @phpstan-import-type PublishedProduct from ProductCatalog */
class StoreQuoteRequest extends FormRequest
{
    /** @var list<PublishedProduct>|null */
    private ?array $productCatalog = null;

    /** @return list<PublishedProduct> */
    public function productCatalog(): array
    {
        return $this->productCatalog ??= app(ProductCatalog::class)->live();
    }

    /**
     * @return array<string, array<mixed>>
     */
    public function rules(): array
    {
        if ($this->filled('website')) {
            return [];
        }

        $productIds = array_column($this->productCatalog(), 'id');

        return [
            'company' => ['required', 'string', 'max:200'],
            'contact' => ['required', 'string', 'max:200'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'country' => ['nullable', 'string', 'max:100'],
            'products' => ['required', 'list', 'max:6'],
            'products.*' => ['required', 'string', 'distinct', Rule::in([...$productIds, 'other'])],
            'items' => ['sometimes', 'list', 'min:1', 'max:6', 'size:'.count($this->array('products'))],
            'items.*' => ['required', 'array:id,quantity,unit,packaging'],
            'items.*.id' => ['required', 'string', 'distinct', Rule::in($productIds), 'in_array:products.*'],
            'items.*.quantity' => ['nullable', 'string', 'max:20', 'regex:/^\d+(?:[.,]\d+)?$/', 'not_regex:/^0+(?:[.,]0+)?$/'],
            'items.*.unit' => ['required', Rule::in(['kg', 'tonne'])],
            'items.*.packaging' => ['nullable', 'string', 'max:150'],
            'quantity' => [Rule::prohibitedIf($this->has('items')), 'nullable', 'string', 'max:20', 'regex:/^\d+(?:[.,]\d+)?$/', 'not_regex:/^0+(?:[.,]0+)?$/'],
            'unit' => ['required', Rule::in(['kg', 'tonne'])],
            'delivery' => ['nullable', 'string', 'max:500'],
            'message' => ['nullable', 'string', 'max:3000'],
            'consent' => ['required', 'accepted'],
            'language' => ['required', Rule::in(['en', 'tr'])],
            'sourceProduct' => ['nullable', Rule::in($productIds)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'required' => 'required',
            'company.max' => 'tooLong',
            'contact.max' => 'tooLong',
            'email.email' => 'email',
            'email.max' => 'tooLong',
            'phone.max' => 'tooLong',
            'country.max' => 'tooLong',
            'products.required' => 'products',
            'products.*.in' => 'products',
            'quantity.max' => 'tooLong',
            'quantity.regex' => 'number',
            'quantity.not_regex' => 'number',
            'delivery.max' => 'tooLong',
            'message.max' => 'tooLong',
            'consent.accepted' => 'consent',
        ];
    }
}
