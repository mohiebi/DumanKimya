import { ArrowDown, ArrowLeft, ArrowRight, Download } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CatalogueDownloads } from '@/components/site/CataloguesPage';
import { LanguageSwitcher } from '@/components/site/LanguageSwitcher';
import { LocalLink } from '@/components/site/LocalLink';
import { Logo } from '@/components/site/Logo';
import { productArtwork } from '@/data/product-artwork';
import { productPath, type Product } from '@/data/products';
import { PATHS } from '@/i18n/config';
import { SiteHead } from '@/i18n/seo';
import { useLang, type PageEntry } from '@/i18n/use-lang';
import { catalogueDownload as downloadEn } from '@/routes/site/en';
import { catalogueDownload as downloadTr } from '@/routes/site/tr';
import approvedLockup from '../../../brand/duman-lockup-on-charcoal.svg';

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
    const reader = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState(coverId);
    const { title, summary, pdf } = catalogue[lang];
    const first = catalog[0];
    const artwork = first && productArtwork[first.id];
    const download = (lang === 'en' ? downloadEn : downloadTr).url(
        catalogue.id,
    );

    useEffect(() => {
        if (!reader.current || typeof IntersectionObserver === 'undefined')
            return;

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) setActive(entry.target.id);
                }
            },
            { rootMargin: '-24% 0px -62% 0px' },
        );

        reader.current
            .querySelectorAll('[data-catalogue-chapter]')
            .forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, [catalog]);

    useEffect(() => {
        const link = reader.current?.querySelector<HTMLAnchorElement>(
            '.catalogue-chapters [aria-current="location"]',
        );
        const list = link?.closest('ul');
        if (!link || !list || list.scrollWidth <= list.clientWidth) return;

        const distance =
            link.getBoundingClientRect().left -
            list.getBoundingClientRect().left;
        list.scrollLeft += distance - (list.clientWidth - link.offsetWidth) / 2;
    }, [active]);

    return (
        <div ref={reader} className="catalogue-reader bg-hero-bg site-dark">
            <div className="catalogue-chapters">
                <div className="container-page grid min-h-[3.125rem] grid-cols-[auto_minmax(0,1fr)] items-center justify-items-start gap-x-4 sm:gap-x-8 xl:grid-cols-[10rem_minmax(0,1fr)_10rem]">
                    <Logo onCharcoal />
                    {first && (
                        <nav
                            className="w-full min-w-0"
                            aria-label={d.catalogues.contents}
                        >
                            <ul className="flex items-center gap-x-6 overflow-x-auto sm:gap-x-8 lg:justify-center-safe">
                                <li>
                                    <a
                                        href={`#${coverId}`}
                                        aria-current={
                                            active === coverId
                                                ? 'location'
                                                : undefined
                                        }
                                    >
                                        {d.catalogues.cover}
                                    </a>
                                </li>
                                {catalog.map((product) => (
                                    <li key={product.id}>
                                        <a
                                            href={`#${chapterId(product.id)}`}
                                            aria-current={
                                                active === chapterId(product.id)
                                                    ? 'location'
                                                    : undefined
                                            }
                                        >
                                            {product.name[lang]}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    )}
                </div>
            </div>
            <section
                id={coverId}
                data-catalogue-chapter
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
                            <LanguageSwitcher onCharcoal />
                        </div>
                    </div>
                </div>
            </section>
            {catalog.map((product, index) => (
                <div key={product.id}>
                    {index === 2 && (
                        <CatalogueInterlude
                            image={productArtwork[product.id]}
                        />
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

function CatalogueInterlude({ image }: { image?: string }) {
    return (
        <div className="catalogue-interlude" aria-hidden="true">
            {image && (
                <img src={image} alt="" loading="lazy" decoding="async" />
            )}
            <div className="catalogue-interlude-mark">
                {image && (
                    <span className="catalogue-mask">
                        <img src={image} alt="" loading="lazy" />
                    </span>
                )}
                <img
                    className="catalogue-lockup"
                    src={approvedLockup}
                    width={1190}
                    height={264}
                    alt=""
                    loading="lazy"
                />
            </div>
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
            data-catalogue-chapter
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
