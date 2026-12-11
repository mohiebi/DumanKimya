<?php

namespace App\Http\Controllers\Cms;

use App\Actions\Cms\ProductCatalog;
use App\Actions\Cms\ResourceLibrary;
use App\Http\Controllers\Controller;
use Closure;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;

class PageEditorController extends Controller
{
    public function __construct(private ProductCatalog $catalog, private ResourceLibrary $resources) {}

    public function edit(string $page): Response|RedirectResponse
    {
        if ($page === 'news') {
            return to_route('cms.pages.edit', 'articles');
        }

        $definition = $this->definition($page);
        $revision = $this->revisions($page)->latest('id')->first();
        if ($page === 'articles') {
            $content = $revision ? json_decode($revision->content, true, flags: JSON_THROW_ON_ERROR) : [];
            $merged = $this->resources->mergeNews($content, false);
            if ($revision) {
                $revision->content = json_encode($merged, JSON_THROW_ON_ERROR);
            } else {
                $definition['defaultItems'] = $merged['items'] ?? [];
            }
        }

        return Inertia::render('cms/pages/edit', [
            'pageKey' => $page,
            'definition' => $definition,
            'industryContent' => $page === 'products'
                ? json_decode($this->revisions('industries')->where('published', true)->latest('id')->value('content') ?? '{}', true, flags: JSON_THROW_ON_ERROR)
                : null,
            'revision' => $revision,
            'history' => $this->revisions($page)
                ->leftJoin('users', 'users.id', '=', 'cms_page_revisions.author_id')
                ->latest('cms_page_revisions.id')
                ->limit(20)->get(['cms_page_revisions.id', 'users.name as author', 'cms_page_revisions.published', 'cms_page_revisions.created_at']),
        ]);
    }

    public function store(Request $request, string $page): RedirectResponse
    {
        $definition = $this->definition($page);
        $sections = ['en' => $definition['fields'], 'tr' => $definition['fields']];
        if (! empty($definition['sharedFields'])) {
            $sections['shared'] = $definition['sharedFields'];
        }
        $entries = $definition['entries'] ?? null;
        $contentKeys = array_keys($sections);
        if ($entries) {
            $contentKeys[] = 'items';
        }

        $rules = [
            'base_revision' => ['nullable', 'integer'],
            'content' => ['required', 'array:'.implode(',', $contentKeys)],
            'publish' => ['required', 'boolean'],
        ];
        $attributes = [];
        $publishRules = [];

        if ($entries) {
            $rules['content.items'] = ['sometimes', 'array', 'list', $page === 'articles' ? 'max:100' : 'max:50'];
            $rules['content.items.*'] = ['required', 'array:id,en,tr,shared'];
            $rules['content.items.*.id'] = ['required', 'string', 'alpha_dash:ascii', 'max:64', 'distinct'];
            if ($page === 'products') {
                $rules['content.items.*.id'][] = 'not_in:other';
            }
            $sections['items.*.en'] = $entries['fields'];
            $sections['items.*.tr'] = $entries['fields'];
            $sections['items.*.shared'] = $entries['sharedFields'] ?? [];
        }

        foreach ($sections as $section => $fields) {
            $rules["content.{$section}"] = ['sometimes', $fields ? 'array:'.implode(',', array_keys($fields)) : 'array', ...($fields ? [] : ['max:0'])];
            foreach ($fields as $key => $field) {
                $path = "content.{$section}.{$key}";
                $options = array_slice($field, 1);
                $rules[$path] = $this->fieldRules($page, $options, false);
                $publishRules[$path] = $this->fieldRules($page, $options, true);
                if (in_array('unique-slug', $options, true)) {
                    $publishRules[$path][] = 'distinct';
                }
                $attributes[$path] = $field[0];
            }
        }

        $validated = $request->validate($rules, [], $attributes);

        $this->writeRevision($request, $page, isset($validated['base_revision']) ? (int) $validated['base_revision'] : null, (bool) $validated['publish'], function (array $previous) use ($validated, $publishRules, $attributes, $page): array {
            $content = array_replace_recursive($previous, $validated['content']);
            if (array_key_exists('items', $validated['content'])) {
                $content['items'] = $validated['content']['items'];
            }
            if ($page === 'articles') {
                if (! array_key_exists('items', $validated['content'])) {
                    $content = $this->resources->mergeNews($content, (bool) $validated['publish']);
                }
                $content['newsMerged'] = true;
            }

            if ($validated['publish']) {
                Validator::make(['content' => $content], $publishRules, [], $attributes)->validate();
                if ($page === 'products' && array_key_exists('items', $content)) {
                    $this->catalog->reserveSlugs($content['items']);
                }
            }

            return $content;
        });

        return to_route('cms.pages.edit', $page);
    }

    public function preview(Request $request, string $page, string $lang): SymfonyResponse
    {
        $definition = $this->definition($page);
        $revision = $this->revisions($page)->latest('id')->first();
        $content = $revision
            ? json_decode($revision->content, true, flags: JSON_THROW_ON_ERROR)
            : (isset($definition['defaultItems']) ? ['items' => $definition['defaultItems']] : []);

        return $this->previewResponse($request, 'site/index', [
            'page' => $page === 'navigation' ? 'home' : $page,
            'lang' => $lang,
            'cmsPreview' => [
                'page' => $page,
                'content' => $page === 'articles' ? $this->resources->mergeNews($content, false) : $content,
            ],
        ]);
    }

    public function previewProduct(Request $request, string $product, string $lang): SymfonyResponse
    {
        $content = $this->catalog->content(false);
        $entry = collect($content['items'] ?? $this->catalog->defaults())->first(fn (array $entry): bool => $entry['id'] === $product);
        abort_if(! $entry, 404);

        return $this->previewResponse($request, 'site/product', [
            'lang' => $lang,
            'slug' => $entry[$lang]['slug'] ?? $entry['id'],
            'productEntry' => $entry,
            'cmsPreview' => ['page' => 'products', 'content' => $content],
        ]);
    }

    /** @param array<string, mixed> $props */
    private function previewResponse(Request $request, string $component, array $props): SymfonyResponse
    {
        $response = Inertia::render($component, $props)->toResponse($request);
        $response->headers->add([
            'Cache-Control' => 'private, no-store',
            'X-Robots-Tag' => 'noindex, nofollow',
        ]);

        return $response;
    }

    public function restore(Request $request, string $page, int $revision): RedirectResponse
    {
        $this->definition($page);
        $validated = $request->validate(['base_revision' => ['required', 'integer']]);
        $this->writeRevision($request, $page, (int) $validated['base_revision'], false, function () use ($page, $revision): array {
            $source = $this->revisions($page)->where('id', $revision)->value('content');
            abort_unless(is_string($source), 404);

            return json_decode($source, true, flags: JSON_THROW_ON_ERROR);
        });

        return to_route('cms.pages.edit', $page);
    }

    /** @return array{title: string, fields: array<string, non-empty-list<string>>, sharedFields?: array<string, non-empty-list<string>>, entries?: array{label: string, fields: array<string, non-empty-list<string>>, sharedFields?: array<string, non-empty-list<string>>}, defaultItems?: list<array<string, mixed>>} */
    private function definition(string $page): array
    {
        $definition = config('cms.pages')[$page] ?? null;
        abort_if(! $definition, 404);

        if ($page !== 'navigation') {
            $definition['fields'] += [
                'seoTitle' => ['SEO title'],
                'seoDescription' => ['SEO description', 'long'],
            ];
        }

        return $definition;
    }

    private function revisions(string $page): Builder
    {
        return DB::table('cms_page_revisions')->where('page', $page);
    }

    /**
     * @param  list<string>  $options
     * @return list<string|Closure>
     */
    private function fieldRules(string $page, array $options, bool $publish): array
    {
        $rules = [
            ...(in_array('menu-url', $options, true) ? ['exclude_unless:content.items.*.shared.destination,custom'] : []),
            $publish && in_array('required', $options, true) ? 'required' : 'nullable',
            'string',
            match (true) {
                in_array('long', $options, true) => 'max:20000',
                in_array('industries', $options, true) => 'max:3299',
                in_array('slug', $options, true) => 'max:100',
                in_array('url', $options, true), in_array('menu-url', $options, true) => 'max:2048',
                default => 'max:200',
            },
        ];

        foreach ($options as $option) {
            $rule = match ($option) {
                'email' => 'email',
                'phone' => 'regex:/^\+?[0-9][0-9 ()-]{5,29}$/D',
                'digits' => 'regex:/^[1-9][0-9]{6,14}$/D',
                'url' => 'url:https',
                'menu-destination' => 'in:'.implode(',', config()->array('cms.navigation_destinations')),
                'menu-custom' => $publish ? 'required_if:content.items.*.shared.destination,custom' : null,
                'menu-url' => static function (string $attribute, mixed $value, Closure $fail): void {
                    if (! is_string($value)
                        || str_contains($value, '\\')
                        || preg_match('/[\x00-\x20\x7f]/', $value)
                        || (! preg_match('~^/(?!/)~', $value)
                            && ! (str_starts_with($value, 'https://') && filter_var($value, FILTER_VALIDATE_URL)))) {
                        $fail('Enter a site path beginning with / or an https:// URL.');
                    }
                },
                'slug' => 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/D',
                'industries' => 'regex:/^[a-zA-Z0-9_-]{1,64}(?:,[a-zA-Z0-9_-]{1,64}){0,49}$/D',
                'image', 'pdf' => function (string $attribute, mixed $value, Closure $fail) use ($page, $option): void {
                    if (! is_string($value)
                        || ! preg_match('/^'.PageMediaController::ASSET_PATTERN.'$/D', $value)
                        || (str_ends_with($value, '.pdf') !== ($option === 'pdf'))
                        || (ResourceLibrary::bundledAsset($page, $value) === null && PageMediaController::storedPath($page, $value) === null)) {
                        $fail('Choose an uploaded file for this field.');
                    }
                },
                default => null,
            };
            if ($rule) {
                $rules[] = $rule;
            }
        }

        return $rules;
    }

    private function writeRevision(Request $request, string $page, ?int $base, bool $publish, Closure $content): void
    {
        try {
            Cache::lock("cms-page:{$page}", 30)->block(5, function () use ($request, $page, $base, $publish, $content): void {
                DB::transaction(function () use ($request, $page, $base, $publish, $content): void {
                    $latest = $this->revisions($page)->latest('id')->first();
                    if (($latest ? (int) $latest->id : null) !== $base) {
                        throw ValidationException::withMessages([
                            'base_revision' => 'This draft changed. Reload before saving your work.',
                        ]);
                    }

                    $next = $content($latest ? json_decode($latest->content, true, flags: JSON_THROW_ON_ERROR) : []);
                    if ($publish) {
                        $this->revisions($page)->where('published', true)->update(['published' => false]);
                    }

                    DB::table('cms_page_revisions')->insert([
                        'page' => $page,
                        'content' => json_encode($next, JSON_THROW_ON_ERROR),
                        'author_id' => $request->user()->id,
                        'published' => $publish,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                });
            });
        } catch (LockTimeoutException) {
            throw ValidationException::withMessages([
                'base_revision' => 'Another save is in progress. Try again shortly.',
            ]);
        }
    }
}
