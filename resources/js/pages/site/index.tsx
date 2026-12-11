import { ArticlesPage } from '@/components/site/ArticlesPage';
import { CataloguesPreview } from '@/components/site/CataloguesPage';
import { CertificatesPage } from '@/components/site/CertificatesPage';
import {
    AboutPage,
    ContactPage,
    FacilityPage,
    HomePage,
    IndustriesPage,
    PrivacyPage,
} from '@/components/site/Pages';
import { ProductsPage } from '@/components/site/ProductsPage';
import type { Lang, PageKey } from '@/i18n/config';
import { PATHS } from '@/i18n/config';
import { organizationLd, SiteHead } from '@/i18n/seo';
import { useLang } from '@/i18n/use-lang';

const pages = {
    about: AboutPage,
    certificates: CertificatesPage,
    contact: ContactPage,
    facility: FacilityPage,
    home: HomePage,
    industries: IndustriesPage,
    privacy: PrivacyPage,
    products: ProductsPage,
    articles: ArticlesPage,
    catalogues: CataloguesPreview,
};

export default function SitePage({
    lang,
    page,
}: {
    lang: Lang;
    page: PageKey;
}) {
    const Page = pages[page];
    const { d } = useLang();

    return (
        <>
            <SiteHead
                lang={lang}
                path={PATHS[page][lang]}
                {...d.meta[page]}
                jsonLd={page === 'home' ? organizationLd : undefined}
            />
            <Page lang={lang} />
        </>
    );
}
