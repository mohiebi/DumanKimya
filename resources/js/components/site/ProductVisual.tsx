import type { ReactNode } from 'react';
import { materialImage } from '@/data/product-artwork';
import type { Product } from '@/data/products';

export function ProductVisual({
    products,
    selected,
    picker,
    children,
}: {
    products: Product[];
    selected: Product;
    picker?: ReactNode;
    children?: ReactNode;
}) {
    return (
        <div className="product-visual site-dark">
            <div className="product-visual-media" aria-hidden="true">
                {products.map((product) => {
                    const source = materialImage(product.id);

                    return (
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
                    );
                })}
            </div>
            <div className="product-visual-caption">
                {picker}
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
