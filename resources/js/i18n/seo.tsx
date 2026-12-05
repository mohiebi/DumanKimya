import { Head } from '@inertiajs/react';
import type { Lang } from './config';
import { alternatePath } from './paths';

type Props = {
    lang: Lang;
    path: string;
    title: string;
    description: string;
    alternates?: Record<Lang, string>;
    type?: string;
    jsonLd?: object;
};

export function SiteHead({
    lang,
    path,
    title,
    description,
    alternates,
    type = 'website',
    jsonLd,
}: Props) {
    const en =
        alternates?.en ?? (lang === 'en' ? path : alternatePath(path, 'en'));
    const tr =
        alternates?.tr ?? (lang === 'tr' ? path : alternatePath(path, 'tr'));

    return (
        <Head title={title}>
            <meta name="description" content={description} />
            <meta property="og:site_name" content="Duman Kimya" />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:type" content={type} />
            <meta property="og:url" content={path} />
            <meta
                property="og:locale"
                content={lang === 'tr' ? 'tr_TR' : 'en_GB'}
            />
            <meta name="twitter:card" content="summary_large_image" />
            <link rel="canonical" href={path} />
            <link rel="alternate" hrefLang="en" href={en} />
            <link rel="alternate" hrefLang="tr" href={tr} />
            <link rel="alternate" hrefLang="x-default" href={en} />
            {jsonLd && (
                <script type="application/ld+json">
                    {JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}
                </script>
            )}
        </Head>
    );
}

export const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Duman Kimya',
    url: 'https://dumankimya.com',
    description:
        'Supplier, importer and exporter of industrial chemical raw materials.',
};
