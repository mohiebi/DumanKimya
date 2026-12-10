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
            <header className="border-b bg-surface-alt">
                <div className="container-page pt-6 pb-10 md:pt-8 md:pb-12">
                    <Breadcrumbs
                        items={[
                            { label: d.nav.home, to: PATHS.home[lang] },
                            { label: d.nav.articles },
                        ]}
                    />
                    <div className="mt-8 grid gap-5 md:mt-12 md:grid-cols-[1fr_21rem] md:items-end lg:grid-cols-[1fr_26rem]">
                        <h1 className="border-l-4 border-brand-orange pl-4 text-5xl leading-[0.94] font-black tracking-[-0.06em] break-words sm:text-7xl lg:text-[5.5rem]">
                            {d.articles.title}
                        </h1>
                        <p className="max-w-sm text-base leading-relaxed text-ink/80 md:pb-0.5 md:text-lg">
                            {d.articles.sub}
                        </p>
                    </div>
                </div>
            </header>
            <div className="container-page pt-7 pb-16 md:pt-10 md:pb-24">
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
                            className="border-b border-ink pb-4 text-2xl font-black tracking-tight sm:text-3xl"
                        >
                            {d.resources.moreArticles}
                        </h2>
                        <ul>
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
            className={cn(
                'group relative min-w-0 overflow-hidden',
                lead
                    ? 'grid border-b-4 border-brand-orange bg-brand-charcoal site-dark'
                    : 'grid gap-5 border-b py-6 sm:items-center sm:py-7',
                image &&
                    (lead
                        ? 'md:grid-cols-[1.3fr_1fr]'
                        : 'grid-cols-[5.5rem_minmax(0,1fr)] sm:grid-cols-[11rem_minmax(0,1fr)] md:gap-8'),
            )}
        >
            {image && (
                <div
                    className={cn(
                        'relative overflow-hidden bg-surface-alt',
                        lead
                            ? 'aspect-[16/10] md:aspect-auto md:min-h-[23rem]'
                            : 'aspect-[4/3]',
                    )}
                >
                    <img
                        src={image.src}
                        alt={image.alt}
                        loading={lead ? undefined : 'lazy'}
                        fetchPriority={lead ? 'high' : undefined}
                        className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.025]"
                    />
                </div>
            )}
            <div
                className={cn(
                    'flex min-w-0 flex-col items-start justify-center',
                    lead && 'px-6 py-7 sm:px-9 sm:py-10 lg:px-11 lg:py-12',
                )}
            >
                <Heading
                    className={cn(
                        'font-black tracking-tight break-words',
                        lead
                            ? 'max-w-[19ch] text-3xl leading-[1.06] text-balance sm:text-4xl xl:text-5xl'
                            : 'text-lg leading-tight sm:text-2xl',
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
