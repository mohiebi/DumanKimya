<?php

namespace App\Http\Controllers\Cms;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\File;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PageMediaController extends Controller
{
    public const ASSET_PATTERN = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|jpeg|png|webp|pdf)';

    public function upload(Request $request, string $page, string $kind): JsonResponse
    {
        $definition = config('cms.pages')[$page] ?? [];
        $fields = array_merge($definition['sharedFields'] ?? [], $definition['entries']['sharedFields'] ?? []);
        abort_unless(collect($fields)->contains(fn (array $field): bool => in_array($kind, $field, true)), 404);

        $uploaded = $request->validate([
            'file' => ['required', File::types($kind === 'image' ? ['jpg', 'jpeg', 'png', 'webp'] : ['pdf'])->max('10mb')],
        ])['file'];

        $extension = $uploaded->guessExtension();
        $name = Str::uuid().'.'.$extension;
        abort_unless(preg_match('/^'.self::ASSET_PATTERN.'$/D', $name) === 1, 422);
        abort_unless($uploaded->storeAs("cms/{$page}", $name, 'local'), 500);

        return response()->json(['asset' => $name], 201);
    }

    public function show(string $page, string $asset): StreamedResponse
    {
        $definition = config('cms.pages')[$page] ?? null;
        abort_unless($definition, 404);
        $content = DB::table('cms_page_revisions')->where('page', $page)->where('published', true)->latest('id')->value('content');
        abort_if(! $content, 404);

        $published = json_decode($content, true, flags: JSON_THROW_ON_ERROR);
        $sections = [[$definition['sharedFields'] ?? [], $published['shared'] ?? []]];
        foreach ($published['items'] ?? [] as $item) {
            $sections[] = [$definition['entries']['sharedFields'] ?? [], $item['shared'] ?? []];
        }

        foreach ($sections as [$fields, $values]) {
            foreach ($fields as $key => $field) {
                if (($values[$key] ?? null) === $asset && array_intersect(['image', 'pdf'], $field)) {
                    return $this->file($page, $asset);
                }
            }
        }

        abort(404);
    }

    public function preview(string $page, string $asset): StreamedResponse
    {
        abort_unless(isset(config('cms.pages')[$page]), 404);

        return $this->file($page, $asset);
    }

    private function file(string $page, string $asset): StreamedResponse
    {
        $path = "cms/{$page}/{$asset}";
        $disk = Storage::disk('local');
        abort_unless($disk->exists($path), 404);

        return $disk->response($path, null, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
            'Cross-Origin-Resource-Policy' => 'same-origin',
        ], str_ends_with($asset, '.pdf') ? 'attachment' : 'inline');
    }
}
