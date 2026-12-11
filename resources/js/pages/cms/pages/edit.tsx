import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { AssetField } from '@/components/cms/asset-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    industryEntries,
    publishedIndustries,
    type Industry,
} from '@/data/industries';
import { productEntries } from '@/data/products';
import { CONTACT, LANGS, PATHS, type Lang, type PageKey } from '@/i18n/config';
import { DICT } from '@/i18n/dict';
import {
    readField,
    resolvePageField,
    type LocalizedFields,
    type PageContent,
    type PageEntry,
} from '@/i18n/use-lang';
import { preview, previewProduct, restore, store } from '@/routes/cms/pages';

type Fields = Record<string, [string, ...string[]]>;
const defaultEntries: Record<string, () => PageEntry[]> = {
    industries: industryEntries,
    products: productEntries,
};

type Props = {
    pageKey: string;
    definition: {
        title: string;
        fields: Fields;
        sharedFields?: Fields;
        entries?: { label: string; fields: Fields; sharedFields?: Fields };
        defaultItems?: PageEntry[];
    };
    revision: { id: number; content: string; published: boolean } | null;
    industryContent: PageContent | null;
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
    if (key === 'contact' && field === 'companyAddress') return CONTACT.address;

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

function EditorForm({
    pageKey,
    definition,
    revision,
    history,
    industryContent,
}: Props) {
    const saved: PageContent = revision ? JSON.parse(revision.content) : {};
    const editingMenu = pageKey === 'navigation';
    const fields = Object.entries(definition.fields);
    const [activeUploads, setActiveUploads] = useState(0);
    const savedItems =
        saved.items ??
        definition.defaultItems ??
        defaultEntries[pageKey]?.() ??
        [];
    const industries = publishedIndustries(industryContent ?? undefined);
    const sharedDefaults: LocalizedFields =
        pageKey === 'contact'
            ? {
                  companyName: CONTACT.companyName,
                  taxNumber: CONTACT.taxNumber,
                  email: CONTACT.email,
              }
            : {};

    function initialFields(lang: Lang): LocalizedFields {
        return Object.fromEntries(
            fields.map(([field]) => [
                field,
                saved[lang] && Object.hasOwn(saved[lang], field)
                    ? (resolvePageField(
                          pageKey,
                          lang,
                          field,
                          saved[lang][field],
                      ) ?? '')
                    : defaultValue(pageKey, field, lang),
            ]),
        );
    }

    const form = useForm({
        base_revision: revision?.id ?? null,
        content: {
            en: initialFields('en'),
            tr: initialFields('tr'),
            ...(definition.sharedFields
                ? { shared: { ...sharedDefaults, ...saved.shared } }
                : {}),
            ...(definition.entries
                ? {
                      items: savedItems,
                  }
                : {}),
        },
        publish: false,
    });

    function renderFields(
        fields: Fields,
        path: string,
        values: LocalizedFields,
        onChange: (field: string, value: string) => void,
    ) {
        return Object.entries(fields).map(([field, fieldDefinition]) => (
            <EditorField
                key={field}
                page={pageKey}
                industries={industries}
                definition={fieldDefinition}
                value={values[field] ?? ''}
                error={
                    form.errors[
                        `content.${path}.${field}` as keyof typeof form.errors
                    ]
                }
                onChange={(value) => onChange(field, value)}
                onBusyChange={(busy) =>
                    setActiveUploads((count) => count + (busy ? 1 : -1))
                }
            />
        ));
    }

    function renderSection(section: Lang | 'shared', fields: Fields) {
        return renderFields(
            fields,
            section,
            form.data.content[section] ?? {},
            (field, value) => {
                form.setData((current) => ({
                    ...current,
                    content: {
                        ...current.content,
                        [section]: {
                            ...current.content[section],
                            [field]: value,
                        },
                    },
                }));
            },
        );
    }

    function updateItems(update: (items: PageEntry[]) => PageEntry[]) {
        form.setData((current) => ({
            ...current,
            content: {
                ...current.content,
                items: update(current.content.items ?? []),
            },
        }));
    }

    function moveItem(index: number, offset: number) {
        updateItems((items) => {
            const ordered = [...items];
            const destination = index + offset;
            [ordered[index], ordered[destination]] = [
                ordered[destination],
                ordered[index],
            ];
            return ordered;
        });
    }

    const busy = form.processing || activeUploads > 0;

    function save(publish: boolean) {
        if (busy) return;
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
                              : editingMenu
                                ? 'Default menu'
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
                {fields.length > 0 && (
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
                                {renderSection(lang, definition.fields)}
                            </fieldset>
                        ))}
                    </div>
                )}
                {definition.sharedFields && (
                    <fieldset className="grid gap-4 rounded-lg border p-4 sm:p-5 md:grid-cols-2">
                        <legend className="px-2 font-bold">
                            Shared by both languages
                        </legend>
                        {renderSection('shared', definition.sharedFields)}
                    </fieldset>
                )}
                {definition.entries && form.data.content.items && (
                    <section className="space-y-4">
                        <h2 className="text-lg font-bold">
                            {editingMenu
                                ? 'Menu links'
                                : `${definition.entries.label} entries`}
                        </h2>
                        {editingMenu && (
                            <p className="text-sm text-muted-foreground">
                                Links appear in this order in the public header.
                                Choose a site page or enter a custom link for
                                each language. Leave a site page’s label blank
                                to use its usual name.
                            </p>
                        )}
                        {pageKey === 'articles' && (
                            <p className="text-sm text-muted-foreground">
                                The first article is featured on the website.
                            </p>
                        )}
                        {form.errors['content.items'] && (
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {form.errors['content.items']}
                            </p>
                        )}
                        {form.data.content.items.map((item, index, items) => {
                            const { label, fields, sharedFields } =
                                definition.entries!;
                            const localizedFields =
                                editingMenu &&
                                item.shared?.destination !== 'custom'
                                    ? { label: fields.label }
                                    : fields;
                            function entryFields(
                                section: Lang | 'shared',
                                fields: Fields,
                            ) {
                                return renderFields(
                                    fields,
                                    `items.${index}.${section}`,
                                    item[section] ?? {},
                                    (field, value) => {
                                        updateItems((current) =>
                                            current.map((entry) =>
                                                entry.id === item.id
                                                    ? {
                                                          ...entry,
                                                          [section]: {
                                                              ...entry[section],
                                                              [field]: value,
                                                          },
                                                      }
                                                    : entry,
                                            ),
                                        );
                                    },
                                );
                            }
                            const shared = sharedFields && (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {entryFields('shared', sharedFields)}
                                </div>
                            );
                            return (
                                <fieldset
                                    key={item.id}
                                    className="min-w-0 space-y-3 rounded-lg border p-4 sm:p-5"
                                >
                                    <legend className="px-2 font-bold">
                                        {label} {index + 1}
                                    </legend>
                                    <div className="flex flex-wrap gap-2">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            disabled={index === 0}
                                            onClick={() => moveItem(index, -1)}
                                        >
                                            Move up
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            disabled={
                                                index === items.length - 1
                                            }
                                            onClick={() => moveItem(index, 1)}
                                        >
                                            Move down
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            disabled={activeUploads > 0}
                                            onClick={() =>
                                                updateItems((current) =>
                                                    current.filter(
                                                        (entry) =>
                                                            entry.id !==
                                                            item.id,
                                                    ),
                                                )
                                            }
                                        >
                                            Remove
                                        </Button>
                                        {pageKey === 'products' &&
                                            savedItems.some(
                                                ({ id }) => id === item.id,
                                            ) &&
                                            LANGS.map((lang) => (
                                                <Button
                                                    key={lang}
                                                    asChild
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    <a
                                                        href={previewProduct.url(
                                                            [item.id, lang],
                                                        )}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                    >
                                                        {lang === 'en'
                                                            ? 'Preview English'
                                                            : 'Preview Türkçe'}
                                                    </a>
                                                </Button>
                                            ))}
                                    </div>
                                    {editingMenu && shared}
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {LANGS.map((lang) => (
                                            <fieldset
                                                key={lang}
                                                lang={lang}
                                                className="min-w-0 space-y-3 rounded-md border p-3"
                                            >
                                                <legend className="px-2 font-bold">
                                                    {lang === 'en'
                                                        ? 'English'
                                                        : 'Türkçe'}
                                                </legend>
                                                {entryFields(
                                                    lang,
                                                    localizedFields,
                                                )}
                                            </fieldset>
                                        ))}
                                    </div>
                                    {!editingMenu && shared}
                                </fieldset>
                            );
                        })}
                        <Button
                            type="button"
                            variant="outline"
                            disabled={
                                form.data.content.items.length >=
                                (pageKey === 'articles' ? 100 : 50)
                            }
                            onClick={() => {
                                const id = Array.from(
                                    crypto.getRandomValues(new Uint8Array(16)),
                                    (byte) =>
                                        byte.toString(16).padStart(2, '0'),
                                ).join('');
                                updateItems((items) => [
                                    ...items,
                                    { id, en: {}, tr: {} },
                                ]);
                            }}
                        >
                            Add {definition.entries.label.toLowerCase()}
                        </Button>
                    </section>
                )}
                <div className="flex flex-wrap gap-3">
                    <Button type="submit" variant="outline" disabled={busy}>
                        Save draft
                    </Button>
                    <Button
                        type="button"
                        disabled={busy}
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

function EditorField({
    page,
    industries,
    definition: [label, ...options],
    value,
    error,
    onChange,
    onBusyChange,
}: {
    page: string;
    industries: Industry[];
    definition: Fields[string];
    value: string;
    error?: string;
    onChange: (value: string) => void;
    onBusyChange: (busy: boolean) => void;
}) {
    const attributes = {
        value,
        'aria-invalid': Boolean(error),
        onChange: (
            event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
        ) => onChange(event.target.value),
    };

    const kind = options.includes('image')
        ? 'image'
        : options.includes('pdf')
          ? 'pdf'
          : null;
    if (kind) {
        return (
            <div className="space-y-2">
                <AssetField
                    {...{ page, kind, label, value, onChange, onBusyChange }}
                />
                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}
            </div>
        );
    }

    if (options.includes('industries')) {
        const selected = value ? value.split(',') : [];
        const choices = [
            ...industries.map(({ id, name }) => ({ id, label: name.en })),
            ...selected
                .filter((id) => !industries.some((item) => item.id === id))
                .map((id) => ({ id, label: `${id} (unpublished)` })),
        ];
        return (
            <fieldset className="space-y-2">
                <legend className="font-bold">{label}</legend>
                {choices.map(({ id, label }) => (
                    <label className="flex items-center gap-2 text-sm" key={id}>
                        <input
                            type="checkbox"
                            className="size-4 accent-primary"
                            checked={selected.includes(id)}
                            onChange={({ target }) =>
                                onChange(
                                    (target.checked
                                        ? [...selected, id]
                                        : selected.filter((item) => item !== id)
                                    ).join(','),
                                )
                            }
                        />
                        {label}
                    </label>
                ))}
                {error && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}
            </fieldset>
        );
    }

    return (
        <label className="block space-y-1">
            <span className="font-bold" lang="en">
                {label}
            </span>
            {options.includes('menu-destination') ? (
                <select
                    value={value}
                    aria-invalid={Boolean(error)}
                    onChange={(event) => onChange(event.target.value)}
                    className="block min-h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-ring"
                >
                    <option value="">Choose a destination</option>
                    {(Object.keys(PATHS) as PageKey[]).map((page) => (
                        <option key={page} value={page}>
                            {DICT.en.nav[page]}
                        </option>
                    ))}
                    <option value="custom">Custom link</option>
                </select>
            ) : options.includes('long') ? (
                <textarea
                    {...attributes}
                    rows={options.includes('paragraphs') ? 8 : 3}
                    className="block w-full rounded-md border border-input bg-background p-2 text-sm focus-visible:outline-ring"
                />
            ) : (
                <Input {...attributes} />
            )}
            {options.includes('paragraphs') && (
                <span className="text-sm text-muted-foreground" lang="en">
                    Separate paragraphs with a blank line.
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
}
