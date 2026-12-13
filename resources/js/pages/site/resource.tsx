import { QuoteBand } from '@/components/site/QuoteBand';
import { ArrowLeft } from 'lucide-react';
import { ArticleBody } from '@/components/site/ArticlesPage';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { LocalLink } from '@/components/site/LocalLink';
import { articleImage } from '@/data/articles';
import { PATHS, type Lang } from '@/i18n/config';
import { articlePath } from '@/i18n/paths';
import { SiteHead } from '@/i18n/seo';
import { useLang, type PageEntry } from '@/i18n/use-lang';

export default function SiteResource({
    entry,
    lang,
}: {
    entry: PageEntry;
    lang: Lang;
}) {
    const { d } = useLang();
    const { title = '', summary = '', body } = entry[lang];
    const image = articleImage(entry, lang);

    return (
        <>
            <SiteHead
                lang={lang}
                path={articlePath(lang, entry)}
                alternates={{
                    en: articlePath('en', entry),
                    tr: articlePath('tr', entry),
                }}
                title={title ?? ''}
                description={summary ?? ''}
                type="article"
            />
            <article className="story">
                <div className="story-progress" aria-hidden="true" />
                <header className="story-intro site-dark">
                    <div className="container-page pt-10">
                        <Breadcrumbs
                            items={[
                                { label: d.nav.home, to: PATHS.home[lang] },
                                {
                                    label: d.nav.articles,
                                    to: PATHS.articles[lang],
                                },
                                { label: title ?? '' },
                            ]}
                        />
                        <div className="mx-auto max-w-5xl py-10 md:py-20">
                            <h1 className="site-heading wrap-anywhere">
                                {title}
                            </h1>
                            <p className="mt-6 max-w-3xl text-xl font-light md:text-2xl">
                                {summary}
                            </p>
                        </div>
                    </div>
                </header>
                {image && (
                    <figure>
                        <img
                            src={image.src}
                            alt={image.alt}
                            fetchPriority="high"
                            className="h-[clamp(16rem,55svh,42rem)] w-full object-cover"
                        />
                    </figure>
                )}
                <div className="container-page site-section">
                    <div className="mx-auto max-w-[65ch] border-l-2 border-brand-orange pl-5 text-base text-ink sm:pl-9 sm:text-lg">
                        {body && <ArticleBody body={body} />}
                        <div className="mt-10 border-t pt-4 md:mt-14">
                            <LocalLink
                                to={PATHS.articles[lang]}
                                className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-rust underline-offset-4 hover:underline"
                            >
                                <ArrowLeft
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                {d.resources.backToArticles}
                            </LocalLink>
                        </div>
                    </div>
                </div>
            </article>
            <QuoteBand />
        </>
    );
}
