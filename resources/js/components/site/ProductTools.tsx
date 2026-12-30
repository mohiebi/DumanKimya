import { usePage } from '@inertiajs/react';
import { Files, ListPlus, Search, X } from 'lucide-react';
import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { publishedIndustries } from '@/data/industries';
import { productPath, type Product } from '@/data/products';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { catalogueDownload as downloadEn } from '@/routes/site/en';
import { catalogueDownload as downloadTr } from '@/routes/site/tr';
import { show } from '@/routes/site/media';
import { QuoteForm } from './QuoteForm';

export type InquiryItem = {
    id: string;
    quantity: string;
    unit: string;
    packaging: string;
};
type Tool = 'finder' | 'documents' | 'inquiry';
const key = 'duman.inquiry.v1';
const tools = createContext<{
    items: InquiryItem[];
    add: (id: string) => void;
    open: (tool: Tool) => void;
    clear: () => void;
}>({ items: [], add: () => {}, open: () => {}, clear: () => {} });
export const useProductTools = () => useContext(tools);
const button =
    'inline-flex min-h-10 items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-bold disabled:opacity-50';
const field =
    'w-full min-w-0 rounded-md border border-brand-charcoal/40 bg-brand-white p-2 text-sm text-brand-charcoal';
const types = ['sds', 'tds', 'coa'] as const;

export function AddProduct({ id }: { id: string }) {
    const { items, add, open } = useProductTools();
    const { lang, preview } = useLang();
    if (preview) return null;
    const added = items.some((item) => item.id === id);
    const full = !added && items.length >= 6;
    return (
        <button
            type="button"
            className={button + ' bg-brand-charcoal text-brand-white'}
            disabled={full}
            onClick={() => (added ? open('inquiry') : add(id))}
        >
            <ListPlus size={16} />
            {full
                ? lang === 'tr'
                    ? 'Liste dolu'
                    : 'List full'
                : added
                  ? lang === 'tr'
                      ? 'Listede ✓'
                      : 'In list ✓'
                  : lang === 'tr'
                    ? 'Listeye ekle'
                    : 'Add to inquiry'}
        </button>
    );
}

export function ProductLinks({ product }: { product: Product }) {
    const { lang } = useLang();
    return (
        <div className="flex flex-wrap items-center gap-2">
            <a
                className="font-bold underline"
                href={productPath(lang, product)}
            >
                {product.name[lang]}
            </a>
            {types.map(
                (type) =>
                    product.documents[type] && (
                        <a
                            className={button}
                            key={type}
                            href={product.documents[type] ?? undefined}
                            download
                        >
                            {type.toUpperCase()} ↓
                        </a>
                    ),
            )}
            <AddProduct id={product.id} />
        </div>
    );
}

export function ProductTools({ children }: { children: ReactNode }) {
    const { lang, catalog, pages, preview, d } = useLang();
    const enabled = Boolean(usePage().props.salesAssistant);
    const { documentCatalogues } = usePage<{
        documentCatalogues: {
            id: string;
            en: string | null;
            tr: string | null;
        }[];
    }>().props;
    const tr = lang === 'tr';
    const dialog = useRef<HTMLDialogElement>(null);
    const [mode, setMode] = useState<Tool>('finder');
    const [search, setSearch] = useState('');
    const [industry, setIndustry] = useState('');
    const [grade, setGrade] = useState('');
    const [compare, setCompare] = useState<string[]>([]);
    const [doc, setDoc] = useState('');
    const [checkout, setCheckout] = useState(false);
    const [saved, setSaved] = useState<InquiryItem[]>([]);
    useEffect(() => {
        try {
            const rows = JSON.parse(sessionStorage.getItem(key) ?? '[]');
            if (Array.isArray(rows))
                setSaved(
                    rows
                        .filter(
                            (row) =>
                                row &&
                                typeof row.id === 'string' &&
                                typeof row.quantity === 'string' &&
                                typeof row.packaging === 'string' &&
                                ['kg', 'tonne'].includes(row.unit),
                        )
                        .slice(0, 6),
                );
        } catch {
            /* Storage may be disabled. */
        }
    }, []);
    const items = saved.filter((row) => catalog.some((p) => p.id === row.id));
    function save(next: InquiryItem[]) {
        setSaved(next);
        try {
            sessionStorage.setItem(key, JSON.stringify(next));
        } catch {
            /* Keep the list in memory. */
        }
    }
    function update(id: string, patch: Partial<InquiryItem>) {
        save(items.map((row) => (row.id === id ? { ...row, ...patch } : row)));
    }
    function open(tool: Tool) {
        setCheckout(false);
        setMode(tool);
        dialog.current?.showModal();
    }
    function add(id: string) {
        if (items.length < 6 && !items.some((row) => row.id === id))
            save([
                ...items,
                { id, quantity: '', unit: 'tonne', packaging: '' },
            ]);
    }
    const copy = pages.products?.[lang];
    const labels = {
        finder: copy?.finderLabel || (tr ? 'Ürün bul' : 'Product finder'),
        documents:
            copy?.documentsLabel || (tr ? 'Belge merkezi' : 'Document center'),
        inquiry: copy?.inquiryLabel || (tr ? 'Teklif listesi' : 'Inquiry list'),
    };
    const icons = { finder: Search, documents: Files, inquiry: ListPlus };
    const normalize = (text: string) =>
        text.toLocaleLowerCase(lang).normalize('NFD').replace(/\p{M}/gu, '');
    const library = [
        ...documentCatalogues
            .filter((row) => row[lang])
            .map((row) => ({
                kind: 'catalogue',
                title: row[lang] ?? '',
                url: (tr ? downloadTr : downloadEn).url(row.id),
            })),
        ...(pages.certificates?.items ?? []).flatMap((entry) =>
            entry.shared?.pdf
                ? [
                      {
                          kind: 'certificate',
                          title: [
                              entry[lang].title,
                              entry.shared.issuer,
                              entry.shared.validUntil,
                          ]
                              .filter(Boolean)
                              .join(' · '),
                          url: show.url(['certificates', entry.shared.pdf]),
                      },
                  ]
                : [],
        ),
    ].filter(
        (row) =>
            (!doc || row.kind === doc) &&
            normalize(row.title).includes(normalize(search.trim())),
    );
    const filtered = catalog.filter((p) => {
        const text = normalize(
            [
                p.name[lang],
                p.formula,
                p.specs.cas,
                p.summary[lang],
                p.finderKeywords[lang],
                ...p.applications[lang],
                p.specs.grade[lang],
                p.specs.packaging[lang],
            ].join(' '),
        );
        return (
            normalize(search)
                .trim()
                .split(/\s+/)
                .every((word) => text.includes(word)) &&
            (mode === 'documents'
                ? !doc ||
                  types.some((type) => type === doc && p.documents[type])
                : (!industry || p.industries.includes(industry)) &&
                  (!grade || p.specs.grade[lang] === grade))
        );
    });
    function ask(message: string) {
        dialog.current?.close();
        window.dispatchEvent(new CustomEvent('duman:ask', { detail: message }));
    }
    const tabs = (
        <div className="flex flex-wrap justify-center gap-2 py-2">
            {(['finder', 'documents', 'inquiry'] as const).map((tool) => {
                const Icon = icons[tool];
                return (
                    <button
                        key={tool}
                        type="button"
                        onClick={() => open(tool)}
                        className={
                            button +
                            ' border-brand-charcoal/20 hover:border-brand-orange'
                        }
                    >
                        <Icon size={16} />
                        {labels[tool]}
                        {tool === 'inquiry' ? ' (' + items.length + ')' : ''}
                    </button>
                );
            })}
        </div>
    );
    if (preview) return children;
    return (
        <tools.Provider value={{ items, add, open, clear: () => save([]) }}>
            <nav
                aria-label={tr ? 'Ürün araçları' : 'Product tools'}
                className="bg-brand-white text-brand-charcoal"
            >
                {tabs}
            </nav>
            {children}
            <dialog
                ref={dialog}
                aria-label={labels[mode]}
                className="m-auto max-h-[90dvh] w-[min(95vw,56rem)] overflow-y-auto rounded-xl bg-brand-white p-4 text-brand-charcoal backdrop:bg-black/50 sm:p-7"
            >
                <div className="flex items-center justify-between border-b-4 border-brand-orange pb-3">
                    <h2 className="text-2xl font-black">{labels[mode]}</h2>
                    <button
                        aria-label={tr ? 'Kapat' : 'Close'}
                        onClick={() => dialog.current?.close()}
                    >
                        <X />
                    </button>
                </div>
                {!checkout && tabs}
                {checkout ? (
                    <>
                        <button
                            className={button}
                            onClick={() => setCheckout(false)}
                        >
                            ← {labels.inquiry}
                        </button>
                        <QuoteForm inquiry={items} onSent={() => save([])} />
                    </>
                ) : mode === 'inquiry' ? (
                    <>
                        {!items.length && (
                            <p className="py-6">
                                {tr
                                    ? 'Ürün bul bölümünden en fazla 6 ürün ekleyin.'
                                    : 'Use Product finder to add up to six materials.'}
                            </p>
                        )}
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                setCheckout(true);
                            }}
                        >
                            {items.map((row) => (
                                <fieldset
                                    key={row.id}
                                    className="my-4 grid gap-2 border-t pt-3 sm:grid-cols-4"
                                >
                                    <legend className="font-bold">
                                        {
                                            catalog.find((p) => p.id === row.id)
                                                ?.name[lang]
                                        }
                                    </legend>
                                    <label>
                                        {d.form.quantity}
                                        <input
                                            className={field}
                                            inputMode="decimal"
                                            maxLength={20}
                                            pattern="(?!0+([.,]0+)?$)[0-9]+([.,][0-9]+)?"
                                            value={row.quantity}
                                            onChange={(e) =>
                                                update(row.id, {
                                                    quantity: e.target.value,
                                                })
                                            }
                                        />
                                    </label>
                                    <label>
                                        {d.form.unit}
                                        <select
                                            className={field}
                                            value={row.unit}
                                            onChange={(e) =>
                                                update(row.id, {
                                                    unit: e.target.value,
                                                })
                                            }
                                        >
                                            <option value="tonne">
                                                {d.form.tonne}
                                            </option>
                                            <option value="kg">
                                                {d.form.kg}
                                            </option>
                                        </select>
                                    </label>
                                    <label>
                                        {tr ? 'Ambalaj' : 'Packaging'}
                                        <input
                                            className={field}
                                            maxLength={150}
                                            value={row.packaging}
                                            onChange={(e) =>
                                                update(row.id, {
                                                    packaging: e.target.value,
                                                })
                                            }
                                        />
                                    </label>
                                    <button
                                        type="button"
                                        className="underline"
                                        onClick={() =>
                                            save(
                                                items.filter(
                                                    (i) => i.id !== row.id,
                                                ),
                                            )
                                        }
                                    >
                                        {tr ? 'Kaldır' : 'Remove'}
                                    </button>
                                </fieldset>
                            ))}
                            {items.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        className={
                                            button +
                                            ' bg-brand-charcoal text-brand-white'
                                        }
                                    >
                                        {d.contact.formTitle} →
                                    </button>
                                    {enabled && (
                                        <button
                                            type="button"
                                            className={button}
                                            onClick={() =>
                                                ask(
                                                    (tr
                                                        ? 'Teklif istiyorum: '
                                                        : 'Request a quote for ') +
                                                        items
                                                            .map((row) =>
                                                                [
                                                                    catalog.find(
                                                                        (p) =>
                                                                            p.id ===
                                                                            row.id,
                                                                    )?.name[
                                                                        lang
                                                                    ],
                                                                    row.quantity &&
                                                                        row.quantity +
                                                                            ' ' +
                                                                            row.unit,
                                                                    row.packaging,
                                                                ]
                                                                    .filter(
                                                                        Boolean,
                                                                    )
                                                                    .join(
                                                                        ' · ',
                                                                    ),
                                                            )
                                                            .join('; '),
                                                )
                                            }
                                        >
                                            {tr
                                                ? 'Asistana sor'
                                                : 'Ask assistant'}
                                        </button>
                                    )}
                                </div>
                            )}
                        </form>
                    </>
                ) : (
                    <>
                        <div className="grid gap-3 py-4 sm:grid-cols-3">
                            <input
                                type="search"
                                className={field}
                                aria-label={labels.finder}
                                placeholder={
                                    tr
                                        ? 'Ürün, CAS veya kullanım'
                                        : 'Material, CAS or application'
                                }
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            {mode === 'finder' ? (
                                <>
                                    <select
                                        className={field}
                                        aria-label={d.nav.industries}
                                        value={industry}
                                        onChange={(e) =>
                                            setIndustry(e.target.value)
                                        }
                                    >
                                        <option value="">
                                            {d.nav.industries}
                                        </option>
                                        {publishedIndustries(
                                            pages.industries,
                                        ).map((i) => (
                                            <option key={i.id} value={i.id}>
                                                {i.name[lang]}
                                            </option>
                                        ))}
                                    </select>
                                    <select
                                        className={field}
                                        aria-label={tr ? 'Kalite' : 'Grade'}
                                        value={grade}
                                        onChange={(e) =>
                                            setGrade(e.target.value)
                                        }
                                    >
                                        <option value="">
                                            {tr
                                                ? 'Tüm kaliteler'
                                                : 'All grades'}
                                        </option>
                                        {[
                                            ...new Set(
                                                catalog.map(
                                                    (p) => p.specs.grade[lang],
                                                ),
                                            ),
                                        ].map(
                                            (g) =>
                                                g && (
                                                    <option key={g}>{g}</option>
                                                ),
                                        )}
                                    </select>
                                </>
                            ) : (
                                <>
                                    <select
                                        className={field}
                                        aria-label={labels.documents}
                                        value={doc}
                                        onChange={(e) => setDoc(e.target.value)}
                                    >
                                        <option value="">
                                            {tr
                                                ? 'Tüm belgeler'
                                                : 'All documents'}
                                        </option>
                                        {types.map((t) => (
                                            <option value={t} key={t}>
                                                {t.toUpperCase()}
                                            </option>
                                        ))}
                                        <option value="catalogue">
                                            {d.nav.catalogues}
                                        </option>
                                        <option value="certificate">
                                            {d.nav.certificates}
                                        </option>
                                    </select>
                                    <div className="flex flex-wrap gap-3 underline">
                                        <a href={PATHS.catalogues[lang]}>
                                            {d.nav.catalogues}
                                        </a>
                                        <a href={PATHS.certificates[lang]}>
                                            {d.nav.certificates}
                                        </a>
                                    </div>
                                </>
                            )}
                        </div>
                        {enabled && (
                            <button
                                className={button}
                                onClick={() =>
                                    ask(
                                        [
                                            labels[mode],
                                            search,
                                            mode === 'finder'
                                                ? publishedIndustries(
                                                      pages.industries,
                                                  ).find(
                                                      (i) => i.id === industry,
                                                  )?.name[lang]
                                                : doc,
                                            mode === 'finder' ? grade : '',
                                        ]
                                            .filter(Boolean)
                                            .join(' · '),
                                    )
                                }
                            >
                                {tr ? 'Asistana sor' : 'Ask assistant'}
                            </button>
                        )}
                        {mode === 'documents' &&
                            library.map((row) => (
                                <a
                                    key={row.url}
                                    href={row.url}
                                    download
                                    className="mt-4 flex items-center justify-between gap-3 border-t py-4 font-bold"
                                >
                                    <span>{row.title}</span>
                                    <span className="text-brand-rust">
                                        PDF ↓
                                    </span>
                                </a>
                            ))}
                        {!filtered.length &&
                            (mode === 'finder' || !library.length) && (
                                <p className="py-6">
                                    {tr
                                        ? 'Eşleşme bulunamadı.'
                                        : 'No matches. Try another filter.'}
                                </p>
                            )}
                        {mode === 'finder' && compare.length >= 2 && (
                            <div className="mt-4 overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <caption className="mb-2 text-left font-bold">
                                        {tr
                                            ? 'Ürün karşılaştırması'
                                            : 'Product comparison'}
                                    </caption>
                                    <thead className="bg-brand-charcoal text-brand-white">
                                        <tr>
                                            {[
                                                d.nav.products,
                                                d.products.grade,
                                                d.products.packaging,
                                                'CAS',
                                            ].map((label) => (
                                                <th key={label} className="p-3">
                                                    {label}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {catalog
                                            .filter((p) =>
                                                compare.includes(p.id),
                                            )
                                            .map((p) => (
                                                <tr
                                                    key={p.id}
                                                    className="border-b"
                                                >
                                                    <th className="p-3">
                                                        {p.name[lang]}
                                                    </th>
                                                    <td className="p-3">
                                                        {p.specs.grade[lang] ||
                                                            '—'}
                                                    </td>
                                                    <td className="p-3">
                                                        {p.specs.packaging[
                                                            lang
                                                        ] || '—'}
                                                    </td>
                                                    <td className="p-3">
                                                        {p.specs.cas || '—'}
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                                <button
                                    className="mt-2 text-sm underline"
                                    onClick={() => setCompare([])}
                                >
                                    {tr ? 'Temizle' : 'Clear comparison'}
                                </button>
                            </div>
                        )}
                        {filtered.map((p) => (
                            <article
                                key={p.id}
                                className="mt-4 space-y-3 border-t py-4"
                            >
                                <ProductLinks product={p} />
                                {mode === 'finder' && (
                                    <label className="flex items-center gap-2 text-sm">
                                        <input
                                            type="checkbox"
                                            checked={compare.includes(p.id)}
                                            onChange={(event) =>
                                                setCompare(
                                                    event.target.checked
                                                        ? [...compare, p.id]
                                                        : compare.filter(
                                                              (id) =>
                                                                  id !== p.id,
                                                          ),
                                                )
                                            }
                                        />
                                        {tr ? 'Karşılaştır' : 'Compare'}
                                    </label>
                                )}
                                {mode === 'finder' ? (
                                    <p className="text-sm">
                                        {[
                                            p.summary[lang],
                                            p.specs.grade[lang],
                                            p.specs.packaging[lang],
                                        ]
                                            .filter(Boolean)
                                            .join(' · ')}
                                    </p>
                                ) : (
                                    <>
                                        <p className="text-sm">
                                            {types.some((t) => p.documents[t])
                                                ? p.documentVersion
                                                : tr
                                                  ? 'Belgeler talep üzerine.'
                                                  : 'Documents available on request.'}
                                        </p>
                                        {enabled && (
                                            <button
                                                className="text-sm font-bold underline"
                                                onClick={() =>
                                                    ask(
                                                        (tr
                                                            ? 'Belge talebi: '
                                                            : 'Request documents for ') +
                                                            p.name[lang] +
                                                            ' ' +
                                                            doc.toUpperCase(),
                                                    )
                                                }
                                            >
                                                {tr
                                                    ? 'Belge talep et'
                                                    : 'Request documents'}
                                            </button>
                                        )}
                                    </>
                                )}
                            </article>
                        ))}
                    </>
                )}
            </dialog>
        </tools.Provider>
    );
}
