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
            <div className="container-page py-10 md:py-14">
                <Breadcrumbs items={crumbs} />
                <h1 className="mt-5 max-w-3xl text-3xl leading-tight font-black md:text-[2.75rem]">
                    {title}
                </h1>
                {sub && (
                    <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
                        {sub}
                    </p>
                )}
                {children}
            </div>
        </section>
    );
}
