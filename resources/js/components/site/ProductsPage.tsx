import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import { useState } from 'react';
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
            <section className="catalog-hero container-page">
                <Breadcrumbs
                    items={[
                        { label: d.nav.home, to: PATHS.home[lang] },
                        { label: d.nav.products },
                    ]}
                />
                <div className="catalog-layout">
                    <div className="catalog-heading">
                        <h1 className="catalog-title">{d.products.title}</h1>
                        <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground md:text-lg">
                            {d.products.sub}
                        </p>
                        <LocalLink
                            to={PATHS.catalogues[lang]}
                            className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary underline-offset-4 hover:underline"
                        >
                            <Download className="size-4" aria-hidden="true" />
                            {d.catalogues.title}
                        </LocalLink>
                    </div>
                    {selected ? (
                        <>
                            <ul
                                className="catalog-selector"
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
                                                onClick={() =>
                                                    setSelectedId(product.id)
                                                }
                                            >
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
                            <div
                                id="catalog-spotlight"
                                className="catalog-spotlight"
                            >
                                <ProductVisual
                                    products={catalog}
                                    selected={selected}
                                >
                                    <div
                                        key={`summary-${selected.id}`}
                                        className="catalog-spotlight-copy"
                                    >
                                        <p className="max-w-lg leading-relaxed text-hero-muted">
                                            {selected.summary[lang]}
                                        </p>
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
                        </>
                    ) : (
                        <LocalLink
                            to={PATHS.contact[lang]}
                            className="font-bold text-primary underline"
                        >
                            {d.corporate.productsEmpty}
                        </LocalLink>
                    )}
                </div>
            </section>
            <QuoteBand />
        </>
    );
}
