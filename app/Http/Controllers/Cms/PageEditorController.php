<?php

namespace App\Http\Controllers\Cms;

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
    public function edit(string $page): Response
    {
        $definition = $this->definition($page);
        $revisions = $this->revisions($page);

        return Inertia::render('cms/pages/edit', [
            'pageKey' => $page,
            'definition' => $definition,
            'revision' => $revisions->latest('id')->first(),
            'history' => $this->revisions($page)
                ->leftJoin('users', 'users.id', '=', 'cms_page_revisions.author_id')
                ->latest('cms_page_revisions.id')
                ->limit(20)->get(['cms_page_revisions.id', 'users.name as author', 'cms_page_revisions.published', 'cms_page_revisions.created_at']),
        ]);
    }

    public function store(Request $request, string $page): RedirectResponse
    {
        $definition = $this->definition($page);
        $fields = $definition['fields'];
        $rules = [
            'base_revision' => ['nullable', 'integer'],
            'content' => ['required', 'array:en,tr'],
            'publish' => ['required', 'boolean'],
        ];

        foreach (['en', 'tr'] as $lang) {
            $rules["content.{$lang}"] = ['sometimes', 'array:'.implode(',', array_keys($fields))];
            foreach ($fields as $key => $field) {
                $rules["content.{$lang}.{$key}"] = $this->fieldRules(array_slice($field, 1), false);
                $attributes["content.{$lang}.{$key}"] = $field[0];
            }
        }

        $validated = $request->validate($rules, [], $attributes);

        $this->writeRevision($request, $page, isset($validated['base_revision']) ? (int) $validated['base_revision'] : null, (bool) $validated['publish'], function (array $previous) use ($validated, $fields, $attributes): array {
            $content = array_replace_recursive($previous, $validated['content']);

            if ($validated['publish']) {
                $publishRules = [];
                foreach (['en', 'tr'] as $lang) {
                    foreach ($fields as $key => $field) {
                        $path = "content.{$lang}.{$key}";
                        $publishRules[$path] = $this->fieldRules(array_slice($field, 1), true);
                    }
                }

                Validator::make(['content' => $content], $publishRules, [], $attributes)->validate();
            }

            return $content;
        });

        return to_route('cms.pages.edit', $page);
    }

    public function preview(Request $request, string $page, string $lang): SymfonyResponse
    {
        $this->definition($page);
        $revision = $this->revisions($page)->latest('id')->first();

        return Inertia::render('site/index', [
            'page' => $page,
            'lang' => $lang,
            'cmsPreview' => [
                'page' => $page,
                'content' => $revision ? json_decode($revision->content, true, flags: JSON_THROW_ON_ERROR) : [],
            ],
        ])->toResponse($request)->withHeaders([
            'Cache-Control' => 'private, no-store',
            'X-Robots-Tag' => 'noindex, nofollow',
        ]);
    }

    public function restore(Request $request, string $page, int $revision): RedirectResponse
    {
        $this->definition($page);
        $validated = $request->validate(['base_revision' => ['required', 'integer']]);
        $this->writeRevision($request, $page, (int) $validated['base_revision'], false, function () use ($page, $revision): array {
            $source = $this->revisions($page)->find($revision);
            abort_if(! $source, 404);

            return json_decode($source->content, true, flags: JSON_THROW_ON_ERROR);
        });

        return to_route('cms.pages.edit', $page);
    }

    private function definition(string $page): array
    {
        $definition = config('cms.pages')[$page] ?? null;
        abort_if(! $definition, 404);

        $definition['fields'] += [
            'seoTitle' => ['SEO title'],
            'seoDescription' => ['SEO description', 'long'],
        ];

        return $definition;
    }

    private function revisions(string $page): Builder
    {
        return DB::table('cms_page_revisions')->where('page', $page);
    }

    private function fieldRules(array $options, bool $publish): array
    {
        return [
            $publish && in_array('required', $options, true) ? 'required' : 'nullable',
            'string',
            in_array('long', $options, true) ? 'max:20000' : 'max:200',
        ];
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
