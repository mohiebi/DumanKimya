import {
    ArrowDownToLine,
    ArrowUpRight,
    FileBadge,
    Maximize2,
} from 'lucide-react';
import { Button } from '@/components/site/ui/button';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { publishedCertificates, type Certificate } from '@/data/certificates';
import { PATHS, type Lang } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { Breadcrumbs } from './Breadcrumbs';
import { LocalLink } from './LocalLink';

export function CertificatesPage({ lang }: { lang: Lang }) {
    const { d, pages, preview, contact } = useLang();
    const labels = d.certificates;
    const certificates = publishedCertificates(
        pages.certificates,
        preview === 'certificates',
    );

    return (
        <>
            <header className="container-page pt-10">
                <Breadcrumbs
                    items={[
                        { label: d.nav.home, to: PATHS.home[lang] },
                        { label: d.nav.certificates },
                    ]}
                />
                <div className="mt-10 flex items-end justify-between gap-5 border-b-2 border-ink pb-6">
                    <h1 className="min-w-0 site-heading wrap-anywhere">
                        {labels.title}
                    </h1>
                    <span
                        className="text-4xl font-light text-brand-rust md:text-7xl"
                        aria-hidden="true"
                    >
                        {String(certificates.length).padStart(2, '0')}
                    </span>
                </div>
                <p className="mt-5 max-w-xl text-lg">{labels.sub}</p>
            </header>
            <section
                id="certificate-documents"
                aria-labelledby="certificate-documents-title"
                className="container-page site-section"
            >
                <h2
                    id="certificate-documents-title"
                    className="mb-8 site-heading"
                >
                    {labels.documents}
                </h2>
                {certificates.length > 0 ? (
                    <ul className="archive grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
                        {certificates.map((certificate) => (
                            <CertificateCard
                                key={certificate.id}
                                certificate={certificate}
                                lang={lang}
                                labels={labels}
                                downloadLabel={d.cta.download}
                                requestLabel={d.products.notAvailable}
                                emailHref={contact.emailHref}
                            />
                        ))}
                    </ul>
                ) : (
                    <div className="flex min-h-44 flex-wrap items-center justify-between gap-5 border-y bg-surface-alt px-6 py-8 md:px-10">
                        <p className="text-muted-foreground">
                            {d.corporate.certificatesEmpty}
                        </p>
                        <LocalLink
                            to={PATHS.contact[lang]}
                            className="certificate-download"
                        >
                            {d.corporate.contactSales}
                            <ArrowUpRight
                                aria-hidden="true"
                                className="size-4"
                            />
                        </LocalLink>
                    </div>
                )}
            </section>
        </>
    );
}

function CertificateCard({
    certificate,
    lang,
    labels,
    downloadLabel,
    requestLabel,
    emailHref,
}: {
    certificate: Certificate;
    lang: Lang;
    labels: ReturnType<typeof useLang>['d']['certificates'];
    downloadLabel: string;
    requestLabel: string;
    emailHref: string;
}) {
    const {
        title: localizedTitle,
        issuer,
        validUntil,
        image,
        pdf,
    } = certificate;
    const title =
        localizedTitle[lang] || localizedTitle[lang === 'en' ? 'tr' : 'en'];
    const downloadName = `${downloadLabel} · ${title}`;

    return (
        <li className="certificate-card">
            {image ? (
                <Dialog>
                    <DialogTrigger asChild>
                        <button
                            className="certificate-matte"
                            type="button"
                            aria-label={`${labels.open} · ${title}`}
                        >
                            <img
                                src={image}
                                alt=""
                                loading="lazy"
                                decoding="async"
                            />
                            <span
                                className="certificate-expand"
                                aria-hidden="true"
                            >
                                <Maximize2 className="size-4" />
                            </span>
                        </button>
                    </DialogTrigger>
                    <DialogContent
                        className="certificate-dialog top-0 right-0 left-auto h-dvh max-w-full translate-x-0 translate-y-0 content-start overflow-auto rounded-none bg-brand-white text-brand-charcoal sm:max-w-2xl"
                        closeLabel={labels.closeView}
                        aria-describedby={undefined}
                    >
                        <DialogTitle className="pr-10 leading-snug">
                            {title}
                        </DialogTitle>
                        <img
                            src={image}
                            alt={title}
                            className="max-h-[67dvh] w-full object-contain"
                        />
                        {pdf && (
                            <Button
                                asChild
                                size="lg"
                                className="w-fit justify-self-end"
                            >
                                <a
                                    href={pdf}
                                    download
                                    aria-label={downloadName}
                                >
                                    <ArrowDownToLine aria-hidden="true" />
                                    {downloadLabel}
                                </a>
                            </Button>
                        )}
                    </DialogContent>
                </Dialog>
            ) : (
                <div className="certificate-matte" aria-hidden="true">
                    <FileBadge
                        className="size-14 text-brand-rust"
                        strokeWidth={1.4}
                    />
                </div>
            )}
            <div className="certificate-caption">
                <h3>{title}</h3>
                {(issuer || validUntil) && (
                    <dl className="certificate-metadata">
                        {issuer && (
                            <div>
                                <dt>{labels.issuer}</dt>
                                <dd>{issuer}</dd>
                            </div>
                        )}
                        {validUntil && (
                            <div>
                                <dt>{labels.validity}</dt>
                                <dd>
                                    <CertificateDate
                                        value={validUntil}
                                        lang={lang}
                                    />
                                </dd>
                            </div>
                        )}
                    </dl>
                )}
                {pdf ? (
                    <a
                        href={pdf}
                        download
                        aria-label={downloadName}
                        className="certificate-download"
                    >
                        <ArrowDownToLine
                            aria-hidden="true"
                            className="size-4"
                        />
                        {downloadLabel}
                    </a>
                ) : (
                    <a
                        href={`${emailHref}?subject=${encodeURIComponent(title)}`}
                        className="certificate-download"
                    >
                        {requestLabel}
                        <ArrowUpRight aria-hidden="true" className="size-4" />
                    </a>
                )}
            </div>
        </li>
    );
}

function CertificateDate({ value, lang }: { value: string; lang: Lang }) {
    const date = new Date(`${value}T00:00:00Z`);
    if (
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        return value;
    }

    return (
        <time dateTime={value}>
            {new Intl.DateTimeFormat(lang, {
                dateStyle: 'long',
                timeZone: 'UTC',
            }).format(date)}
        </time>
    );
}
