import { ArrowDown, ArrowLeft, ArrowRight, Download } from 'lucide-react';
import { CatalogueDownloads } from '@/components/site/CataloguesPage';
import { LocalLink } from '@/components/site/LocalLink';
import { LogoReveal } from '@/components/site/LogoReveal';
import { productArtwork } from '@/data/product-artwork';
import { productPath, type Product } from '@/data/products';
import { PATHS } from '@/i18n/config';
import { SiteHead } from '@/i18n/seo';
import { useLang, type PageEntry } from '@/i18n/use-lang';
import { catalogueDownload as downloadEn } from '@/routes/site/en';
import { catalogueDownload as downloadTr } from '@/routes/site/tr';

const coverId = 'catalogue-cover';
const chapterId = (id: string) => `catalogue-${id}`;

export default function Catalogue({
    catalogue,
    downloads,
}: {
    catalogue: PageEntry | null;
    downloads: PageEntry[];
}) {
    const { d, lang } = useLang();
    const DownloadsHeading = catalogue ? 'h2' : 'h1';

    return (
        <>
            <SiteHead
                lang={lang}
                path={PATHS.catalogues[lang]}
                alternates={PATHS.catalogues}
                title={catalogue?.[lang].title ?? d.catalogues.title}
                description={catalogue?.[lang].summary ?? d.catalogues.sub}
            />
            {catalogue && <CatalogueReader catalogue={catalogue} />}
            {downloads.length > 0 && (
                <section className="container-page site-section">
                    <DownloadsHeading className="mb-8 site-heading">
                        {catalogue
                            ? d.catalogues.moreDownloads
                            : d.catalogues.title}
                    </DownloadsHeading>
                    <CatalogueDownloads entries={downloads} />
                </section>
            )}
        </>
    );
}

function CatalogueReader({ catalogue }: { catalogue: PageEntry }) {
    const { d, lang, catalog } = useLang();
    const { title, summary, pdf } = catalogue[lang];
    const first = catalog[0];
    const artwork = first && productArtwork[first.id];
    const download = (lang === 'en' ? downloadEn : downloadTr).url(
        catalogue.id,
    );

    return (
        <div className="catalogue-reader bg-hero-bg site-dark">
            <section
                id={coverId}

                className="catalogue-cover"
            >
                {artwork && (
                    <img
                        className="catalogue-cover-image"
                        src={artwork}
                        alt=""
                        fetchPriority="high"
                    />
                )}
                <div className="catalogue-edge" aria-hidden="true" />
                <div className="catalogue-cover-content container-page">
                    <div className="catalogue-cover-copy">
                        <span
                            className="mb-5 block h-1 w-12 bg-brand-orange"
                            aria-hidden="true"
                        />
                        <h1 className="catalogue-display">
                            {title ?? d.catalogues.title}
                        </h1>
                        {summary && (
                            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-hero-muted sm:text-lg">
                                {summary}
                            </p>
                        )}
                        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
                            {first && (
                                <a
                                    className="catalogue-primary"
                                    href={`#${chapterId(first.id)}`}
                                >
                                    {d.catalogues.contents}
                                    <ArrowDown
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </a>
                            )}
                            {pdf && (
                                <a
                                    className="catalogue-text-link"
                                    href={download}
                                    download
                                >
                                    <Download
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    {d.resources.download}
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </section>
            {catalog.map((product, index) => (
                <div key={product.id}>
                    {index === 2 && (
                        <LogoReveal image={productArtwork[product.id]} />
                    )}
                    <CatalogueProduct
                        product={product}
                        previous={catalog[index - 1]}
                        next={catalog[index + 1]}
                    />
                </div>
            ))}
        </div>
    );
}

function CatalogueProduct({
    product,
    previous,
    next,
}: {
    product: Product;
    previous?: Product;
    next?: Product;
}) {
    const { d, lang } = useLang();
    const artwork = productArtwork[product.id];
    const { specs } = product;
    const facts = [
        [d.products.grade, specs.grade[lang]],
        [d.products.cas, specs.cas],
        [d.products.packaging, specs.packaging[lang]],
    ].filter(([, value]) => value);

    return (
        <section
            id={chapterId(product.id)}

            className="catalogue-product"
            aria-labelledby={`${chapterId(product.id)}-title`}
        >
            {artwork && (
                <img
                    className="catalogue-product-image"
                    src={artwork}
                    alt=""
                    loading="lazy"
                    decoding="async"
                />
            )}
            <div className="catalogue-edge" aria-hidden="true" />
            <div className="catalogue-page-turn" aria-hidden="true" />
            <div className="catalogue-product-content container-page">
                <div className="catalogue-product-copy">
                    {product.formula && (
                        <p className="text-xl font-bold tracking-tight text-brand-amber sm:text-2xl">
                            {product.formula}
                        </p>
                    )}
                    <h2
                        id={`${chapterId(product.id)}-title`}
                        className="catalogue-product-title"
                    >
                        {product.name[lang]}
                    </h2>
                    {product.summary[lang] && (
                        <p className="mt-5 max-w-[50ch] text-base leading-relaxed text-hero-muted sm:text-lg">
                            {product.summary[lang]}
                        </p>
                    )}
                    {facts.length > 0 && (
                        <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-4 border-t border-brand-white/30 pt-4 text-sm">
                            {facts.map(([label, value]) => (
                                <div key={label}>
                                    <dt className="text-hero-muted">{label}</dt>
                                    <dd className="mt-1 font-bold">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                    <LocalLink
                        className="catalogue-text-link mt-5"
                        to={productPath(lang, product)}
                    >
                        {d.cta.viewProduct}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </LocalLink>
                </div>
                <div className="catalogue-turn-links">
                    <a
                        className="catalogue-text-link"
                        href={`#${previous ? chapterId(previous.id) : coverId}`}
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        {previous
                            ? d.catalogues.previousProduct
                            : d.catalogues.cover}
                    </a>
                    <a
                        className="catalogue-text-link"
                        href={`#${next ? chapterId(next.id) : coverId}`}
                    >
                        {next
                            ? d.catalogues.nextProduct
                            : d.catalogues.backToCover}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </a>
                </div>
            </div>
        </section>
    );
}
