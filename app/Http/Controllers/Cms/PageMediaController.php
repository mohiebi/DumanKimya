<?php

namespace App\Http\Controllers\Cms;

use App\Actions\Cms\ResourceLibrary;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\File;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PageMediaController extends Controller
{
    public const ASSET_PATTERN = '(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|jpeg|png|webp|pdf)|'.ResourceLibrary::BUNDLED_ASSET_PATTERN.')';

    private const MEDIA_HEADERS = [
        'Cache-Control' => 'private, no-store',
        'X-Content-Type-Options' => 'nosniff',
        'Cross-Origin-Resource-Policy' => 'same-origin',
    ];

    public function upload(Request $request, string $page, string $kind): JsonResponse
    {
        $definition = config('cms.pages')[$page] ?? [];
        $fields = [
            ...array_values($definition['fields'] ?? []),
            ...array_values($definition['sharedFields'] ?? []),
            ...array_values($definition['entries']['fields'] ?? []),
            ...array_values($definition['entries']['sharedFields'] ?? []),
        ];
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

    public function show(ResourceLibrary $resources, string $page, string $asset): StreamedResponse
    {
        $page = $page === 'news' ? 'articles' : $page;
        $definition = config('cms.pages')[$page] ?? null;
        abort_unless($definition, 404);

        if ($page === 'articles') {
            $published = $resources->published($page);
        } else {
            $content = DB::table('cms_page_revisions')->where('page', $page)->where('published', true)->latest('id')->value('content');
            abort_if(! $content, 404);
            $published = json_decode($content, true, flags: JSON_THROW_ON_ERROR);
        }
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

    /** @param 'en'|'tr' $lang */
    public function downloadCatalogue(ResourceLibrary $resources, string $id, string $lang): StreamedResponse|BinaryFileResponse
    {
        $entry = collect($resources->published('catalogues')['items'] ?? [])->firstWhere('id', $id);
        $asset = $entry[$lang]['pdf'] ?? null;
        abort_unless(is_string($asset) && preg_match('/^'.self::ASSET_PATTERN.'$/D', $asset) === 1 && str_ends_with($asset, '.pdf'), 404);
        $filename = (Str::slug($entry[$lang]['title'] ?? '') ?: 'duman-catalogue')."-{$lang}.pdf";
        $headers = ['Content-Type' => 'application/pdf', ...self::MEDIA_HEADERS];

        if ($path = ResourceLibrary::bundledAsset('catalogues', $asset)) {
            return response()->download($path, $filename, $headers)->setPrivate();
        }

        $disk = Storage::disk('local');
        $path = "cms/catalogues/{$asset}";
        abort_unless($disk->exists($path), 404);

        return $disk->download($path, $filename, $headers);
    }

    public function preview(string $page, string $asset): StreamedResponse|BinaryFileResponse
    {
        abort_unless(isset(config('cms.pages')[$page]), 404);
        if ($path = ResourceLibrary::bundledAsset($page, $asset)) {
            return response()->file($path, ['Content-Type' => 'application/pdf', ...self::MEDIA_HEADERS])->setPrivate();
        }

        return $this->file($page, $asset);
    }

    public static function storedPath(string $page, string $asset): ?string
    {
        $path = "cms/{$page}/{$asset}";
        $disk = Storage::disk('local');
        if ($disk->exists($path)) {
            return $path;
        }

        $legacy = "cms/news/{$asset}";

        return $page === 'articles' && $disk->exists($legacy) ? $legacy : null;
    }

    private function file(string $page, string $asset): StreamedResponse
    {
        $path = self::storedPath($page, $asset);
        abort_if($path === null, 404);

        return Storage::disk('local')->response($path, null, self::MEDIA_HEADERS, str_ends_with($asset, '.pdf') ? 'attachment' : 'inline');
    }
}
