import { ProductPage } from '@/components/site/ProductPage';
import { productFromEntry, productPath } from '@/data/products';
import type { Lang } from '@/i18n/config';
import { SiteHead } from '@/i18n/seo';
import { useLang, type PageEntry } from '@/i18n/use-lang';

export default function SiteProduct({
    lang,
    productEntry,
}: {
    lang: Lang;
    productEntry: PageEntry;
}) {
    const { preview } = useLang();
    const product = productFromEntry(productEntry, Boolean(preview));
    const name = product.name[lang];
    const description = product.summary[lang];
    const title = product.formula ? `${name} (${product.formula})` : name;

    return (
        <>
            <SiteHead
                lang={lang}
                path={productPath(lang, product)}
                alternates={{
                    en: productPath('en', product),
                    tr: productPath('tr', product),
                }}
                title={product.seo.title[lang] ?? `${title} — Duman Kimya`}
                description={product.seo.description[lang] ?? description}
                type="product"
                jsonLd={{
                    '@context': 'https://schema.org',
                    '@type': 'Product',
                    name,
                    description,
                    brand: { '@type': 'Brand', name: 'Duman Kimya' },
                }}
            />
            <ProductPage lang={lang} product={product} />
        </>
    );
}
