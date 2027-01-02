import { MaterialThumbnail } from './MaterialThumbnail';
import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { useState } from 'react';
import { materialImage } from '@/data/product-artwork';
import { CoverFlow } from './CoverFlow';
import { productPath, type Product } from '@/data/products';
import { PATHS, type Lang } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { previewProduct } from '@/routes/cms/pages';
import { Breadcrumbs } from './Breadcrumbs';
import { LocalLink } from './LocalLink';
import { ProductVisual } from './ProductVisual';
import { QuoteBand } from './QuoteBand';

export function ProductsPage({ lang }: { lang: Lang }) {
    const { d, catalog, preview } = useLang();
    const [selectedId, setSelectedId] = useState<string>();
    const selected = catalog.find(({ id }) => id === selectedId) ?? catalog[0];
    const detailPath = (product: Product) =>
        preview === 'products'
            ? previewProduct.url([product.id, lang])
            : productPath(lang, product);

    return (
        <>
            <section
                id="product-range"
                className="material-gallery bg-hero-bg site-dark"
            >
                <div className="gallery-grid container-page">
                    <div className="gallery-index">
                        <Breadcrumbs
                            items={[
                                { label: d.nav.home, to: PATHS.home[lang] },
                                { label: d.nav.products },
                            ]}
                        />
                        <h1 className="mt-8 site-heading">
                            {d.products.title}
                        </h1>
                        <p className="mt-3 max-w-md text-hero-muted">
                            {d.products.sub}
                        </p>
                        <LocalLink
                            to={PATHS.catalogues[lang]}
                            className="catalogue-text-link my-4"
                        >
                            <BookOpen className="size-4" aria-hidden="true" />
                            {d.catalogues.title}
                        </LocalLink>
                        {selected ? (
                            <ul
                                className="catalog-selector"
                                onScrollEnd={(event) => {
                                    const list = event.currentTarget;
                                    if (list.scrollWidth <= list.clientWidth)
                                        return;
                                    const center =
                                        list.getBoundingClientRect().left +
                                        list.clientWidth / 2;
                                    const index = Array.from(
                                        list.children,
                                    ).findIndex((child) => {
                                        const bounds =
                                            child.getBoundingClientRect();
                                        return (
                                            bounds.left <= center &&
                                            center <= bounds.right
                                        );
                                    });
                                    if (catalog[index])
                                        setSelectedId(catalog[index].id);
                                }}
                                aria-label={d.nav.products}
                            >
                                {catalog.map((product) => {
                                    const active = product.id === selected.id;

                                    return (
                                        <li
                                            key={product.id}
                                            data-active={active}
                                        >
                                            <button
                                                type="button"
                                                aria-controls="catalog-spotlight"
                                                aria-pressed={active}
                                                onClick={(event) => {
                                                    setSelectedId(product.id);
                                                    const row =
                                                        event.currentTarget
                                                            .parentElement;
                                                    const list =
                                                        row?.parentElement;
                                                    if (
                                                        row &&
                                                        list &&
                                                        list.scrollWidth >
                                                            list.clientWidth
                                                    )
                                                        list.scrollBy({
                                                            left:
                                                                row.getBoundingClientRect()
                                                                    .left -
                                                                list.getBoundingClientRect()
                                                                    .left +
                                                                (row.clientWidth -
                                                                    list.clientWidth) /
                                                                    2,
                                                        });
                                                }}
                                            >
                                                <MaterialThumbnail
                                                    id={product.id}
                                                    className="material-swatch"
                                                />
                                                <span>
                                                    {product.name[lang]}
                                                </span>
                                                <span>{product.formula}</span>
                                            </button>
                                            <LocalLink
                                                to={detailPath(product)}
                                                viewTransition={active}
                                                aria-label={`${d.cta.viewProduct} · ${product.name[lang]}`}
                                                className="catalog-selector-link"
                                            >
                                                <ArrowUpRight aria-hidden="true" />
                                            </LocalLink>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <LocalLink
                                to={PATHS.contact[lang]}
                                className="block font-bold text-brand-amber underline"
                            >
                                {d.corporate.productsEmpty}
                            </LocalLink>
                        )}
                    </div>
                    {selected && (
                        <div
                            aria-live="polite"
                            id="catalog-spotlight"
                            className="catalog-spotlight"
                        >
                            <ProductVisual
                                products={catalog}
                                selected={selected}
                                picker={
                                    catalog.length > 1 && (
                                        <div className="product-picker hidden lg:block">
                                            <CoverFlow
                                                active={catalog.indexOf(
                                                    selected,
                                                )}
                                                items={catalog.map(
                                                    (product) => ({
                                                        label: product.name[
                                                            lang
                                                        ],
                                                        image: materialImage(
                                                            product.id,
                                                        ),
                                                    }),
                                                )}
                                                onSelect={(index) =>
                                                    setSelectedId(
                                                        catalog[index].id,
                                                    )
                                                }
                                            />
                                        </div>
                                    )
                                }
                            >
                                <div
                                    key={`summary-${selected.id}`}
                                    className="catalog-spotlight-copy"
                                >
                                    <div className="max-w-lg min-w-0">
                                        <p className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-brand-white/40 pt-4 text-xs font-bold tracking-widest">
                                            <span className="text-brand-amber">
                                                {String(
                                                    catalog.indexOf(selected) +
                                                        1,
                                                ).padStart(2, '0')}{' '}
                                                /{' '}
                                                {String(
                                                    catalog.length,
                                                ).padStart(2, '0')}
                                            </span>
                                            {selected.specs.cas && (
                                                <span>
                                                    {d.products.cas}{' '}
                                                    {selected.specs.cas}
                                                </span>
                                            )}
                                        </p>
                                        <h2 className="text-xl font-bold tracking-tight wrap-anywhere sm:text-2xl">
                                            {selected.name[lang]}
                                        </h2>
                                        <p className="mt-2 leading-relaxed text-hero-muted">
                                            {selected.summary[lang]}
                                        </p>
                                    </div>
                                    <LocalLink
                                        to={detailPath(selected)}
                                        viewTransition
                                        className="material-link"
                                    >
                                        {d.cta.viewProduct}
                                        <ArrowRight
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </LocalLink>
                                </div>
                            </ProductVisual>
                        </div>
                    )}
                </div>
            </section>
            <QuoteBand />
        </>
    );
}
