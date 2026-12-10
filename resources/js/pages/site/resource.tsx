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
            <article>
                <header className="border-b bg-surface-alt">
                    <div className="container-page pt-6 pb-10 md:pt-8 md:pb-14">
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
                        <div className="mx-auto mt-8 max-w-4xl md:mt-12">
                            <span
                                aria-hidden="true"
                                className="mb-5 block h-1 w-12 bg-brand-orange"
                            />
                            <h1 className="site-heading break-words">
                                {title}
                            </h1>
                            {summary && (
                                <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-ink/80 sm:text-xl">
                                    {summary}
                                </p>
                            )}
                        </div>
                    </div>
                </header>
                <div className="container-page pb-16 md:pb-24">
                    {image && (
                        <figure className="mx-auto mt-6 max-w-6xl border-b-4 border-brand-orange md:mt-9">
                            <img
                                src={image.src}
                                alt={image.alt}
                                fetchPriority="high"
                                className="aspect-[16/10] w-full object-cover md:aspect-[2.4]"
                            />
                        </figure>
                    )}
                    <div className="mx-auto mt-9 max-w-[65ch] text-base text-ink sm:text-lg md:mt-14">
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
        </>
    );
}
