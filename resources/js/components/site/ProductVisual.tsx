import type { ReactNode } from 'react';
import calciumChloride from '@/assets/products/calcium-chloride.webp';
import citricAcid from '@/assets/products/citric-acid-monohydrate.webp';
import peroxide from '@/assets/products/hydrogen-peroxide.webp';
import causticSoda from '@/assets/products/liquid-caustic-soda.webp';
import type { Product } from '@/data/products';

const artwork: Record<string, string> = {
    'liquid-caustic-soda': causticSoda,
    'hydrogen-peroxide': peroxide,
    'citric-acid-monohydrate': citricAcid,
    'calcium-chloride': calciumChloride,
};

export function ProductVisual({
    products,
    selected,
    children,
}: {
    products: Product[];
    selected: Product;
    children?: ReactNode;
}) {
    return (
        <div className="product-visual site-dark">
            <div className="product-visual-media" aria-hidden="true">
                {products.map((product) => {
                    const source = artwork[product.id];

                    return (
                        source && (
                            <img
                                key={product.id}
                                src={source}
                                alt=""
                                width={1200}
                                height={800}
                                decoding="async"
                                fetchPriority={
                                    product === products[0] ? 'high' : 'low'
                                }
                                data-active={product.id === selected.id}
                            />
                        )
                    );
                })}
            </div>
            <div className="product-visual-caption">
                {selected.formula && (
                    <p
                        key={`formula-${selected.id}`}
                        className="product-formula"
                    >
                        {selected.formula}
                    </p>
                )}
                {children}
            </div>
        </div>
    );
}
