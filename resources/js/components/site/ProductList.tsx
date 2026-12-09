import { ArrowUpRight, Plus } from 'lucide-react';
import { productPath, type Product } from '@/data/products';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { previewProduct } from '@/routes/cms/pages';
import { LocalLink } from './LocalLink';

export function ProductList({ expandable = false }: { expandable?: boolean }) {
    const { lang, catalog, d, preview } = useLang();

    if (catalog.length === 0) {
        return (
            <p className="border-t py-6">
                <LocalLink
                    to={PATHS.contact[lang]}
                    className="font-bold text-primary underline underline-offset-4"
                >
                    {d.corporate.productsEmpty}
                </LocalLink>
            </p>
        );
    }

    return (
        <ul className="divide-y border-y">
            {catalog.map((product) => {
                const path =
                    preview === 'products'
                        ? previewProduct.url([product.id, lang])
                        : productPath(lang, product);

                return (
                    <li key={product.id}>
                        <ProductRow
                            product={product}
                            path={path}
                            expandable={expandable}
                        />
                    </li>
                );
            })}
        </ul>
    );
}

function ProductRow({
    product,
    path,
    expandable,
}: {
    product: Product;
    path: string;
    expandable: boolean;
}) {
    const { lang, d } = useLang();

    if (expandable) {
        return (
            <details className="group">
                <summary className="grid min-h-16 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 py-4 font-bold [&::-webkit-details-marker]:hidden">
                    <span className="text-lg tracking-tight md:text-2xl">
                        {product.name[lang]}
                    </span>
                    <span className="text-sm font-normal text-muted-foreground">
                        {product.formula}
                    </span>
                    <Plus
                        className="size-5 text-primary transition-transform group-open:rotate-45"
                        aria-hidden="true"
                    />
                </summary>
                <div className="flex flex-col items-start gap-2 pb-4 md:max-w-2xl">
                    <p className="text-muted-foreground">
                        {product.summary[lang]}
                    </p>
                    <LocalLink
                        to={path}
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline"
                    >
                        {d.cta.viewProduct}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </LocalLink>
                </div>
            </details>
        );
    }

    return (
        <LocalLink
            to={path}
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] sm:py-7"
        >
            <span className="font-bold tracking-tight group-hover:text-primary md:text-xl">
                {product.name[lang]}
                {product.formula && (
                    <span className="mt-1 block text-sm font-normal tracking-normal text-muted-foreground">
                        {product.formula}
                    </span>
                )}
            </span>
            <p className="col-start-1 row-start-2 text-sm leading-relaxed text-muted-foreground sm:col-start-2 sm:row-start-1">
                {product.summary[lang]}
            </p>
            <ArrowUpRight
                className="col-start-2 row-start-1 size-5 text-primary sm:col-start-3"
                aria-hidden="true"
            />
        </LocalLink>
    );
}
