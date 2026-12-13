import { ArrowUpRight } from 'lucide-react';
import { articleImage } from '@/data/articles';
import { PATHS } from '@/i18n/config';
import { articlePath } from '@/i18n/paths';
import { useLang, type PageEntry } from '@/i18n/use-lang';
import { cn } from '@/lib/utils';
import { Breadcrumbs } from './Breadcrumbs';
import { LocalLink } from './LocalLink';

export function ArticlesPage() {
    const { d, lang, pages } = useLang();
    const [lead, ...articles] = (pages.articles?.items ?? []).filter(
        (entry) => entry[lang]?.title,
    );

    return (
        <>
            <header className="container-page pt-10 pb-8">
                <Breadcrumbs
                    items={[
                        { label: d.nav.home, to: PATHS.home[lang] },
                        { label: d.nav.articles },
                    ]}
                />
                <div className="mt-8 grid items-end gap-6 border-t-4 border-brand-orange pt-5 md:grid-cols-[1.4fr_1fr]">
                    <h1 className="text-[clamp(3rem,10vw,10rem)] leading-none font-black tracking-[-0.06em] wrap-anywhere">
                        {d.articles.title}
                    </h1>
                    <p className="max-w-md text-xl font-light md:pb-3">
                        {d.articles.sub}
                    </p>
                </div>
            </header>
            <div className="container-page pb-16 md:pb-24">
                {lead ? (
                    <ArticleListing entry={lead} lead />
                ) : (
                    <p className="border-b pb-8 text-muted-foreground">
                        {d.resources.empty}
                    </p>
                )}
                {articles.length > 0 && (
                    <section
                        className="mt-14 md:mt-20"
                        aria-labelledby="more-articles"
                    >
                        <h2
                            id="more-articles"
                            className="border-b border-ink pb-5 site-heading"
                        >
                            {d.resources.moreArticles}
                        </h2>
                        <ul className="journal-grid">
                            {articles.map((entry) => (
                                <li key={entry.id}>
                                    <ArticleListing entry={entry} />
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </>
    );
}

function ArticleListing({
    entry,
    lead = false,
}: {
    entry: PageEntry;
    lead?: boolean;
}) {
    const { d, lang, preview } = useLang();
    const draft = preview === 'articles';
    const { title, summary, body } = entry[lang];
    const image = articleImage(entry, lang, draft);
    const Heading = lead ? 'h2' : 'h3';

    return (
        <article
            onPointerMove={
                lead && !draft && image
                    ? (event) => {
                          if (event.pointerType !== 'mouse') return;
                          const element = event.currentTarget;
                          const rect = element.getBoundingClientRect();
                          element.style.setProperty(
                              '--pointer-x',
                              Math.min(
                                  rect.width - 140,
                                  event.clientX - rect.left + 18,
                              ) + 'px',
                          );
                          element.style.setProperty(
                              '--pointer-y',
                              Math.max(4, event.clientY - rect.top - 54) + 'px',
                          );
                      }
                    : undefined
            }
            className={cn(
                'article-listing group relative min-w-0 overflow-hidden',
                lead
                    ? 'grid border-b-4 border-brand-orange bg-hero-bg site-dark'
                    : 'grid gap-5 border-b py-7 sm:items-center md:py-9',
                lead &&
                    image &&
                    'photo-section min-h-[clamp(23rem,62svh,43rem)]',
                !lead &&
                    image &&
                    'sm:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)] md:gap-10',
            )}
        >
            {lead && !draft && image && (
                <span className="story-cursor" aria-hidden="true">
                    {d.resources.read}
                </span>
            )}
            {image && (
                <div
                    className={cn(
                        lead
                            ? 'photo-section-image'
                            : 'relative aspect-[16/10] max-h-60 overflow-hidden bg-surface-alt',
                    )}
                >
                    <img
                        src={image.src}
                        alt={image.alt}
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
                    />
                </div>
            )}
            <div
                className={cn(
                    'flex min-w-0 flex-col items-start justify-center',
                    lead && 'px-6 py-8 sm:px-9 sm:py-12 lg:px-14 lg:py-16',
                )}
            >
                <Heading
                    className={cn(
                        'font-black tracking-tight break-words',
                        lead
                            ? 'max-w-[20ch] text-4xl leading-[1.02] text-balance sm:text-5xl xl:text-6xl'
                            : 'text-xl leading-tight sm:text-3xl',
                    )}
                >
                    {title}
                </Heading>
                {summary && (
                    <p
                        className={cn(
                            'mt-3 max-w-[54ch] text-sm leading-relaxed sm:text-base',
                            lead ? 'text-hero-muted' : 'text-muted-foreground',
                        )}
                    >
                        {summary}
                    </p>
                )}
                {draft ? (
                    body && (
                        <details className="mt-4 max-w-full">
                            <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">
                                {d.resources.preview}
                            </summary>
                            <ArticleBody body={body} />
                        </details>
                    )
                ) : (
                    <LocalLink
                        to={articlePath(lang, entry)}
                        aria-label={`${d.resources.read} · ${title}`}
                        className={cn(
                            'mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold underline-offset-4 after:absolute after:inset-0 hover:underline focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand-orange',
                            lead ? 'text-brand-amber' : 'text-brand-rust',
                        )}
                    >
                        {d.resources.read}
                        <ArrowUpRight
                            aria-hidden="true"
                            className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                    </LocalLink>
                )}
            </div>
        </article>
    );
}

export function ArticleBody({ body }: { body: string }) {
    return (
        <div className="space-y-5 leading-[1.8] break-words">
            {body
                .trim()
                .split(/\r?\n\s*\r?\n/)
                .map((paragraph, index) => (
                    <p key={index} className="whitespace-pre-line">
                        {paragraph}
                    </p>
                ))}
        </div>
    );
}
