<?php

namespace App\Http\Controllers\Cms;

use App\Actions\Cms\AssistantKnowledge;
use App\Actions\Cms\ReadKnowledgePdf;
use App\Actions\Cms\ResourceLibrary;
use App\Actions\Cms\SemanticSearch;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rules\File;
use Inertia\Inertia;
use Inertia\Response;

class AssistantKnowledgeController extends Controller
{
    public function __construct(private AssistantKnowledge $knowledge, private ReadKnowledgePdf $pdf) {}

    public function index(Request $request, ResourceLibrary $resources): Response
    {
        $filter = $request->validate([
            'source' => ['nullable', 'integer'],
            'q' => ['nullable', 'string', 'max:1200'],
        ]);
        $source = null;
        if (isset($filter['source'])) {
            $source = DB::table('assistant_sources')->find($filter['source']);
            abort_unless($source instanceof \stdClass, 404);
            $source->published = (bool) $source->published;
        }

        return Inertia::render('cms/knowledge/index', [
            'sources' => DB::table('assistant_sources')->orderByDesc('updated_at')->orderByDesc('id')
                ->get(['id', 'kind', 'title', 'published'])->map(fn (object $row): array => [
                    'id' => $row->id, 'title' => $row->title, 'kind' => $row->kind, 'published' => (bool) $row->published,
                ]),
            'pending' => DB::table('assistant_passages')->whereNull('embedding')->count(),
            'indexed' => DB::table('assistant_passages')->whereNotNull('embedding')->count(),
            'questions' => DB::table('assistant_questions')->orderByDesc('occurrences')->orderByDesc('last_seen')->paginate(10, ['id', 'question', 'language', 'last_seen', 'occurrences'])->withQueryString(),
            'selected' => $source,
            'uploadLimit' => min(10 * 1024 * 1024, UploadedFile::getMaxFilesize()),
            'catalogues' => $this->pdf->catalogues($resources),
            'question' => $filter['q'] ?? '',
            'matches' => isset($filter['q']) ? $this->knowledge->search($filter['q']) : [],
        ]);
    }

    public function embed(SemanticSearch $search): RedirectResponse
    {
        $search->indexBatch();

        return back();
    }

    public function resolve(int $question): RedirectResponse
    {
        DB::table('assistant_questions')->where('id', $question)->delete();

        return to_route('cms.knowledge.index');
    }

    public function store(Request $request, ResourceLibrary $resources): RedirectResponse
    {
        $input = $request->validate([
            'ocr' => ['sometimes', 'boolean'],
            'kind' => ['required', 'in:faq,note,pdf,catalogue'],
            'title' => ['required', 'string', 'max:255'],
            'keywords' => ['nullable', 'string', 'max:255'],
            'body' => ['exclude_unless:kind,faq,note', 'required', 'string', 'max:500000'],
            'pdf' => ['exclude_unless:kind,pdf', 'required', File::types(['pdf'])->max('10mb')],
            'catalogue' => ['exclude_unless:kind,catalogue', 'required', 'string', 'max:255'],
        ]);
        $body = match ($input['kind']) {
            'pdf' => $this->pdf->extract($input['pdf']->getPathname(), $request->boolean('ocr')),
            'catalogue' => $this->pdf->extract($this->pdf->cataloguePath($input['catalogue'], $resources), $request->boolean('ocr')),
            default => $input['body'],
        };
        validator(['body' => $body], ['body' => ['required', 'string', 'max:500000']])->validate();

        $id = $this->knowledge->save([
            'title' => $input['title'], 'kind' => $input['kind'], 'keywords' => $input['keywords'] ?? null,
            'body' => $body, 'published' => false,
        ]);

        return to_route('cms.knowledge.index', ['source' => $id]);
    }

    public function update(Request $request, int $source): RedirectResponse
    {
        $input = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'keywords' => ['nullable', 'string', 'max:255'],
            'body' => ['required', 'string', 'max:500000', 'regex:/[\p{L}\p{N}]/u'],
            'published' => ['required', 'boolean'],
            'version' => ['required', 'integer', 'min:1'],
        ]);
        $kind = DB::table('assistant_sources')->where('id', $source)->value('kind');
        abort_unless(is_string($kind), 404);
        $this->knowledge->save([
            'title' => $input['title'], 'kind' => $kind, 'keywords' => $input['keywords'] ?? null,
            'body' => $input['body'], 'published' => (bool) $input['published'],
        ], $source, (int) $input['version']);

        return to_route('cms.knowledge.index', ['source' => $source]);
    }

    public function destroy(Request $request, int $source): RedirectResponse
    {
        $input = $request->validate(['version' => ['required', 'integer', 'min:1']]);
        $deleted = DB::table('assistant_sources')->where('id', $source)->where('version', $input['version'])->delete();
        if (! $deleted) {
            return back()->withErrors(['version' => 'This source changed. Reload before deleting.']);
        }

        return to_route('cms.knowledge.index');
    }
}
