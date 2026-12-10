import { ArrowUpRight, Download, FileText } from 'lucide-react';
import galleryCover from '@/assets/products/citric-acid-monohydrate.webp';
import { PATHS } from '@/i18n/config';
import { catalogueReaderPath } from '@/i18n/paths';
import { useLang } from '@/i18n/use-lang';
import { preview as previewMedia } from '@/routes/cms/pages/media';
import { catalogueDownload as downloadEn } from '@/routes/site/en';
import { catalogueDownload as downloadTr } from '@/routes/site/tr';
import { LocalLink } from './LocalLink';
import { PageHeader } from './PageHeader';

export function CataloguesPage() {
    const { d, lang, pages, preview } = useLang();
    const entries = pages.catalogues?.items ?? [];
    const download = lang === 'en' ? downloadEn : downloadTr;

    return (
        <>
            <PageHeader
                title={d.catalogues.title}
                sub={d.catalogues.sub}
                crumbs={[
                    { label: d.nav.home, to: PATHS.home[lang] },
                    { label: d.nav.catalogues },
                ]}
            />
            <section className="container-page site-section">
                {entries.length === 0 ? (
                    <p className="border bg-surface-alt p-6 text-muted-foreground">
                        {d.resources.empty}
                    </p>
                ) : (
                    <ul className="grid gap-5 md:grid-cols-2">
                        {entries.map((entry) => {
                            const { title, summary, pdf } = entry[lang];

                            if (entry.id === 'product-catalogue' && !preview) {
                                return (
                                    <li
                                        key={entry.id}
                                        className="relative isolate overflow-hidden bg-brand-charcoal site-dark md:col-span-2"
                                    >
                                        <img
                                            src={galleryCover}
                                            alt=""
                                            className="absolute inset-0 -z-20 size-full object-cover object-[center_66%]"
                                        />
                                        <div
                                            aria-hidden="true"
                                            className="absolute inset-0 -z-10 bg-linear-to-r from-hero-bg via-hero-bg/90 via-58% to-hero-bg/35 max-sm:bg-hero-bg/80"
                                        />
                                        <div className="flex min-h-[22rem] max-w-3xl flex-col items-start justify-center p-7 sm:p-12 lg:px-16">
                                            <span
                                                aria-hidden="true"
                                                className="mb-5 block h-1 w-12 bg-brand-orange"
                                            />
                                            <h2 className="site-heading">
                                                {title}
                                            </h2>
                                            {summary && (
                                                <p className="mt-4 max-w-md leading-relaxed text-hero-muted">
                                                    {summary}
                                                </p>
                                            )}
                                            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                                                <LocalLink
                                                    to={
                                                        catalogueReaderPath[
                                                            lang
                                                        ]
                                                    }
                                                    className="catalogue-primary"
                                                >
                                                    {d.catalogues.readOnline}
                                                    <ArrowUpRight
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </LocalLink>
                                                {pdf && (
                                                    <a
                                                        href={download.url(
                                                            entry.id,
                                                        )}
                                                        download
                                                        className="catalogue-text-link"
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
                                    </li>
                                );
                            }

                            return (
                                <li
                                    key={entry.id}
                                    className="flex min-w-0 flex-col items-start border bg-surface-alt p-6 sm:p-8"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="mb-5 inline-grid size-12 place-items-center border bg-brand-white text-brand-rust"
                                    >
                                        <FileText className="size-5" />
                                    </span>
                                    <h2 className="text-xl font-black break-words sm:text-2xl">
                                        {title}
                                    </h2>
                                    {summary && (
                                        <p className="mt-3 mb-5 leading-relaxed text-muted-foreground">
                                            {summary}
                                        </p>
                                    )}
                                    {pdf && (
                                        <a
                                            href={
                                                preview === 'catalogues'
                                                    ? previewMedia.url([
                                                          'catalogues',
                                                          pdf,
                                                      ])
                                                    : download.url(entry.id)
                                            }
                                            download
                                            aria-label={`${d.resources.download} · ${title}`}
                                            className="mt-auto inline-flex min-h-11 items-center gap-2 bg-brand-rust px-4 font-bold text-brand-white hover:bg-brand-charcoal"
                                        >
                                            <Download
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            {d.resources.download}
                                        </a>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>
        </>
    );
}
