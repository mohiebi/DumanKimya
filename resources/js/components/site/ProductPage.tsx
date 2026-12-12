import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';
import { publishedIndustries } from '@/data/industries';
import { productArtwork } from '@/data/product-artwork';
import { productPath, type Product } from '@/data/products';
import { PATHS, type Lang } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { previewProduct } from '@/routes/cms/pages';
import { Breadcrumbs } from './Breadcrumbs';
import { LocalLink } from './LocalLink';
import { QuoteForm } from './QuoteForm';

export function ProductPage({
    lang,
    product,
}: {
    lang: Lang;
    product: Product;
}) {
    const { catalog, contact, d, pages, preview } = useLang();
    const labels = d.products;
    const applications = product.applications[lang];
    const customers = product.customers[lang];
    const industries = publishedIndustries(pages.industries).filter(
        (industry) => product.industries.includes(industry.id),
    );
    const related = catalog.filter(({ id }) => id !== product.id);
    const specs = [
        [labels.formula, product.formula],
        [labels.grade, product.specs.grade[lang]],
        [labels.cas, product.specs.cas],
        [labels.ec, product.specs.ec],
        [labels.molarMass, product.specs.molarMass],
        [labels.packaging, product.specs.packaging[lang]],
    ].filter(([, value]) => value);
    const docs = [
        ['tds', labels.tds],
        ['sds', labels.sds],
        ['coa', labels.coa],
    ] as const;
    const hasApplications = Boolean(
        applications.length || customers || industries.length,
    );
    const sections = [
        ...(hasApplications ? [['applications', labels.applications]] : []),
        ['specifications', labels.specs],
        ['documents', labels.downloads],
        ['product-quote', d.cta.quote],
    ];
    const documentRequest = `${contact.emailHref}?subject=${encodeURIComponent(`${d.corporate.documentRequest} — ${product.name[lang]}`)}`;
    const artwork = productArtwork[product.id];

    return (
        <>
            <div className="product-content">
                <nav
                    aria-label={labels.pageNavigation}
                    className="product-nav site-dark"
                >
                    <ul className="container-page flex gap-x-6 overflow-x-auto md:gap-x-10">
                        {sections.map(([fragment, label]) => (
                            <li key={fragment}>
                                <a
                                    href={`#${fragment}`}
                                    className="product-nav-link"
                                >
                                    {label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="dossier container-page">
                    <aside className="sample">
                        {artwork && (
                            <img
                                className="w-full object-cover [view-transition-name:product-material]"
                                src={artwork}
                                alt=""
                                fetchPriority="high"
                            />
                        )}
                        <div className="border-t-4 border-brand-orange bg-hero-bg px-6 py-7 site-dark">
                            <p className="text-4xl font-black tracking-tight wrap-anywhere">
                                {product.formula || product.name[lang]}
                            </p>
                            {product.specs.cas && (
                                <p className="mt-3 text-sm">
                                    {labels.cas} · {product.specs.cas}
                                </p>
                            )}
                        </div>
                    </aside>
                    <div className="min-w-0">
                        <Breadcrumbs
                            items={[
                                { label: d.nav.home, to: PATHS.home[lang] },
                                {
                                    label: d.nav.products,
                                    to: PATHS.products[lang],
                                },
                                { label: product.name[lang] },
                            ]}
                        />
                        <h1 className="mt-8 site-heading wrap-anywhere">
                            {product.name[lang]}
                        </h1>
                        <p className="mt-5 text-lg">{product.summary[lang]}</p>
                        <div className="mt-6 mb-9 flex flex-wrap items-center gap-6">
                            <a
                                href="#product-quote"
                                className="catalogue-primary"
                            >
                                {d.cta.quote}
                                <ArrowDown
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </a>
                            <a
                                href="#specifications"
                                className="font-bold text-brand-rust underline"
                            >
                                {labels.specs}
                            </a>
                        </div>
                        {hasApplications && (
                            <section
                                id="applications"
                                tabIndex={-1}
                                className="product-section product-section-grid"
                            >
                                <div>
                                    <h2 className="product-section-title">
                                        {labels.applications}
                                    </h2>
                                    {customers && (
                                        <div className="product-customer-note">
                                            <h3 className="text-base font-bold">
                                                {labels.customers}
                                            </h3>
                                            <p className="mt-2 leading-relaxed text-muted-foreground">
                                                {customers}
                                            </p>
                                        </div>
                                    )}
                                </div>
                                <div>
                                    {applications.length > 0 && (
                                        <ul className="product-applications">
                                            {applications.map(
                                                (application, index) => (
                                                    <li
                                                        key={`${index}-${application}`}
                                                    >
                                                        {application}
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    )}
                                    {industries.length > 0 && (
                                        <div className="mt-7">
                                            <h3 className="mb-3 text-sm font-bold">
                                                {labels.industries}
                                            </h3>
                                            <ul className="flex flex-wrap gap-2">
                                                {industries.map(
                                                    ({ id, name }) => (
                                                        <li key={id}>
                                                            <LocalLink
                                                                to={`${PATHS.industries[lang]}#${id}`}
                                                                className="product-industry-link"
                                                            >
                                                                {name[lang]}
                                                                <ArrowUpRight
                                                                    aria-hidden="true"
                                                                    className="size-3.5"
                                                                />
                                                            </LocalLink>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}

                        <div className="product-technical-grid">
                            <section id="specifications" tabIndex={-1}>
                                <h2 className="product-section-title">
                                    {labels.specs}
                                </h2>
                                {specs.length ? (
                                    <dl className="product-data-list">
                                        {specs.map(([label, value]) => (
                                            <div key={label}>
                                                <dt className="text-muted-foreground">
                                                    {label}
                                                </dt>
                                                <dd className="font-bold">
                                                    {value}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                ) : (
                                    <p className="mt-5 text-muted-foreground">
                                        {d.corporate.holdDocuments}
                                    </p>
                                )}
                            </section>
                            <section id="documents" tabIndex={-1}>
                                <h2 className="product-section-title">
                                    {labels.downloads}
                                </h2>
                                <ul className="product-data-list">
                                    {docs.map(([key, label]) => {
                                        const href = product.documents[key];

                                        return (
                                            <li key={key}>
                                                <span className="flex items-center gap-2 font-bold">
                                                    <FileText
                                                        className="size-4 shrink-0 text-primary"
                                                        aria-hidden="true"
                                                    />
                                                    {label}
                                                </span>
                                                <a
                                                    href={
                                                        href ?? documentRequest
                                                    }
                                                    target={
                                                        href
                                                            ? '_blank'
                                                            : undefined
                                                    }
                                                    rel={
                                                        href
                                                            ? 'noopener noreferrer'
                                                            : undefined
                                                    }
                                                    aria-label={`${href ? d.cta.download : labels.notAvailable} · ${label}`}
                                                    className="product-doc-link"
                                                >
                                                    {href
                                                        ? d.cta.download
                                                        : labels.notAvailable}
                                                    <ArrowUpRight
                                                        aria-hidden="true"
                                                        className="size-3.5 shrink-0"
                                                    />
                                                </a>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        </div>
                    </div>
                </div>
                <section
                    id="product-quote"
                    tabIndex={-1}
                    aria-labelledby="quote-title"
                    className="product-quote"
                >
                    <div className="product-section-grid container-page">
                        <div>
                            <h2
                                id="quote-title"
                                className="product-section-title"
                            >
                                {labels.quotePanel}
                            </h2>
                            <p className="mt-4 max-w-sm leading-relaxed text-muted-foreground">
                                {labels.quotePanelSub}
                            </p>
                        </div>
                        <QuoteForm key={product.id} preselect={product.id} />
                    </div>
                </section>

                {related.length > 0 && (
                    <section className="product-related container-page">
                        <h2 className="product-section-title">
                            {labels.otherProducts}
                        </h2>
                        <ul className="product-related-list">
                            {related.map((item) => (
                                <li key={item.id}>
                                    <LocalLink
                                        to={
                                            preview === 'products'
                                                ? previewProduct.url([
                                                      item.id,
                                                      lang,
                                                  ])
                                                : productPath(lang, item)
                                        }
                                        viewTransition
                                    >
                                        <span className="text-sm font-bold text-primary">
                                            {item.formula}
                                        </span>
                                        <span className="text-xl font-bold tracking-tight">
                                            {item.name[lang]}
                                        </span>
                                        <ArrowUpRight
                                            aria-hidden="true"
                                            className="size-5"
                                        />
                                    </LocalLink>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </>
    );
}
