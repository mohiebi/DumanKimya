import { Form, Head, Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    FileText,
    MessageCircleQuestion,
    NotebookText,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    destroy,
    index,
    store,
    update,
    embed,
    resolve,
} from '@/routes/cms/knowledge';

const kinds = {
    faq: { label: 'FAQ', icon: MessageCircleQuestion },
    note: { label: 'Note', icon: NotebookText },
    pdf: { label: 'PDF upload', icon: FileText },
    catalogue: { label: 'Catalogue', icon: BookOpen },
};
type Kind = keyof typeof kinds;
type Source = { id: number; title: string; kind: Kind; published: boolean };
type Entry = Source & {
    body: string;
    keywords: string | null;
    version: number;
};
type Props = {
    pending: number;
    indexed: number;
    questions: {
        total: number;
        data: {
            id: number;
            question: string;
            language: string;
            occurrences: number;
            last_seen: string;
        }[];
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    sources: Source[];
    selected: Entry | null;
    catalogues: Record<string, string>;
    uploadLimit: number;
    question: string;
    matches: { title: string; excerpt: string }[];
};

export default function KnowledgeBase({
    pending,
    indexed,
    questions,
    sources,
    selected,
    catalogues,
    uploadLimit,
    question,
    matches,
}: Props) {
    const [faq, setFaq] = useState<{ id: number; title: string } | null>(null);
    const [filter, setFilter] = useState('');
    const enabled = Boolean(usePage().props.salesAssistant);
    const visible = sources.filter((source) =>
        (source.title + ' ' + kinds[source.kind].label)
            .toLocaleLowerCase()
            .includes(filter.trim().toLocaleLowerCase()),
    );

    return (
        <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-8">
            <Head title="AI knowledge base" />
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black tracking-tight">
                        AI knowledge base
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {sources.filter((source) => source.published).length} of{' '}
                        {sources.length} sources published
                        {enabled
                            ? ' · Chat enabled'
                            : ' · Chat disabled until an API key is configured'}
                    </p>
                </div>
                <Button asChild className="font-bold">
                    <Link href={index()}>
                        <Plus />
                        New source
                    </Link>
                </Button>
            </header>
            <section className="rounded-lg border p-4">
                <h2 className="font-bold">Semantic search</h2>
                <p className="my-2 text-sm">
                    {indexed} indexed passages · {pending} pending
                </p>
                <p className="mb-3 text-sm text-muted-foreground">
                    Index published text after edits. Each batch sends up to 32
                    passages to OpenAI. Indexed sources participate in semantic
                    search alongside keyword results.
                </p>
                <Form {...embed.form()} options={{ preserveScroll: true }}>
                    {({ processing, errors }) => (
                        <>
                            <Button
                                disabled={!enabled || processing || !pending}
                            >
                                {processing ? 'Indexing…' : 'Index next batch'}
                            </Button>
                            {errors.index && <p role="alert">{errors.index}</p>}
                        </>
                    )}
                </Form>
            </section>
            <details
                open={questions.total > 0}
                className="rounded-lg border p-4"
            >
                <summary className="cursor-pointer font-bold">
                    Unanswered questions ({questions.total})
                </summary>
                <p className="my-3 text-sm text-muted-foreground">
                    AI summaries grouped by language and wording. Check for
                    personal details before creating a public FAQ. Resolve
                    removes the entry.
                </p>
                {questions.data.map((item) => (
                    <article
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 border-t py-3"
                    >
                        <div className="min-w-40 flex-1">
                            <p className="text-sm font-bold [overflow-wrap:anywhere]">
                                {item.question}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {item.language.toUpperCase()} · Asked{' '}
                                {item.occurrences} times · Last seen{' '}
                                {item.last_seen}
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setFaq({ id: item.id, title: item.question });
                                document
                                    .getElementById('knowledge-editor')
                                    ?.scrollIntoView();
                            }}
                        >
                            Draft FAQ
                        </Button>
                        <Form
                            {...resolve.form(item.id)}
                            onBefore={() =>
                                window.confirm(
                                    'Remove this question from the inbox?',
                                )
                            }
                        >
                            <Button variant="outline" type="submit">
                                Resolve
                            </Button>
                        </Form>
                    </article>
                ))}
                <div className="flex gap-4 text-sm underline">
                    {questions.prev_page_url && (
                        <Link href={questions.prev_page_url}>Previous</Link>
                    )}
                    {questions.next_page_url && (
                        <Link href={questions.next_page_url}>Next</Link>
                    )}
                </div>
            </details>
            <details
                open={Boolean(question)}
                className="rounded-lg border bg-secondary/40 p-4"
            >
                <summary className="cursor-pointer font-bold">
                    Test retrieval
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">
                    See up to four published passages for a new conversation.
                    When indexed, test questions are sent to OpenAI for semantic
                    matching.
                </p>
                <Form
                    {...index.form()}
                    options={{ preserveState: true }}
                    className="mt-3 flex flex-wrap gap-2"
                >
                    {selected && (
                        <input
                            type="hidden"
                            name="source"
                            value={selected.id}
                        />
                    )}
                    <Input
                        className="min-w-40 flex-1 bg-background"
                        name="q"
                        aria-label="Test question"
                        defaultValue={question}
                        required
                        maxLength={1200}
                        placeholder="Ask a sample customer question"
                    />
                    <Button type="submit" variant="outline">
                        <Search />
                        Search
                    </Button>
                </Form>
                {question && (
                    <p className="mt-4 text-sm font-bold">
                        {matches.length ? 'Results for ' : 'No matches for '}
                        {question}
                    </p>
                )}
                {matches.map((match, i) => (
                    <article
                        key={i}
                        className="mt-3 rounded-md border bg-background p-4 text-sm [overflow-wrap:anywhere]"
                    >
                        <h3 className="font-bold">{match.title}</h3>
                        <p className="mt-2 whitespace-pre-wrap">
                            {match.excerpt}
                        </p>
                    </article>
                ))}
            </details>
            <div className="grid items-start gap-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
                <aside className="rounded-lg border">
                    <div className="space-y-3 p-4">
                        <h2 className="font-bold">Sources</h2>
                        <Input
                            type="search"
                            aria-label="Filter sources"
                            placeholder="Filter by title or type"
                            value={filter}
                            onChange={(event) => setFilter(event.target.value)}
                        />
                    </div>
                    <nav
                        aria-label="Knowledge sources"
                        className="max-h-60 overflow-y-auto lg:max-h-[60vh]"
                    >
                        {visible.length === 0 && (
                            <p className="p-4 text-sm">No sources found.</p>
                        )}
                        {visible.map((source) => {
                            const Icon = kinds[source.kind].icon;
                            return (
                                <Link
                                    key={source.id}
                                    href={index({
                                        query: { source: source.id },
                                    })}
                                    aria-current={
                                        selected?.id === source.id
                                            ? 'page'
                                            : undefined
                                    }
                                    className="flex gap-3 border-t border-l-4 border-l-transparent p-4 text-sm hover:bg-secondary aria-[current=page]:border-l-brand-orange aria-[current=page]:bg-brand-orange/10"
                                >
                                    <Icon className="mt-0.5 size-4 shrink-0" />
                                    <div>
                                        <p className="font-bold [overflow-wrap:anywhere]">
                                            {source.title}
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {kinds[source.kind].label} ·{' '}
                                            {source.published
                                                ? 'Published'
                                                : 'Draft'}
                                        </p>
                                    </div>
                                </Link>
                            );
                        })}
                    </nav>
                </aside>
                <Editor
                    key={
                        faq
                            ? 'faq-' + faq.id
                            : selected
                              ? selected.id + '-' + selected.version
                              : 'new'
                    }
                    selected={faq ? null : selected}
                    initialTitle={faq?.title}
                    onSaved={() => setFaq(null)}
                    catalogues={catalogues}
                    uploadLimit={uploadLimit}
                />
            </div>
        </div>
    );
}

function Editor({
    initialTitle,
    onSaved,
    selected,
    catalogues,
    uploadLimit,
}: Pick<Props, 'selected' | 'catalogues' | 'uploadLimit'> & {
    initialTitle?: string;
    onSaved: () => void;
}) {
    const [kind, setKind] = useState<Kind>(selected?.kind ?? 'faq');
    const [title, setTitle] = useState(selected?.title ?? initialTitle ?? '');
    const importing = !selected && (kind === 'pdf' || kind === 'catalogue');
    return (
        <section
            id="knowledge-editor"
            className="min-w-0 rounded-lg border p-4 sm:p-6"
        >
            <h2 className="text-xl font-bold">
                {selected
                    ? kinds[kind].label +
                      (selected.published ? ' · Published' : ' · Draft')
                    : 'New source'}
            </h2>
            <Form
                {...(selected ? update.form(selected.id) : store.form())}
                onSuccess={() => {
                    onSaved();
                    toast.success(
                        selected ? 'Source updated' : 'Draft saved for review',
                    );
                }}
                className="mt-5 space-y-5"
            >
                {({ errors, processing, progress }) => (
                    <>
                        {selected ? (
                            <input
                                type="hidden"
                                name="version"
                                value={selected.version}
                            />
                        ) : (
                            <fieldset className="flex flex-wrap gap-2">
                                <legend className="sr-only">Source type</legend>
                                {(Object.keys(kinds) as Kind[]).map((value) => {
                                    const Icon = kinds[value].icon;
                                    return (
                                        <label
                                            key={value}
                                            className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm font-bold has-checked:bg-brand-charcoal has-checked:text-brand-white has-focus-visible:ring-2"
                                        >
                                            <input
                                                type="radio"
                                                name="kind"
                                                className="sr-only"
                                                checked={kind === value}
                                                value={value}
                                                onChange={() => {
                                                    setKind(value);
                                                    setTitle('');
                                                }}
                                            />
                                            <Icon className="size-4" />
                                            {kinds[value].label}
                                        </label>
                                    );
                                })}
                            </fieldset>
                        )}
                        {importing && (
                            <div className="space-y-2 rounded-md bg-secondary p-4 text-sm">
                                {kind === 'pdf' ? (
                                    <label className="block font-bold">
                                        PDF · up to {uploadLimit / 1048576} MB
                                        <Input
                                            type="file"
                                            name="pdf"
                                            className="mt-2 bg-background"
                                            accept=".pdf,application/pdf"
                                            required
                                            onChange={(event) => {
                                                const file =
                                                    event.target.files?.[0];
                                                event.target.setCustomValidity(
                                                    file &&
                                                        file.size > uploadLimit
                                                        ? 'Choose a PDF within the upload limit.'
                                                        : '',
                                                );
                                                setTitle(
                                                    file?.name.replace(
                                                        /\.pdf$/i,
                                                        '',
                                                    ) ?? '',
                                                );
                                            }}
                                        />
                                    </label>
                                ) : (
                                    <label className="block font-bold">
                                        Published catalogue
                                        <select
                                            className="mt-2 block w-full rounded-md border bg-background p-2"
                                            name="catalogue"
                                            defaultValue=""
                                            required
                                            onChange={(event) =>
                                                setTitle(
                                                    catalogues[
                                                        event.target.value
                                                    ] ?? '',
                                                )
                                            }
                                        >
                                            <option value="">
                                                Select a catalogue
                                            </option>
                                            {Object.entries(catalogues).map(
                                                ([asset, name]) => (
                                                    <option
                                                        key={asset}
                                                        value={asset}
                                                    >
                                                        {name}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                    </label>
                                )}
                                <label className="block font-bold">
                                    <input
                                        type="checkbox"
                                        name="ocr"
                                        value="1"
                                    />{' '}
                                    Use OCR for scans. Send the entire PDF to
                                    OpenAI for transcription (API charges
                                    apply). Verify all values before publishing.
                                </label>
                                <p>
                                    Only extracted text is saved as a draft.
                                    Imports are independent copies. Review the
                                    text and update it when the original
                                    changes.
                                </p>
                            </div>
                        )}
                        <label className="block text-sm font-bold">
                            {kind === 'faq' ? 'Question' : 'Source title'}
                            <Input
                                className="mt-2 font-normal"
                                required
                                name="title"
                                value={title}
                                onChange={(event) =>
                                    setTitle(event.target.value)
                                }
                                maxLength={255}
                            />
                        </label>
                        <label className="block text-sm font-bold">
                            Search keywords (optional)
                            <Input
                                name="keywords"
                                className="mt-2 font-normal"
                                defaultValue={selected?.keywords ?? ''}
                                maxLength={255}
                                placeholder="Add synonyms in English and Turkish"
                            />
                        </label>
                        {!importing && (
                            <label className="block text-sm font-bold">
                                {kind === 'faq' ? 'Answer' : 'Source text'}
                                <textarea
                                    className="mt-2 block w-full rounded-md border bg-background p-3 leading-relaxed font-normal"
                                    rows={kind === 'faq' ? 6 : 16}
                                    name="body"
                                    required
                                    maxLength={500000}
                                    defaultValue={selected?.body}
                                />
                            </label>
                        )}
                        {selected && (
                            <label className="block text-sm font-bold">
                                Visibility
                                <select
                                    name="published"
                                    defaultValue={
                                        selected.published ? '1' : '0'
                                    }
                                    className="mt-2 block w-full rounded-md border bg-background p-2 font-normal"
                                >
                                    <option value="0">
                                        Draft · excluded from chat
                                    </option>
                                    <option value="1">
                                        Published · available to customers
                                    </option>
                                </select>
                            </label>
                        )}
                        <p className="text-sm text-muted-foreground">
                            Only publish information approved for customers.
                            Relevant text and titles can be shared with OpenAI
                            and shown in replies.
                        </p>
                        {Object.entries(errors).map(([key, message]) => (
                            <p
                                role="alert"
                                key={key}
                                className="text-sm text-destructive"
                            >
                                {message}
                            </p>
                        ))}
                        <Button
                            disabled={processing}
                            type="submit"
                            className="font-bold"
                        >
                            {processing
                                ? progress
                                    ? 'Uploading ' + progress.percentage + '%'
                                    : 'Saving…'
                                : selected
                                  ? 'Save changes'
                                  : importing
                                    ? 'Extract and review'
                                    : 'Save draft'}
                        </Button>
                    </>
                )}
            </Form>
            {selected && (
                <Form
                    {...destroy.form(selected.id)}
                    className="mt-6 border-t pt-4"
                    onBefore={() =>
                        window.confirm(
                            'Delete this source and remove its passages from the assistant?',
                        )
                    }
                >
                    {({ processing, errors }) => (
                        <>
                            <input
                                type="hidden"
                                name="version"
                                value={selected.version}
                            />
                            <Button
                                type="submit"
                                variant="outline"
                                disabled={processing}
                            >
                                <Trash2 />
                                Delete source
                            </Button>
                            {errors.version && (
                                <p role="alert">{errors.version}</p>
                            )}
                        </>
                    )}
                </Form>
            )}
        </section>
    );
}
