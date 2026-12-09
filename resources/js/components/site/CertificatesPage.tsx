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
            <section className="certificates-header bg-hero-bg site-dark">
                <div className="container-page">
                    <Breadcrumbs
                        items={[
                            { label: d.nav.home, to: PATHS.home[lang] },
                            { label: d.nav.certificates },
                        ]}
                    />
                    <div className="certificates-heading">
                        <h1>{labels.title}</h1>
                        <p>{labels.sub}</p>
                    </div>
                </div>
            </section>
            <section
                aria-label={labels.title}
                className="certificate-collection container-page"
            >
                {certificates.length > 0 ? (
                    <ul className="certificate-grid">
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
                    <div className="flex flex-wrap items-center justify-between gap-5 border-y py-6">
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
                        className="certificate-dialog max-h-[calc(100dvh-2rem)] overflow-auto bg-brand-white text-brand-charcoal sm:max-w-3xl"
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
                <h2>{title}</h2>
                {(issuer || validUntil) && (
                    <dl className="certificate-metadata">
                        {issuer && (
                            <div>
                                <dt className="sr-only">{labels.issuer}</dt>
                                <dd>{issuer}</dd>
                            </div>
                        )}
                        {validUntil && (
                            <div className="flex flex-wrap gap-x-1.5">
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
