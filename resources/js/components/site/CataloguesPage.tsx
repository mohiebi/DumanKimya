import { Download, FileText } from 'lucide-react';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { preview as previewMedia } from '@/routes/cms/pages/media';
import { catalogueDownload as downloadEn } from '@/routes/site/en';
import { catalogueDownload as downloadTr } from '@/routes/site/tr';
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
