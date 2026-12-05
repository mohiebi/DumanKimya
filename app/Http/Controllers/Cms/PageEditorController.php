<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class PageEditorController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('cms/home/edit', [
            'revision' => DB::table('cms_page_revisions')->where('page', 'home')->latest('id')->first(),
            'history' => DB::table('cms_page_revisions')->where('page', 'home')->latest('id')
                ->limit(20)->get(['id', 'author_id', 'published', 'created_at']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'base_revision' => ['nullable', 'integer'],
            'content' => ['required', 'array:en,tr'],
            'content.en' => ['required', 'array:heroTitle,heroAccent,heroSub'],
            'content.tr' => ['required', 'array:heroTitle,heroAccent,heroSub'],
            'content.*.heroTitle' => ['required', 'string', 'max:200'],
            'content.*.heroAccent' => ['required', 'string', 'max:200'],
            'content.*.heroSub' => ['required', 'string', 'max:2000'],
            'publish' => ['required', 'boolean'],
        ]);

        DB::transaction(function () use ($validated, $request) {
            $latest = DB::table('cms_page_revisions')->where('page', 'home')->latest('id')->lockForUpdate()->first();
            if (($latest?->id ?? null) !== ($validated['base_revision'] ?? null)) {
                throw ValidationException::withMessages([
                    'base_revision' => 'This draft changed. Reload before saving your work.',
                ]);
            }
            if ($validated['publish']) {
                DB::table('cms_page_revisions')->where('page', 'home')->where('published', true)->update(['published' => false]);
            }
            DB::table('cms_page_revisions')->insert([
                'page' => 'home',
                'content' => json_encode($validated['content'], JSON_THROW_ON_ERROR),
                'author_id' => $request->user()->id,
                'published' => $validated['publish'],
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        return to_route('cms.home.edit');
    }
}
