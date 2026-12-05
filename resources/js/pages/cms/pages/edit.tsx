import { Head, Link, useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LANGS, type Lang, type PageKey } from '@/i18n/config';
import { DICT } from '@/i18n/dict';
import {
    readField,
    type LocalizedFields,
    type PageContent,
} from '@/i18n/use-lang';
import { preview, restore, store } from '@/routes/cms/pages';

type Props = {
    pageKey: string;
    definition: {
        title: string;
        fields: Record<string, [string, ...string[]]>;
    };
    revision: { id: number; content: string; published: boolean } | null;
    history: {
        id: number;
        author: string | null;
        published: boolean;
        created_at: string;
    }[];
};

function defaultValue(page: string, field: string, lang: Lang): string {
    const dict = DICT[lang];
    if (!Object.hasOwn(dict.meta, page)) return '';

    const key = page as PageKey;
    if (field === 'seoTitle') return dict.meta[key].title;
    if (field === 'seoDescription') return dict.meta[key].description;

    const value = readField(dict[key], field);
    if (Array.isArray(value)) return value.join('\n\n');
    return typeof value === 'string' ? value : '';
}

export default function PageEditor(props: Props) {
    return (
        <EditorForm
            key={`${props.pageKey}:${props.revision?.id ?? 'new'}`}
            {...props}
        />
    );
}

function EditorForm({ pageKey, definition, revision, history }: Props) {
    const saved: PageContent = revision ? JSON.parse(revision.content) : {};
    const fields = Object.entries(definition.fields);

    function initialFields(lang: Lang): LocalizedFields {
        return Object.fromEntries(
            fields.map(([field]) => [
                field,
                saved[lang] && Object.hasOwn(saved[lang], field)
                    ? (saved[lang][field] ?? '')
                    : defaultValue(pageKey, field, lang),
            ]),
        );
    }

    const form = useForm({
        base_revision: revision?.id ?? null,
        content: { en: initialFields('en'), tr: initialFields('tr') },
        publish: false,
    });

    function save(publish: boolean) {
        form.transform((data) => ({ ...data, publish }));
        form.post(store.url(pageKey), { preserveScroll: true });
    }

    return (
        <div className="w-full min-w-0 space-y-6 p-4 sm:p-6">
            <Head title={definition.title} />
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">{definition.title}</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {revision?.published
                            ? 'Published'
                            : revision
                              ? 'Draft'
                              : 'Editing existing website copy'}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button asChild variant="outline">
                        <a
                            href={preview.url([pageKey, 'en'])}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Preview English
                        </a>
                    </Button>
                    <Button asChild variant="outline">
                        <a
                            href={preview.url([pageKey, 'tr'])}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Preview Türkçe
                        </a>
                    </Button>
                </div>
            </div>
            {form.errors.base_revision && (
                <p role="alert" className="text-destructive">
                    {form.errors.base_revision}
                </p>
            )}
            <form
                className="space-y-6"
                onSubmit={(event) => {
                    event.preventDefault();
                    save(false);
                }}
            >
                <div className="grid gap-4 md:grid-cols-2">
                    {LANGS.map((lang) => (
                        <fieldset
                            key={lang}
                            lang={lang}
                            className="min-w-0 space-y-4 rounded-lg border p-4 sm:p-5"
                        >
                            <legend className="px-2 font-bold">
                                {lang === 'en' ? 'English' : 'Türkçe'}
                            </legend>
                            {fields.map(([field, [label, ...options]]) => {
                                const error =
                                    form.errors[`content.${lang}.${field}`];
                                const attributes = {
                                    value: form.data.content[lang][field] ?? '',
                                    'aria-invalid': Boolean(error),
                                    onChange: (
                                        event: React.ChangeEvent<
                                            | HTMLInputElement
                                            | HTMLTextAreaElement
                                        >,
                                    ) =>
                                        form.setData('content', {
                                            ...form.data.content,
                                            [lang]: {
                                                ...form.data.content[lang],
                                                [field]: event.target.value,
                                            },
                                        }),
                                };
                                return (
                                    <label
                                        key={field}
                                        className="block space-y-1"
                                    >
                                        <span className="font-bold" lang="en">
                                            {label}
                                        </span>
                                        {options.includes('long') ? (
                                            <textarea
                                                {...attributes}
                                                rows={
                                                    options.includes(
                                                        'paragraphs',
                                                    )
                                                        ? 8
                                                        : 3
                                                }
                                                className="block w-full rounded-md border border-input bg-background p-2 text-sm focus-visible:outline-ring"
                                            />
                                        ) : (
                                            <Input {...attributes} />
                                        )}
                                        {options.includes('paragraphs') && (
                                            <span
                                                className="text-sm text-muted-foreground"
                                                lang="en"
                                            >
                                                Separate paragraphs with a blank
                                                line.
                                            </span>
                                        )}
                                        {error && (
                                            <span
                                                role="alert"
                                                className="block text-sm text-destructive"
                                                lang="en"
                                            >
                                                {error}
                                            </span>
                                        )}
                                    </label>
                                );
                            })}
                        </fieldset>
                    ))}
                </div>
                <div className="flex flex-wrap gap-3">
                    <Button
                        type="submit"
                        variant="outline"
                        disabled={form.processing}
                    >
                        Save draft
                    </Button>
                    <Button
                        type="button"
                        disabled={form.processing}
                        onClick={() => save(true)}
                    >
                        Publish both languages
                    </Button>
                </div>
            </form>
            {history.length > 0 && (
                <section className="space-y-3">
                    <h2 className="text-lg font-bold">Revision history</h2>
                    <ul className="divide-y rounded-lg border">
                        {history.map((item) => (
                            <li
                                key={item.id}
                                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                            >
                                <span>
                                    {item.created_at} ·{' '}
                                    {item.author ?? 'Unknown author'}
                                    {item.published ? ' · Live' : ''}
                                </span>
                                {item.id !== revision?.id && (
                                    <Button asChild variant="outline" size="sm">
                                        <Link
                                            href={restore.url([
                                                pageKey,
                                                item.id,
                                            ])}
                                            method="post"
                                            as="button"
                                            data={{
                                                base_revision: revision?.id,
                                            }}
                                            preserveScroll
                                            onError={(errors) =>
                                                form.setError(
                                                    'base_revision',
                                                    errors.base_revision,
                                                )
                                            }
                                            onBefore={() =>
                                                !form.isDirty ||
                                                window.confirm(
                                                    'Replace unsaved changes and restore this revision as a draft?',
                                                )
                                            }
                                        >
                                            Restore as draft
                                        </Link>
                                    </Button>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
