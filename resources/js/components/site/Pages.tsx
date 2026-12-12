import {
    ArrowDown,
    ArrowUpRight,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
} from 'lucide-react';
import productionWide from '@/assets/facility/ergene-production-wide.webp';
import productionHall from '@/assets/facility/production-hall.jpg';
import liquidPhoto from '@/assets/products/liquid-caustic-soda.webp';
import { aboutPhotos } from '@/data/facility';
import { publishedIndustries } from '@/data/industries';
import { productPath } from '@/data/products';
import { PATHS, type Lang } from '@/i18n/config';
import { DICT } from '@/i18n/dict';
import { useLang } from '@/i18n/use-lang';
import { cn } from '@/lib/utils';
import { Breadcrumbs } from './Breadcrumbs';
import { EditorialHero } from './EditorialHero';
import { FacilityTour } from './FacilityTour';
import { Hero } from './Hero';
import { LocalLink } from './LocalLink';
import { LogoReveal } from './LogoReveal';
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
        <div
            className={cn(
                'mb-8 grid gap-4 md:mb-10',
                sub && 'lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-12',
            )}
        >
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

function Operations({
    id,
    className,
    editorial = false,
}: {
    id?: string;
    className?: string;
    editorial?: boolean;
}) {
    const { d } = useLang();

    return (
        <section
            id={id}
            className={cn(
                'site-section',
                editorial
                    ? 'process bg-hero-bg site-dark'
                    : 'border-y bg-surface-alt',
                className,
            )}
        >
            <div
                className={cn(
                    'container-page',
                    editorial &&
                        'lg:grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16',
                )}
            >
                <SectionHeading
                    title={d.corporate.operationsTitle}
                    label={d.nav.industries}
                />
                <div
                    className={cn(
                        'grid border-t',
                        editorial
                            ? 'process-stages'
                            : 'md:grid-cols-3 md:divide-x',
                    )}
                >
                    {d.corporate.operations.map(({ title, text }, index) => (
                        <article
                            key={title}
                            className={
                                editorial
                                    ? 'grid gap-2 py-6 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-6 md:py-8'
                                    : 'border-b py-5 md:border-b-0 md:px-6 md:py-7 md:first:pl-0 lg:px-9'
                            }
                        >
                            {editorial && (
                                <span
                                    className="stage-number"
                                    aria-hidden="true"
                                >
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                            )}
                            <h3 className="text-xl font-bold tracking-tight md:text-2xl">
                                {title}
                            </h3>
                            <p
                                className={cn(
                                    'max-w-sm leading-relaxed text-muted-foreground',
                                    !editorial && 'mt-2',
                                )}
                            >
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
    const chapters = [
        { id: 'company', label: d.nav.about },
        { id: 'products', label: d.nav.products },
        { id: 'operations', label: d.nav.industries },
        { id: 'contact', label: d.nav.contact },
    ];

    return (
        <div className="home-page">
            <Hero />
            <LogoReveal
                image={productionWide}
                className="home-facility-reveal"
            />
            <nav
                aria-label={d.home.sections}
                className="home-chapters bg-hero-bg site-dark"
            >
                <ul className="container-page grid grid-cols-2 sm:grid-cols-4">
                    {chapters.map(({ id, label }, index) => (
                        <li key={id} className="border-t border-brand-white/20">
                            <a
                                href={`#${id}`}
                                className="flex min-h-14 items-center justify-between gap-2 px-2 text-sm font-bold text-hero-muted hover:text-brand-amber sm:px-5"
                            >
                                <span
                                    className="text-xs text-brand-amber"
                                    aria-hidden="true"
                                >
                                    0{index + 1}
                                </span>{' '}
                                <span className="mr-auto">{label}</span>
                                <ArrowUpRight
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                />
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>
            <section
                id="company"
                tabIndex={-1}
                aria-labelledby="home-company-title"
            >
                <div className="container-page site-section">
                    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-20">
                        <div className="border-l-4 border-brand-orange pl-5 sm:pl-8">
                            <p className="mb-4 text-sm font-bold text-brand-rust">
                                {d.nav.about}
                            </p>
                            <h2
                                id="home-company-title"
                                className="site-heading"
                            >
                                {d.corporate.companyTitle}
                            </h2>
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
                                <ArrowUpRight
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </LocalLink>
                        </div>
                    </div>
                    <dl className="mt-10 grid divide-y border-y md:grid-cols-3 md:divide-x md:divide-y-0">
                        {d.corporate.capabilities.map(([title, detail]) => (
                            <div
                                key={title}
                                className="py-4 md:min-h-24 md:px-6 md:py-6 md:first:pl-0"
                            >
                                <dt className="text-base font-bold md:text-lg">
                                    {title}
                                </dt>
                                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                    {detail}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
                <FacilityTour fullWidth />
            </section>
            <section id="products" aria-labelledby="home-products-title">
                <div className="home-product-spread photo-section site-dark">
                    <img
                        src={liquidPhoto}
                        className="photo-section-image"
                        alt=""
                        loading="lazy"
                        decoding="async"
                    />
                    <div className="container-page site-section">
                        <span
                            className="mb-5 block h-1 w-12 bg-brand-orange"
                            aria-hidden="true"
                        />
                        <h2 id="home-products-title" className="site-heading">
                            {d.home.productsTitle}
                        </h2>
                        <p className="mt-4 max-w-md text-hero-muted">
                            {d.home.productsSub}
                        </p>
                        <LocalLink
                            to={PATHS.catalogues[lang]}
                            className="mt-5 inline-flex min-h-11 items-center gap-2 bg-brand-amber px-4 text-sm font-bold text-brand-charcoal hover:bg-brand-yellow"
                        >
                            {d.catalogues.title}
                            <ArrowUpRight
                                className="size-4"
                                aria-hidden="true"
                            />
                        </LocalLink>
                    </div>
                </div>
                <div className="container-page py-10 md:py-16">
                    <ProductList expandable />
                    <LocalLink
                        to={PATHS.products[lang]}
                        className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline"
                    >
                        {d.cta.browse}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </LocalLink>
                </div>
            </section>
            <Operations
                id="operations"
                className="grid min-h-[33rem] content-center md:min-h-[clamp(36rem,68svh,54rem)]"
            />
            <section className="container-page flex min-h-56 flex-wrap content-center items-center justify-between gap-x-8 gap-y-4 border-b py-12 md:min-h-[clamp(19rem,34svh,29rem)]">
                <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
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
            <QuoteBand
                id="contact"
                className="grid min-h-[28rem] content-center md:min-h-[clamp(34rem,63svh,50rem)]"
            />
        </div>
    );
}

export function IndustriesPage({ lang }: { lang: Lang }) {
    const { d, pages, catalog } = useLang();
    const industries = publishedIndustries(pages.industries);

    return (
        <>
            <EditorialHero
                image={productionHall}
                title={
                    d.industries.title === DICT[lang].industries.title
                        ? d.nav.industries
                        : d.industries.title
                }
                summary={d.industries.sub}
                breadcrumbs={[home(lang), { label: d.nav.industries }]}
            >
                <a
                    href={
                        industries.length > 0
                            ? '#industry-index'
                            : '#operations-overview'
                    }
                    className="catalogue-primary"
                >
                    {industries.length > 0
                        ? d.home.industriesTitle
                        : d.corporate.operationsTitle}
                    <ArrowDown className="size-4" aria-hidden="true" />
                </a>
            </EditorialHero>
            <Operations id="operations-overview" editorial />
            {industries.length > 0 && (
                <section
                    id="industry-index"
                    className="container-page grid gap-8 site-section lg:grid-cols-[minmax(13rem,0.6fr)_minmax(0,1.4fr)] lg:gap-16"
                    aria-labelledby="industry-index-title"
                >
                    <div className="lg:sticky lg:top-8 lg:self-start">
                        <h2 id="industry-index-title" className="site-heading">
                            {d.home.industriesTitle}
                        </h2>
                        <nav
                            aria-labelledby="industry-index-title"
                            className="mt-5"
                        >
                            <ul className="flex flex-wrap gap-x-4 gap-y-1 lg:block lg:divide-y lg:border-y">
                                {industries.map(({ id, name }) => (
                                    <li key={id}>
                                        <a
                                            href={`#${id}`}
                                            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-rust hover:underline lg:flex lg:justify-between"
                                        >
                                            {name[lang]}
                                            <ArrowUpRight
                                                className="size-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </div>
                    <div className="min-w-0 divide-y border-y">
                        {industries.map((industry) => {
                            const related = catalog.filter((product) =>
                                product.industries.includes(industry.id),
                            );

                            return (
                                <article
                                    key={industry.id}
                                    id={industry.id}
                                    tabIndex={-1}
                                    className="scroll-mt-6 py-7 first:border-t-2 first:border-t-brand-orange md:py-10"
                                >
                                    <div>
                                        <h3 className="text-2xl font-black tracking-tight wrap-anywhere md:text-4xl">
                                            {industry.name[lang]}
                                        </h3>
                                        <p className="mt-2 max-w-lg leading-relaxed text-muted-foreground">
                                            {industry.text[lang]}
                                        </p>
                                    </div>
                                    {related.length > 0 && (
                                        <div className="mt-5">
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
            <header className="company-intro bg-surface-alt">
                <div className="container-page pt-10">
                    <Breadcrumbs items={[home(lang), { label: d.nav.about }]} />
                    <div className="mt-10 grid items-end gap-6 lg:grid-cols-[1.4fr_1fr]">
                        <h1 className="text-[clamp(3rem,8vw,8rem)] leading-[0.94] font-black tracking-[-0.055em] wrap-anywhere">
                            {d.about.title}
                        </h1>
                        <div>
                            <p className="text-xl font-light md:text-2xl">
                                {d.about.sub}
                            </p>
                            <a
                                href="#company-information"
                                className="mt-5 inline-flex items-center gap-3 font-bold text-brand-rust"
                            >
                                {d.about.factsTitle}
                                <ArrowDown
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </a>
                        </div>
                    </div>
                    <figure className="company-collage">
                        <img
                            src={photos.gallery[3]}
                            alt={d.about.gallery[3]}
                            className="object-cover"
                            fetchPriority="high"
                        />
                        <img
                            src={photos.gallery[6]}
                            alt={d.about.gallery[6]}
                            className="object-cover"
                        />
                    </figure>
                </div>
            </header>
            <section className="container-page grid gap-10 site-section lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
                <div className="grid gap-5">
                    <h2 className="border-l-4 border-brand-orange pl-5 site-heading">
                        {d.corporate.companyTitle}
                    </h2>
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
                                <dd className="text-2xl font-black tracking-tight wrap-anywhere text-primary sm:text-3xl">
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
                        className="aspect-[4/3] w-full border-b-4 border-brand-orange object-cover lg:aspect-[4/5]"
                        loading="lazy"
                        decoding="async"
                    />
                    <figcaption className="mt-3 text-sm text-muted-foreground">
                        {d.about.image}
                    </figcaption>
                </figure>
            </section>
            <section
                id="company-information"
                tabIndex={-1}
                className="border-t bg-surface-alt site-section"
            >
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
            <header className="container-page pt-9 pb-6">
                <Breadcrumbs items={[home(lang), { label: d.nav.facility }]} />
                <div className="mt-6 flex flex-wrap items-end justify-between gap-5">
                    <h1 className="site-heading">{d.facility.title}</h1>
                    <p className="max-w-lg">{d.facility.sub}</p>
                </div>
            </header>
            <FacilityTour id="facility-tour" fullWidth />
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
        <section className="bg-surface-alt">
            <div className="container-page site-section">
                <SectionHeading title={title} />
                <div className="grid gap-x-6 gap-y-9 md:grid-cols-5">
                    {siteGrounds.map((index, position) => (
                        <figure
                            key={index}
                            className={
                                position === 0 || position === 3
                                    ? 'md:col-span-3'
                                    : 'md:col-span-2'
                            }
                        >
                            <img
                                src={photos.gallery[index]}
                                alt={d.about.gallery[index]}
                                className="aspect-[4/3] w-full object-cover md:aspect-auto md:h-[clamp(16rem,30vw,27rem)]"
                                loading="lazy"
                                decoding="async"
                            />
                            <figcaption className="border-b py-3 text-sm font-bold">
                                {d.about.gallery[index]}
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function ContactPage({ lang }: { lang: Lang }) {
    const { d, contact, pages } = useLang();
    const photos = aboutPhotos(pages.about, false);
    const directions =
        contact.mapUrl ||
        (contact.address
            ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(contact.address)}`
            : undefined);
    const rows = [
        {
            Icon: MapPin,
            label: d.contact.address,
            value: contact.address,
            href: directions,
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
            <div className="container-page grid items-start gap-10 site-section lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
                <header className="min-w-0 lg:col-start-1">
                    <Breadcrumbs
                        items={[home(lang), { label: d.nav.contact }]}
                    />
                    <h1 className="mt-8 site-heading wrap-anywhere">
                        {d.contact.title}
                    </h1>
                    <p className="mt-4 max-w-md text-lg">{d.contact.sub}</p>
                    <a
                        href="#contact-quote"
                        className="catalogue-primary mt-6 lg:hidden"
                    >
                        {d.cta.quote}
                        <ArrowDown className="size-4" aria-hidden="true" />
                    </a>
                </header>
                <section
                    id="contact-quote"
                    tabIndex={-1}
                    aria-labelledby="form-title"
                    className="min-w-0 border-y border-t-4 border-t-brand-orange py-7 md:py-10 lg:col-start-2 lg:row-span-2 lg:row-start-1"
                >
                    <h2
                        id="form-title"
                        className="mb-7 text-3xl font-black tracking-tight md:text-5xl"
                    >
                        {d.contact.formTitle}
                    </h2>
                    <QuoteForm />
                </section>
                <aside className="min-w-0 bg-surface-alt lg:col-start-1 lg:row-start-2">
                    <img
                        src={photos.gallery[2]}
                        alt={d.about.gallery[2]}
                        className="h-44 w-full object-cover"
                    />
                    <div className="p-6 md:p-8">
                        <h2 className="mb-5 text-2xl font-black tracking-tight wrap-anywhere">
                            {contact.companyName}
                        </h2>
                        <ul className="divide-y border-y">
                            {rows
                                .filter(({ value }) => value)
                                .map(({ Icon, label, value, href }) => (
                                    <li key={label} className="flex gap-3 py-4">
                                        <Icon
                                            className="mt-0.5 size-5 shrink-0 text-brand-rust"
                                            aria-hidden="true"
                                        />
                                        <div className="min-w-0">
                                            <p className="text-sm text-muted-foreground">
                                                {label}
                                            </p>
                                            {href ? (
                                                <a
                                                    href={href}
                                                    className="font-bold wrap-anywhere hover:text-brand-rust"
                                                >
                                                    {value}
                                                </a>
                                            ) : (
                                                <p className="font-bold">
                                                    {value}
                                                </p>
                                            )}
                                        </div>
                                    </li>
                                ))}
                        </ul>
                        {directions && (
                            <a
                                href={directions}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold text-brand-rust underline underline-offset-4"
                            >
                                {d.contact.map.startsWith('[')
                                    ? lang === 'tr'
                                        ? 'Yol tarifi'
                                        : 'Get directions'
                                    : d.contact.map}
                                <ArrowUpRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </a>
                        )}
                    </div>
                </aside>
            </div>
        </>
    );
}

export function PrivacyPage({ lang }: { lang: Lang }) {
    const { d, contact } = useLang();
    const placeholder = DICT[lang].privacy.body[0];

    return (
        <>
            <section className="container-page grid items-start gap-10 site-section lg:grid-cols-[1fr_1.7fr]">
                <header className="lg:sticky lg:top-10">
                    <Breadcrumbs
                        items={[home(lang), { label: d.nav.privacy }]}
                    />
                    <h1 className="my-8 text-4xl font-black tracking-tight md:text-5xl">
                        {d.privacy.title}
                    </h1>
                    <nav
                        className="flex flex-wrap gap-6 text-sm font-bold text-brand-rust underline"
                        aria-label={d.privacy.title}
                    >
                        <a href="#policy">{d.nav.privacy}</a>
                        <a href="#privacy-contact">{d.nav.contact}</a>
                    </nav>
                </header>
                <div
                    id="policy"
                    className="grid max-w-[65ch] gap-5 border-l-2 border-brand-orange pl-5 text-lg leading-relaxed sm:pl-8"
                >
                    {d.privacy.body
                        .filter((paragraph) => paragraph !== placeholder)
                        .map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                        ))}
                    <div id="privacy-contact" className="border-t pt-4">
                        <a
                            href={contact.emailHref}
                            className="w-fit text-sm font-bold wrap-anywhere text-brand-rust underline underline-offset-4"
                        >
                            {contact.email}
                        </a>
                    </div>
                </div>
            </section>
        </>
    );
}
