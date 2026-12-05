import { ProductPage } from '@/components/site/Pages';
import { productBySlug, productPath } from '@/data/products';
import type { Lang } from '@/i18n/config';
import { SiteHead } from '@/i18n/seo';

export default function SiteProduct({
    lang,
    slug,
}: {
    lang: Lang;
    slug: string;
}) {
    const product = productBySlug(lang, slug);

    if (!product) {
        return null;
    }

    const name = product.name[lang];
    const description = product.summary[lang];

    return (
        <>
            <SiteHead
                lang={lang}
                path={productPath(lang, product)}
                title={`${name} (${product.formula}) — Duman Kimya`}
                description={description}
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
