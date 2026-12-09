import type { ReactNode } from 'react';
import { Breadcrumbs } from './Breadcrumbs';

export function PageHeader({
    title,
    sub,
    crumbs,
    children,
}: {
    title: string;
    sub?: string;
    crumbs: { label: string; to?: string }[];
    children?: ReactNode;
}) {
    return (
        <section className="border-b bg-surface-alt">
            <div className="container-page pt-6 pb-12 md:pt-8 md:pb-20">
                <Breadcrumbs items={crumbs} />
                <div
                    className="mt-9 mb-4 h-0.5 w-8 bg-brand-orange md:mt-14"
                    aria-hidden="true"
                />
                <h1 className="max-w-5xl site-heading">{title}</h1>
                {sub && (
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
                        {sub}
                    </p>
                )}
                {children}
            </div>
        </section>
    );
}
