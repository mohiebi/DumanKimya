import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { aboutPhotos } from '@/data/facility';
import { publishedIndustries } from '@/data/industries';
import { productPath } from '@/data/products';
import { PATHS, type Lang } from '@/i18n/config';
import { DICT } from '@/i18n/dict';
import { useLang } from '@/i18n/use-lang';
import { CertificateWall } from './CertificateWall';
import { FacilityTour } from './FacilityTour';
import { Hero } from './Hero';
import { LocalLink } from './LocalLink';
import { PageHeader } from './PageHeader';
import { ProductList } from './ProductList';
import { QuoteBand } from './QuoteBand';
import { QuoteForm } from './QuoteForm';

const home = (lang: Lang) => ({
    label: DICT[lang].nav.home,
    to: PATHS.home[lang],
});

function SectionHeading({
    title,
    label,
    sub,
}: {
    title: string;
    label?: string;
    sub?: string;
}) {
    return (
        <div className="mb-8 grid gap-4 md:mb-10 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-12">
            <div>
                {label && <p className="mb-4 site-kicker">{label}</p>}
                <h2 className="site-heading">{title}</h2>
            </div>
            {sub && (
                <p className="max-w-sm leading-relaxed text-muted-foreground">
                    {sub}
                </p>
            )}
        </div>
    );
}

function Operations() {
    const { d } = useLang();

    return (
        <section className="border-y bg-surface-alt site-section">
            <div className="container-page">
                <SectionHeading
                    title={d.corporate.operationsTitle}
                    label={d.nav.industries}
                />
                <div className="grid border-t md:grid-cols-3 md:divide-x">
                    {d.corporate.operations.map(({ title, text }) => (
                        <article
                            key={title}
                            className="border-b py-5 md:border-b-0 md:px-6 md:py-7 md:first:pl-0 lg:px-9"
                        >
                            <h3 className="text-xl font-bold tracking-tight md:text-2xl">
                                {title}
                            </h3>
                            <p className="mt-2 max-w-sm leading-relaxed text-muted-foreground">
                                {text}
                            </p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function HomePage({ lang }: { lang: Lang }) {
    const { d } = useLang();

    return (
        <>
            <Hero />
            <section
                aria-label={d.nav.industries}
                className="border-b bg-surface-alt"
            >
                <div className="container-page grid divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
                    {d.corporate.capabilities.map(([title, detail]) => (
                        <div
                            key={title}
                            className="grid grid-cols-[7.5rem_1fr] items-center gap-x-3 py-3.5 md:flex md:min-h-24 md:flex-col md:items-start md:justify-center md:px-6 md:first:pl-0"
                        >
                            <p className="text-sm font-bold md:text-base">
                                {title}
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground md:text-sm">
                                {detail}
                            </p>
                        </div>
                    ))}
                </div>
            </section>
            <section
                id="company"
                tabIndex={-1}
                className="container-page grid gap-6 site-section lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-20"
            >
                <div>
                    <p className="mb-4 site-kicker">{d.nav.about}</p>
                    <h2 className="site-heading">{d.corporate.companyTitle}</h2>
                </div>
                <div>
                    <p className="max-w-xl text-lg leading-relaxed">
                        {d.corporate.companyIntro}
                    </p>
                    <LocalLink
                        to={PATHS.about[lang]}
                        className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline"
                    >
                        {d.corporate.explore}
                        <ArrowUpRight aria-hidden="true" className="size-4" />
                    </LocalLink>
                </div>
            </section>
            <FacilityTour />
            <Operations />
            <section className="container-page flex flex-wrap items-center justify-between gap-4 border-b py-8">
                <h2 className="text-xl font-bold tracking-tight">
                    {d.home.certTitle}
                </h2>
                <LocalLink
                    to={PATHS.certificates[lang]}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline"
                >
                    {d.home.certLink}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                </LocalLink>
            </section>
            <section className="container-page site-section">
                <SectionHeading
                    title={d.home.productsTitle}
                    sub={d.home.productsSub}
                />
                <ProductList expandable />
                <LocalLink
                    to={PATHS.products[lang]}
                    className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline"
                >
                    {d.cta.browse}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                </LocalLink>
            </section>
            <QuoteBand />
        </>
    );
}

export function IndustriesPage({ lang }: { lang: Lang }) {
    const { d, pages, catalog } = useLang();
    const industries = publishedIndustries(pages.industries);

    return (
        <>
            <PageHeader
                title={
                    d.industries.title === DICT[lang].industries.title
                        ? d.nav.industries
                        : d.industries.title
                }
                sub={d.industries.sub}
                crumbs={[home(lang), { label: d.nav.industries }]}
            />
            <Operations />
            {industries.length > 0 && (
                <section className="container-page site-section">
                    <SectionHeading title={d.home.industriesTitle} />
                    <div className="divide-y border-y">
                        {industries.map((industry) => {
                            const related = catalog.filter((product) =>
                                product.industries.includes(industry.id),
                            );

                            return (
                                <article
                                    key={industry.id}
                                    id={industry.id}
                                    tabIndex={-1}
                                    className="grid scroll-mt-6 items-start gap-4 py-6 md:grid-cols-[1.05fr_1fr] md:gap-8 md:py-9"
                                >
                                    <div>
                                        <h3 className="text-xl font-bold tracking-tight md:text-2xl">
                                            {industry.name[lang]}
                                        </h3>
                                        <p className="mt-2 max-w-lg leading-relaxed text-muted-foreground">
                                            {industry.text[lang]}
                                        </p>
                                    </div>
                                    {related.length > 0 && (
                                        <div>
                                            <p className="text-sm font-bold text-muted-foreground">
                                                {d.industries.productsUsed}
                                            </p>
                                            <ul className="mt-2 flex flex-wrap gap-2">
                                                {related.map((product) => (
                                                    <li key={product.id}>
                                                        <LocalLink
                                                            to={productPath(
                                                                lang,
                                                                product,
                                                            )}
                                                            className="inline-flex min-h-10 items-center gap-2 border px-3 text-sm font-bold hover:border-primary hover:text-primary"
                                                        >
                                                            {product.name[lang]}
                                                            <ArrowUpRight
                                                                className="size-3.5 shrink-0 text-primary"
                                                                aria-hidden="true"
                                                            />
                                                        </LocalLink>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                </section>
            )}
            <QuoteBand />
        </>
    );
}

export function CertificatesPage({ lang }: { lang: Lang }) {
    const { d, catalog, contact } = useLang();
    const docs = [
        ['tds', d.products.tds],
        ['sds', d.products.sds],
        ['coa', d.products.coa],
    ] as const;
    const documentedProducts = catalog.filter((product) =>
        docs.some(([type]) => product.documents[type]),
    );

    return (
        <>
            <PageHeader
                title={d.corporate.qualityTitle}
                sub={d.corporate.qualityIntro}
                crumbs={[home(lang), { label: d.nav.certificates }]}
            />
            <section className="container-page site-section">
                <CertificateWall />
            </section>
            {catalog.length > 0 && (
                <section className="border-t bg-surface-alt site-section">
                    <div className="container-page">
                        <SectionHeading
                            title={d.products.downloads}
                            label={d.nav.products}
                        />
                        {documentedProducts.length ? (
                            <ul className="divide-y border-y">
                                {documentedProducts.map((product) => (
                                    <li
                                        key={product.id}
                                        className="grid gap-3 py-5 sm:grid-cols-[1fr_auto] sm:items-center"
                                    >
                                        <LocalLink
                                            to={productPath(lang, product)}
                                            className="inline-flex min-h-11 items-center gap-2 font-bold hover:text-primary"
                                        >
                                            {product.name[lang]}
                                            <ArrowUpRight
                                                className="size-4 text-primary"
                                                aria-hidden="true"
                                            />
                                        </LocalLink>
                                        <div className="flex flex-wrap gap-4">
                                            {docs.map(([type, label]) => {
                                                const href =
                                                    product.documents[type];

                                                return href ? (
                                                    <a
                                                        key={type}
                                                        href={href}
                                                        download
                                                        aria-label={
                                                            label +
                                                            ' — ' +
                                                            product.name[lang]
                                                        }
                                                        className="inline-flex min-h-11 items-center text-sm font-bold text-primary underline underline-offset-4"
                                                    >
                                                        {type.toUpperCase()}
                                                    </a>
                                                ) : null;
                                            })}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <a
                                href={
                                    contact.emailHref +
                                    '?subject=' +
                                    encodeURIComponent(
                                        d.corporate.documentRequest,
                                    )
                                }
                                className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary underline underline-offset-4"
                            >
                                {d.corporate.documentRequest}
                                <ArrowUpRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </a>
                        )}
                    </div>
                </section>
            )}
            <QuoteBand />
        </>
    );
}

export function AboutPage({ lang }: { lang: Lang }) {
    const { d, pages, preview, contact } = useLang();
    const photos = aboutPhotos(pages.about, preview === 'about');
    const [founded, location, activities] = d.about.facts;
    const facts = [
        [d.about.registeredName, contact.companyName],
        founded,
        [
            location[0],
            location[1] === DICT[lang].about.facts[1][1]
                ? contact.address
                : location[1],
        ],
        activities,
        [d.about.taxNumber, contact.taxNumber],
    ].filter(([, value]) => value && !value.startsWith('['));

    return (
        <>
            <PageHeader
                title={d.about.title}
                sub={d.about.sub}
                crumbs={[home(lang), { label: d.nav.about }]}
            />
            <section className="container-page grid gap-8 site-section lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-16">
                <div className="grid gap-5">
                    <h2 className="site-heading">{d.corporate.companyTitle}</h2>
                    {d.about.body.map((paragraph, index) => (
                        <p
                            key={index}
                            className="max-w-xl text-lg leading-relaxed"
                        >
                            {paragraph}
                        </p>
                    ))}
                    <LocalLink
                        to={PATHS.facility[lang]}
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline"
                    >
                        {d.corporate.seeFacility}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </LocalLink>
                    <dl className="grid grid-cols-3 gap-3 border-t pt-5">
                        {d.home.heroStats.map(([value, label]) => (
                            <div
                                key={label}
                                className="flex flex-col-reverse gap-1"
                            >
                                <dt className="text-xs text-muted-foreground sm:text-sm">
                                    {label}
                                </dt>
                                <dd className="text-2xl font-black tracking-tight text-primary sm:text-3xl">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
                <figure>
                    <img
                        src={photos.main}
                        alt={d.about.image}
                        className="aspect-[4/5] w-full object-cover"
                        loading="lazy"
                        decoding="async"
                    />
                    <figcaption className="mt-3 text-sm text-muted-foreground">
                        {d.about.image}
                    </figcaption>
                </figure>
            </section>
            <section className="border-t bg-surface-alt site-section">
                <div className="container-page grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-16">
                    <h2 className="site-heading">{d.about.factsTitle}</h2>
                    <dl className="divide-y border-y">
                        {facts.map(([label, value]) => (
                            <div
                                key={label}
                                className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] gap-4 py-4"
                            >
                                <dt className="text-sm text-muted-foreground">
                                    {label}
                                </dt>
                                <dd className="text-sm font-bold">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>
            <section className="container-page site-section">
                <SectionHeading title={d.home.valuesTitle} />
                <div className="grid divide-y border-y md:grid-cols-3 md:divide-x md:divide-y-0">
                    {d.home.values.map(({ title, text }) => (
                        <article
                            key={title}
                            className="py-5 md:px-6 md:first:pl-0"
                        >
                            <h3 className="text-xl font-bold tracking-tight">
                                {title}
                            </h3>
                            <p className="mt-2 text-muted-foreground">{text}</p>
                        </article>
                    ))}
                </div>
            </section>
            {preview === 'about' && (
                <>
                    <FacilityTour />
                    <FacilityGrounds />
                </>
            )}
            <QuoteBand />
        </>
    );
}

const siteGrounds = [1, 3, 4, 6];

export function FacilityPage({ lang }: { lang: Lang }) {
    const { d } = useLang();

    return (
        <>
            <PageHeader
                title={d.facility.title}
                sub={d.facility.sub}
                crumbs={[home(lang), { label: d.nav.facility }]}
            />
            <FacilityTour />
            <FacilityGrounds />
            <QuoteBand />
        </>
    );
}

function FacilityGrounds() {
    const { lang, d, pages, preview } = useLang();
    const photos = aboutPhotos(pages.about, preview === 'about');
    const title =
        d.about.galleryTitle === DICT[lang].about.galleryTitle
            ? d.facility.groundsTitle
            : d.about.galleryTitle;

    return (
        <section className="container-page site-section">
            <SectionHeading title={title} />
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                {siteGrounds.map((index) => (
                    <figure key={index}>
                        <img
                            src={photos.gallery[index]}
                            alt={d.about.gallery[index]}
                            className="aspect-square w-full object-cover"
                            loading="lazy"
                            decoding="async"
                        />
                        <figcaption className="mt-2 text-sm font-bold">
                            {d.about.gallery[index]}
                        </figcaption>
                    </figure>
                ))}
            </div>
        </section>
    );
}

export function ContactPage({ lang }: { lang: Lang }) {
    const { d, contact } = useLang();
    const rows = [
        {
            Icon: MapPin,
            label: d.contact.address,
            value: contact.address,
            href: undefined,
        },
        {
            Icon: Phone,
            label: d.contact.phone,
            value: contact.phone,
            href: contact.phoneHref,
        },
        {
            Icon: MessageCircle,
            label: d.contact.whatsapp,
            value: contact.whatsapp,
            href: contact.whatsappHref,
        },
        {
            Icon: Mail,
            label: d.contact.email,
            value: contact.email,
            href: contact.emailHref,
        },
    ];

    return (
        <>
            <PageHeader
                title={d.contact.title}
                sub={d.contact.sub}
                crumbs={[home(lang), { label: d.nav.contact }]}
            />
            <div className="container-page grid items-start gap-9 site-section lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
                <aside className="bg-hero-bg p-6 site-dark md:p-8">
                    <p className="mb-4 site-kicker">{d.nav.contact}</p>
                    <h2 className="mb-5 text-xl font-black tracking-tight">
                        {contact.companyName}
                    </h2>
                    <ul className="divide-y border-y">
                        {rows
                            .filter(({ value }) => value)
                            .map(({ Icon, label, value, href }) => (
                                <li key={label} className="flex gap-3 py-4">
                                    <Icon
                                        className="mt-0.5 size-5 shrink-0 text-brand-amber"
                                        aria-hidden="true"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-sm text-hero-muted">
                                            {label}
                                        </p>
                                        {href ? (
                                            <a
                                                href={href}
                                                className="font-bold break-all hover:text-brand-amber"
                                            >
                                                {value}
                                            </a>
                                        ) : (
                                            <p className="font-bold">{value}</p>
                                        )}
                                    </div>
                                </li>
                            ))}
                    </ul>
                    {contact.mapUrl && (
                        <a
                            href={contact.mapUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold text-brand-amber underline underline-offset-4"
                        >
                            {d.contact.map.startsWith('[')
                                ? d.contact.address
                                : d.contact.map}
                            <ArrowUpRight
                                className="size-4"
                                aria-hidden="true"
                            />
                        </a>
                    )}
                </aside>
                <section
                    aria-labelledby="form-title"
                    className="border bg-surface-alt p-5 md:p-8"
                >
                    <h2
                        id="form-title"
                        className="mb-6 text-2xl font-black tracking-tight md:text-3xl"
                    >
                        {d.contact.formTitle}
                    </h2>
                    <QuoteForm />
                </section>
            </div>
        </>
    );
}

export function PrivacyPage({ lang }: { lang: Lang }) {
    const { d, contact } = useLang();
    const placeholder = DICT[lang].privacy.body[0];

    return (
        <>
            <PageHeader
                title={d.privacy.title}
                crumbs={[home(lang), { label: d.nav.privacy }]}
            />
            <section className="container-page site-section">
                <div className="grid max-w-prose gap-5 border-t pt-7 text-lg leading-relaxed">
                    {d.privacy.body
                        .filter((paragraph) => paragraph !== placeholder)
                        .map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                        ))}
                    <a
                        href={contact.emailHref}
                        className="w-fit text-sm font-bold text-primary underline underline-offset-4"
                    >
                        {contact.email}
                    </a>
                </div>
            </section>
        </>
    );
}
