import { GlassArt, type GlassVariant } from './GlassArt';
import type { ReactNode } from 'react';

export function PageHeader({
    title,
    sub,
    art,
    children,
}: {
    title: string;
    sub?: string;
    art?: GlassVariant;
    children?: ReactNode;
}) {
    return (
        <header className="public-intro home-glass site-dark">
            <GlassArt art={art} eager />
            <div className="container-page pt-6 pb-12 md:pt-8 md:pb-20">
                <div
                    className="mb-4 h-0.5 w-8 bg-brand-orange"
                    aria-hidden="true"
                />
                <h1 className="max-w-4xl site-heading wrap-anywhere">
                    {title}
                </h1>
                {sub && (
                    <p className="mt-4 max-w-2xl text-base leading-relaxed text-hero-muted md:text-lg">
                        {sub}
                    </p>
                )}
                {children}
            </div>
        </header>
    );
}
