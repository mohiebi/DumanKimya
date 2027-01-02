import type { ComponentProps, ReactNode } from 'react';
import { Breadcrumbs } from './Breadcrumbs';

export function EditorialHero({
    image,
    title,
    summary,
    breadcrumbs,
    children,
}: {
    image: string;
    title: string;
    summary?: string;
    breadcrumbs: ComponentProps<typeof Breadcrumbs>['items'];
    children?: ReactNode;
}) {
    return (
        <section className="operations-cover photo-section site-dark">
            <img
                src={image}
                alt=""
                className="photo-section-image"
                fetchPriority="high"
            />
            <div className="container-page flex min-h-[clamp(29rem,72svh,51rem)] flex-col pt-5 pb-[clamp(3rem,8vw,7rem)]">
                <Breadcrumbs items={breadcrumbs} />
                <div className="my-auto pt-12 text-center">
                    <span
                        className="mx-auto mb-5 block h-1 w-12 bg-brand-orange"
                        aria-hidden="true"
                    />
                    <h1 className="mx-auto max-w-4xl text-[clamp(2.85rem,7.7vw,7.5rem)] leading-[0.95] font-normal tracking-[-0.045em] text-balance wrap-anywhere">
                        {title}
                    </h1>
                    {summary && (
                        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-hero-muted sm:text-lg">
                            {summary}
                        </p>
                    )}
                    {children && (
                        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                            {children}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
