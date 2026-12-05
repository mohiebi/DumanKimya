import { ArrowRight, Factory, FlaskConical } from 'lucide-react';
import type { Product } from '@/data/products';
import { productPath } from '@/data/products';
import type { Industry } from '@/data/industries';
import { useLang } from '@/i18n/use-lang';
import { previewProduct } from '@/routes/cms/pages';
import { LocalLink } from './LocalLink';
import { PRODUCT_ICONS, INDUSTRY_ICONS } from './icons';

export function ProductCard({ product }: { product: Product }) {
    const { lang, d, preview } = useLang();
    const Icon = Object.hasOwn(PRODUCT_ICONS, product.id)
        ? PRODUCT_ICONS[product.id]
        : FlaskConical;
    const path =
        preview === 'products'
            ? previewProduct.url([product.id, lang])
            : productPath(lang, product);
    return (
        <LocalLink
            to={path}
            className="group flex h-full flex-col rounded-lg border bg-card p-6 transition-colors hover:border-primary"
        >
            <div className="flex items-start justify-between">
                <Icon
                    className="size-8 text-highlight"
                    strokeWidth={1.5}
                    aria-hidden="true"
                />
                <span className="font-display text-sm font-bold text-muted-foreground">
                    {product.formula}
                </span>
            </div>
            <h3 className="mt-6 text-lg leading-snug font-bold">
                {product.name[lang]}
            </h3>
            <p className="mt-2 flex-1 text-sm">{product.summary[lang]}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-primary">
                {d.cta.viewProduct}
                <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                />
            </span>
        </LocalLink>
    );
}

export function IndustryItem({
    industry,
    showText = false,
}: {
    industry: Industry;
    showText?: boolean;
}) {
    const { lang } = useLang();
    const Icon = Object.hasOwn(INDUSTRY_ICONS, industry.id)
        ? INDUSTRY_ICONS[industry.id]
        : Factory;
    return (
        <div className="flex items-start gap-3.5">
            <Icon
                className="mt-0.5 size-6 shrink-0 text-highlight"
                strokeWidth={1.5}
                aria-hidden="true"
            />
            <div>
                <h3 className="text-base leading-snug font-bold">
                    {industry.name[lang]}
                </h3>
                {showText && (
                    <p className="mt-1 text-sm text-muted-foreground">
                        {industry.text[lang]}
                    </p>
                )}
            </div>
        </div>
    );
}
