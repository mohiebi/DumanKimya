import {
    ArrowDownToLine,
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    FileBadge,
    Maximize2,
} from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState } from 'react';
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
import { PageHeader } from './PageHeader';
import { QuoteBand } from './QuoteBand';
import { LocalLink } from './LocalLink';

export function CertificatesPage({ lang }: { lang: Lang }) {
    const { d, pages, preview, contact } = useLang();
    const labels = d.certificates;
    const [selectedId, setSelectedId] = useState<string>();
    const certificates = publishedCertificates(
        pages.certificates,
        preview === 'certificates',
    );

    const selected =
        certificates.find((item) => item.id === selectedId) ?? certificates[0];
    return (
        <>
            <PageHeader
                title={labels.title}
                sub={labels.sub}
                crumbs={[
                    { label: d.nav.home, to: PATHS.home[lang] },
                    { label: d.nav.certificates },
                ]}
            />
            <section
                id="certificate-documents"
                aria-labelledby="certificate-documents-title"
                className="container-page site-section"
            >
                <h2
                    id="certificate-documents-title"
                    className="mb-8 site-heading"
                >
                    {labels.documents}{' '}
                    <span
                        className="ml-3 font-light text-brand-rust"
                        aria-hidden="true"
                    >
                        {String(certificates.length).padStart(2, '0')}
                    </span>
                </h2>
                {selected ? (
                    <div className="document-library">
                        <div className="document-index">
                            {certificates.map((item, index) => (
                                <button
                                    type="button"
                                    key={item.id}
                                    aria-pressed={selected.id === item.id}
                                    aria-controls="document-preview"
                                    onClick={() => setSelectedId(item.id)}
                                >
                                    <span aria-hidden="true">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    {item.title[lang] ||
                                        item.title[lang === 'tr' ? 'en' : 'tr']}
                                </button>
                            ))}
                        </div>
                        <ul id="document-preview" aria-live="polite">
                            <CertificateCard
                                key={selected.id}
                                certificate={selected}
                                lang={lang}
                                labels={labels}
                                downloadLabel={d.cta.download}
                                requestLabel={d.products.notAvailable}
                                emailHref={contact.emailHref}
                            />
                        </ul>
                    </div>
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
            <QuoteBand />
        </>
    );
}

export function CertificateCarousel() {
    const { lang, d, pages, contact } = useLang();
    const documents = publishedCertificates(pages.certificates, false);
    const track = useRef<HTMLUListElement>(null);
    const id = useId();
    const [position, setPosition] = useState(0);
    const total = documents.length;
    const loop = total > 1;
    const active = Math.min(position, total - 1);
    const slides = loop
        ? [documents[total - 1], ...documents, documents[0]]
        : documents;

    useLayoutEffect(() => {
        const list = track.current;
        if (!list || !loop) return;
        list.scrollTo({ left: list.clientWidth, behavior: 'instant' });
    }, [loop, total]);

    function syncSlide(list: HTMLUListElement) {
        const width = list.clientWidth;
        if (!loop || !width) return;
        const offset = Math.max(
            0,
            Math.min(list.scrollLeft, list.scrollWidth - width),
        );
        const index = Math.round(offset / width);
        setPosition((index + total - 1) % total);

        // Only realign once the duplicate fully occupies the viewport.
        if (offset === 0 || offset === list.scrollWidth - width) {
            list.scrollTo({
                left: offset === 0 ? total * width : width,
                behavior: 'instant',
            });
        }
    }

    function move(step: number) {
        const list = track.current;
        if (!list || !loop) return;
        list.scrollTo({ left: (active + 1 + step) * list.clientWidth });
    }
    return (
        <section
            className="home-quality container-page site-dark"
            aria-labelledby={id + '-heading'}
        >
            <div className="quality-header">
                <div>
                    <p className="mb-4 site-kicker">{d.nav.certificates}</p>
                    <h2 className="site-heading" id={id + '-heading'}>
                        {d.home.certTitle}
                    </h2>
                </div>
                {total > 1 && (
                    <div className="quality-controls">
                        <button
                            type="button"
                            aria-controls={id}
                            aria-label={
                                lang === 'tr'
                                    ? 'Önceki sertifika'
                                    : 'Previous certificate'
                            }
                            onClick={() => move(-1)}
                        >
                            <ArrowLeft aria-hidden="true" />
                        </button>
                        <span aria-live="polite" aria-atomic="true">
                            {String(active + 1).padStart(2, '0')} /{' '}
                            {String(total).padStart(2, '0')}
                            <span className="sr-only">
                                {' '}
                                {documents[active].title[lang]}
                            </span>
                        </span>
                        <button
                            type="button"
                            aria-controls={id}
                            aria-label={
                                lang === 'tr'
                                    ? 'Sonraki sertifika'
                                    : 'Next certificate'
                            }
                            onClick={() => move(1)}
                        >
                            <ArrowRight aria-hidden="true" />
                        </button>
                    </div>
                )}
            </div>
            {total ? (
                <ul
                    id={id}
                    className="quality-track"
                    ref={track}
                    aria-label={d.certificates.documents}
                    tabIndex={0}
                    onScroll={(event) => syncSlide(event.currentTarget)}
                    onKeyDown={(event) => {
                        if (
                            event.key !== 'ArrowLeft' &&
                            event.key !== 'ArrowRight'
                        )
                            return;
                        event.preventDefault();
                        track.current?.focus({ preventScroll: true });
                        move(event.key === 'ArrowRight' ? 1 : -1);
                    }}
                >
                    {slides.map((certificate, index) => (
                        <CertificateCard
                            key={index + '-' + certificate.id}
                            inactive={loop && index !== active + 1}
                            certificate={certificate}
                            lang={lang}
                            labels={d.certificates}
                            downloadLabel={d.cta.download}
                            requestLabel={d.products.notAvailable}
                            emailHref={contact.emailHref}
                        />
                    ))}
                </ul>
            ) : (
                <p className="py-8">{d.corporate.certificatesEmpty}</p>
            )}
            <LocalLink
                className="catalogue-text-link mt-5"
                to={PATHS.certificates[lang]}
            >
                {d.home.certLink}
                <ArrowUpRight aria-hidden="true" className="size-4" />
            </LocalLink>
        </section>
    );
}

function CertificateCard({
    inactive = false,
    certificate,
    lang,
    labels,
    downloadLabel,
    requestLabel,
    emailHref,
}: {
    inactive?: boolean;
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
        <li className="certificate-card" inert={inactive}>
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
