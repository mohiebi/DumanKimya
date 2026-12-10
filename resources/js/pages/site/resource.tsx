import { PageHeader } from '@/components/site/PageHeader';
import { ResourceBody } from '@/components/site/ResourcesPage';
import { PATHS, type EditorialSection, type Lang } from '@/i18n/config';
import { resourceEntryPath } from '@/i18n/paths';
import { SiteHead } from '@/i18n/seo';
import { useLang, type PageEntry } from '@/i18n/use-lang';
import { show } from '@/routes/site/media';

export default function SiteResource({
    entry,
    lang,
    section,
}: {
    entry: PageEntry;
    lang: Lang;
    section: EditorialSection;
}) {
    const { d } = useLang();
    const { title = '', summary = '', body } = entry[lang];
    const image = entry.shared?.image;

    return (
        <>
            <SiteHead
                lang={lang}
                path={resourceEntryPath(lang, section, entry)}
                alternates={{
                    en: resourceEntryPath('en', section, entry),
                    tr: resourceEntryPath('tr', section, entry),
                }}
                title={title ?? ''}
                description={summary ?? ''}
                type="article"
            />
            <article>
                <PageHeader
                    title={title ?? ''}
                    sub={summary ?? undefined}
                    crumbs={[
                        { label: d.nav.home, to: PATHS.home[lang] },
                        { label: d.nav[section], to: PATHS[section][lang] },
                        { label: title ?? '' },
                    ]}
                />
                <div className="container-page site-section">
                    <div className="mx-auto max-w-3xl space-y-8">
                        {image && (
                            <img
                                src={show.url([section, image])}
                                alt=""
                                className="max-h-[28rem] w-full object-cover"
                            />
                        )}
                        {body && <ResourceBody body={body} />}
                    </div>
                </div>
            </article>
        </>
    );
}
