import { ArrowUpRight, Download, FileText } from 'lucide-react';
import { PATHS, RESOURCE_SECTIONS, type ResourceSection } from '@/i18n/config';
import { resourceEntryPath } from '@/i18n/paths';
import { useLang } from '@/i18n/use-lang';
import { preview as previewMedia } from '@/routes/cms/pages/media';
import { show as showMedia } from '@/routes/site/media';
import { catalogueDownload as downloadEn } from '@/routes/site/en';
import { catalogueDownload as downloadTr } from '@/routes/site/tr';
import { LocalLink } from './LocalLink';
import { PageHeader } from './PageHeader';

export function ResourcesPage({ section }: { section: ResourceSection }) {
    const { d, lang, pages, preview } = useLang();
    const currentPreview = preview === section;
    const entries = pages[section]?.items ?? [];
    const download = lang === 'en' ? downloadEn : downloadTr;

    return (
        <>
            <PageHeader
                title={d[section].title}
                sub={d[section].sub}
                crumbs={[
                    { label: d.nav.home, to: PATHS.home[lang] },
                    { label: d.nav[section] },
                ]}
            />
            <section className="container-page site-section">
                <nav
                    aria-label={d.resources.navLabel}
                    className="mb-8 flex flex-wrap gap-x-6 border-b"
                >
                    {RESOURCE_SECTIONS.map((key) => (
                        <LocalLink
                            key={key}
                            to={PATHS[key][lang]}
                            aria-current={key === section ? 'page' : undefined}
                            className="inline-flex min-h-11 items-center border-b-2 border-transparent px-1 text-sm font-bold text-muted-foreground hover:text-ink aria-[current=page]:border-brand-orange aria-[current=page]:text-ink"
                        >
                            {d.nav[key]}
                        </LocalLink>
                    ))}
                </nav>
                {entries.length === 0 ? (
                    <p className="border bg-surface-alt p-6 text-muted-foreground">
                        {d.resources.empty}
                    </p>
                ) : (
                    <ul className="grid gap-5 md:grid-cols-2">
                        {entries.map((entry) => {
                            const { title, summary, body, pdf } = entry[lang];
                            const image = entry.shared?.image;

                            return (
                                <li
                                    key={entry.id}
                                    className="flex min-w-0 flex-col overflow-hidden border bg-surface-alt"
                                >
                                    {image && (
                                        <img
                                            src={(currentPreview
                                                ? previewMedia
                                                : showMedia
                                            ).url([section, image])}
                                            alt=""
                                            loading="lazy"
                                            className="aspect-video w-full object-cover"
                                        />
                                    )}
                                    <div className="flex flex-1 flex-col items-start p-6 sm:p-8">
                                        {section === 'catalogues' && (
                                            <span
                                                aria-hidden="true"
                                                className="mb-5 inline-grid size-12 place-items-center border bg-brand-white text-brand-rust"
                                            >
                                                <FileText className="size-5" />
                                            </span>
                                        )}
                                        <h2 className="text-xl font-black break-words sm:text-2xl">
                                            {title}
                                        </h2>
                                        {summary && (
                                            <p className="mt-3 mb-5 leading-relaxed text-muted-foreground">
                                                {summary}
                                            </p>
                                        )}
                                        {section === 'catalogues' ? (
                                            pdf && (
                                                <a
                                                    href={
                                                        currentPreview
                                                            ? previewMedia.url([
                                                                  section,
                                                                  pdf,
                                                              ])
                                                            : download.url(
                                                                  entry.id,
                                                              )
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
                                            )
                                        ) : currentPreview ? (
                                            body && (
                                                <details className="mt-auto">
                                                    <summary className="cursor-pointer py-2 font-bold">
                                                        {d.resources.preview}
                                                    </summary>
                                                    <ResourceBody body={body} />
                                                </details>
                                            )
                                        ) : (
                                            <LocalLink
                                                to={resourceEntryPath(
                                                    lang,
                                                    section,
                                                    entry,
                                                )}
                                                aria-label={`${d.resources.read} · ${title}`}
                                                className="mt-auto inline-flex min-h-11 items-center gap-2 font-bold text-primary underline-offset-4 hover:underline"
                                            >
                                                {d.resources.read}
                                                <ArrowUpRight
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </LocalLink>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>
        </>
    );
}

export function ResourceBody({ body }: { body: string }) {
    return (
        <p className="text-base leading-relaxed break-words whitespace-pre-wrap sm:text-lg">
            {body}
        </p>
    );
}
