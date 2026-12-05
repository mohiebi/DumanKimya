import {
    AboutPage,
    CertificatesPage,
    ContactPage,
    HomePage,
    IndustriesPage,
    PrivacyPage,
    ProductsPage,
} from '@/components/site/Pages';
import type { Lang, PageKey } from '@/i18n/config';
import { PATHS } from '@/i18n/config';
import { DICT } from '@/i18n/dict';
import { organizationLd, SiteHead } from '@/i18n/seo';

const pages = {
    about: AboutPage,
    certificates: CertificatesPage,
    contact: ContactPage,
    home: HomePage,
    industries: IndustriesPage,
    privacy: PrivacyPage,
    products: ProductsPage,
};

export default function SitePage({
    lang,
    page,
}: {
    lang: Lang;
    page: PageKey;
}) {
    const Page = pages[page];

    return (
        <>
            <SiteHead
                lang={lang}
                path={PATHS[page][lang]}
                {...DICT[lang].meta[page]}
                jsonLd={page === 'home' ? organizationLd : undefined}
            />
            <Page lang={lang} />
        </>
    );
}
