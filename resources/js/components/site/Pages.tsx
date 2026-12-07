import {
    CheckCircle2,
    FileText,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
} from 'lucide-react';
import { PATHS, type Lang } from '@/i18n/config';
import { DICT } from '@/i18n/dict';
import { useLang } from '@/i18n/use-lang';
import { productPath, type Product } from '@/data/products';
import { publishedIndustries } from '@/data/industries';
import { LocalLink } from '@/components/site/LocalLink';
import { ProductCard, IndustryItem } from '@/components/site/Cards';
import { QuoteBand } from '@/components/site/QuoteBand';
import { QuoteForm } from '@/components/site/QuoteForm';
import { PageHeader } from '@/components/site/PageHeader';
import { Placeholder } from '@/components/site/Placeholder';
import { aboutPhotos } from '@/data/facility';
import { Hero } from '@/components/site/Hero';
import { CertificateWall } from '@/components/site/CertificateWall';

const home = (lang: Lang) => ({
    label: DICT[lang].nav.home,
    to: PATHS.home[lang],
});

export function HomePage({ lang }: { lang: Lang }) {
    const { d, pages, catalog } = useLang();
    return (
        <>
            <Hero />
            <section className="container-page py-14 md:py-20">
                <h2 className="text-3xl font-black">{d.home.productsTitle}</h2>
                <p className="mt-3 text-muted-foreground">
                    {d.home.productsSub}
                </p>
                <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
                    {catalog.map((p) => (
                        <ProductCard key={p.id} product={p} />
                    ))}
                </div>
            </section>
            <section className="border-y bg-surface-alt">
                <div className="container-page flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
                    <p className="flex items-center gap-3 text-xl font-bold">
                        <CheckCircle2
                            className="size-6 text-primary"
                            aria-hidden="true"
                        />
                        {d.home.certTitle}
                    </p>
                    <LocalLink
                        to={PATHS.certificates[lang]}
                        className="font-bold text-primary hover:underline"
                    >
                        {d.home.certLink}
                    </LocalLink>
                </div>
            </section>
            <section className="container-page py-14 md:py-20">
                <h2 className="text-3xl font-black">
                    {d.home.industriesTitle}
                </h2>
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
                    {publishedIndustries(pages.industries).map((i) => (
                        <IndustryItem key={i.id} industry={i} />
                    ))}
                </div>
            </section>
            <section className="border-t bg-surface-alt">
                <div className="container-page py-14 md:py-20">
                    <h2 className="text-3xl font-black">
                        {d.home.valuesTitle}
                    </h2>
                    <div className="mt-8 grid gap-8 md:grid-cols-3">
                        {d.home.values.map((v) => (
                            <div
                                key={v.title}
                                className="border-l-2 border-primary pl-5"
                            >
                                <h3 className="text-lg font-bold">{v.title}</h3>
                                <p className="mt-2 text-muted-foreground">
                                    {v.text}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
            <QuoteBand />
        </>
    );
}

export function ProductsPage({ lang }: { lang: Lang }) {
    const { d, catalog } = useLang();
    return (
        <>
            <PageHeader
                title={d.products.title}
                sub={d.products.sub}
                crumbs={[home(lang), { label: d.nav.products }]}
            />
            <section className="container-page py-12 md:py-16">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {catalog.map((p) => (
                        <ProductCard key={p.id} product={p} />
                    ))}
                </div>
            </section>
            <QuoteBand />
        </>
    );
}

export function ProductPage({
    lang,
    product,
}: {
    lang: Lang;
    product: Product;
}) {
    const { d, pages } = useLang();
    const p = d.products;
    const specs: [string, string][] = [
        [p.cas, product.specs.cas ?? p.tbd],
        [p.grade, product.specs.grade?.[lang] ?? p.tbd],
        [p.packaging, product.specs.packaging?.[lang] ?? p.tbd],
    ];
    const docs = [
        ['tds', p.tds],
        ['sds', p.sds],
        ['coa', p.coa],
    ] as const;
    return (
        <>
            <PageHeader
                title={product.name[lang]}
                sub={product.summary[lang]}
                crumbs={[
                    home(lang),
                    { label: d.nav.products, to: PATHS.products[lang] },
                    { label: product.name[lang] },
                ]}
            >
                <p className="mt-4 font-display text-xl font-bold text-highlight">
                    {product.formula}
                </p>
            </PageHeader>
            <div className="container-page grid gap-12 py-12 md:py-16 lg:grid-cols-[1fr_1.1fr]">
                <div className="space-y-10">
                    <section>
                        <h2 className="text-xl font-bold">{p.specs}</h2>
                        <dl className="mt-4 divide-y rounded-lg border">
                            {specs.map(([k, v]) => (
                                <div
                                    key={k}
                                    className="grid grid-cols-2 gap-4 px-4 py-3 text-sm"
                                >
                                    <dt className="text-muted-foreground">
                                        {k}
                                    </dt>
                                    <dd>{v}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                    <section>
                        <h2 className="text-xl font-bold">{p.industries}</h2>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            {publishedIndustries(pages.industries)
                                .filter((i) =>
                                    product.industries.includes(i.id),
                                )
                                .map((i) => (
                                    <IndustryItem key={i.id} industry={i} />
                                ))}
                        </div>
                    </section>
                    <section>
                        <h2 className="text-xl font-bold">{p.downloads}</h2>
                        <ul className="mt-4 space-y-2">
                            {docs.map(([k, label]) => {
                                const href = product.documents[k];
                                return (
                                    <li
                                        key={k}
                                        className="flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-sm"
                                    >
                                        <span className="flex items-center gap-2">
                                            <FileText
                                                className="size-4 text-highlight"
                                                aria-hidden="true"
                                            />
                                            {label}
                                        </span>
                                        {href ? (
                                            <a
                                                href={href}
                                                download
                                                className="font-bold text-primary"
                                            >
                                                {d.cta.download}
                                            </a>
                                        ) : (
                                            <span className="text-muted-foreground">
                                                {p.notAvailable}
                                            </span>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                </div>
                <section
                    className="rounded-lg border bg-card p-6 md:p-8"
                    aria-labelledby="quote-title"
                >
                    <h2 id="quote-title" className="text-2xl font-black">
                        {p.quotePanel}
                    </h2>
                    <p className="mt-2 mb-6 text-muted-foreground">
                        {p.quotePanelSub}
                    </p>
                    <QuoteForm preselect={product.id} />
                </section>
            </div>
        </>
    );
}

export function IndustriesPage({ lang }: { lang: Lang }) {
    const { d, pages, catalog } = useLang();
    return (
        <>
            <PageHeader
                title={d.industries.title}
                sub={d.industries.sub}
                crumbs={[home(lang), { label: d.nav.industries }]}
            />
            <section className="container-page grid gap-5 py-12 md:grid-cols-2 md:py-16">
                {publishedIndustries(pages.industries).map((i) => {
                    const used = catalog.filter((p) =>
                        p.industries.includes(i.id),
                    );
                    return (
                        <article
                            key={i.id}
                            className="rounded-lg border bg-card p-6"
                        >
                            <IndustryItem industry={i} showText />
                            <p className="mt-4 text-sm font-bold text-muted-foreground">
                                {d.industries.productsUsed}
                            </p>
                            <ul className="mt-2 flex flex-wrap gap-2">
                                {used.map((p) => (
                                    <li key={p.id}>
                                        <LocalLink
                                            to={productPath(lang, p)}
                                            className="inline-block rounded-full border px-3 py-1 text-sm hover:border-primary hover:text-primary"
                                        >
                                            {p.name[lang]}
                                        </LocalLink>
                                    </li>
                                ))}
                            </ul>
                        </article>
                    );
                })}
            </section>
            <QuoteBand />
        </>
    );
}

export function CertificatesPage({ lang }: { lang: Lang }) {
    const { d } = useLang();
    return (
        <>
            <PageHeader
                title={d.certificates.title}
                sub={d.certificates.sub}
                crumbs={[home(lang), { label: d.nav.certificates }]}
            />
            <CertificateWall />
            <QuoteBand />
        </>
    );
}

export function AboutPage({ lang }: { lang: Lang }) {
    const { d, pages, preview, contact } = useLang();
    const photos = aboutPhotos(pages.about, preview === 'about');
    const facts = [
        [d.about.registeredName, contact.companyName],
        ...d.about.facts.map(([label, value], index) => [
            label,
            index === 1 && value === DICT[lang].about.facts[1][1]
                ? contact.address
                : value,
        ]),
        [d.about.taxNumber, contact.taxNumber],
    ];
    return (
        <>
            <PageHeader
                title={d.about.title}
                sub={d.about.sub}
                crumbs={[home(lang), { label: d.nav.about }]}
            />
            <section className="container-page grid gap-12 py-12 md:py-16 lg:grid-cols-2">
                <div className="space-y-5 text-lg">
                    {d.about.body.map((t) => (
                        <p key={t}>{t}</p>
                    ))}
                    <h2 className="pt-4 text-xl font-bold">
                        {d.about.factsTitle}
                    </h2>
                    <dl className="divide-y rounded-lg border text-base">
                        {facts.map(([k, v]) => (
                            <div
                                key={k}
                                className="grid grid-cols-2 gap-4 px-4 py-3"
                            >
                                <dt className="text-muted-foreground">{k}</dt>
                                <dd>{v}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
                <img
                    src={photos.main}
                    alt={d.about.image}
                    className="aspect-[4/5] w-full rounded-lg object-cover lg:aspect-auto lg:h-full"
                    loading="lazy"
                />
            </section>
            <section className="border-t bg-surface-alt">
                <div className="container-page py-12 md:py-16">
                    <h2 className="text-3xl font-black">
                        {d.about.galleryTitle}
                    </h2>
                    <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
                        {photos.gallery.map((src, i) => (
                            <figure
                                key={i}
                                className={
                                    i === 0 ? 'col-span-2 row-span-2' : ''
                                }
                            >
                                <img
                                    src={src}
                                    alt={d.about.gallery[i]}
                                    className="aspect-square h-full w-full rounded-lg object-cover"
                                    loading="lazy"
                                />
                            </figure>
                        ))}
                    </div>
                </div>
            </section>
            <QuoteBand />
        </>
    );
}

export function ContactPage({ lang }: { lang: Lang }) {
    const { d, contact } = useLang();
    const rows = [
        { Icon: MapPin, label: d.contact.address, value: contact.address },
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
            <div className="container-page grid gap-12 py-12 md:py-16 lg:grid-cols-[1.4fr_1fr]">
                <section aria-labelledby="form-title">
                    <h2 id="form-title" className="mb-6 text-2xl font-black">
                        {d.contact.formTitle}
                    </h2>
                    <QuoteForm />
                </section>
                <aside className="space-y-6">
                    <p className="font-bold">{contact.companyName}</p>
                    <ul className="space-y-5">
                        {rows
                            .filter(({ value }) => value)
                            .map(({ Icon, label, value, href }) => (
                                <li key={label} className="flex gap-3">
                                    <Icon
                                        className="mt-0.5 size-5 shrink-0 text-primary"
                                        aria-hidden="true"
                                    />
                                    <div>
                                        <p className="text-sm text-muted-foreground">
                                            {label}
                                        </p>
                                        {href ? (
                                            <a
                                                href={href}
                                                className="font-medium"
                                            >
                                                {value}
                                            </a>
                                        ) : (
                                            <p className="font-medium">
                                                {value}
                                            </p>
                                        )}
                                    </div>
                                </li>
                            ))}
                    </ul>
                    {contact.mapUrl ? (
                        <a
                            href={contact.mapUrl}
                            className="font-bold text-primary underline"
                            target="_blank"
                            rel="noreferrer"
                        >
                            {d.contact.map}
                        </a>
                    ) : (
                        <Placeholder
                            label={d.contact.map}
                            className="aspect-[4/3] w-full"
                        />
                    )}
                </aside>
            </div>
        </>
    );
}

export function PrivacyPage({ lang }: { lang: Lang }) {
    const { d } = useLang();
    return (
        <>
            <PageHeader
                title={d.privacy.title}
                crumbs={[home(lang), { label: d.nav.privacy }]}
            />
            <section className="container-page max-w-3xl space-y-4 py-12 text-lg md:py-16">
                {d.privacy.body.map((t) => (
                    <p key={t}>{t}</p>
                ))}
            </section>
        </>
    );
}
