import { ArrowDown, ArrowRight } from 'lucide-react';
import { Button } from '@/components/site/ui/button';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { heroPhoto } from '@/data/facility';
import { LocalLink } from './LocalLink';

export function Hero() {
    const { lang, d, catalog, pages, preview } = useLang();
    const h = d.home;

    return (
        <section className="site-hero relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-hero-bg text-hero-foreground">
            <img
                src={heroPhoto(pages.home, preview === 'home')}
                alt={h.heroImage}
                fetchPriority="high"
                className="absolute inset-0 -z-20 h-full w-full animate-hero-zoom object-cover"
            />
            <div className="absolute inset-0 -z-10 hero-overlay" />
            <div className="absolute inset-0 -z-10 hero-glow" />

            {/* Floating formula chips, scattered across the hero */}
            {[...new Set(catalog.map((p) => p.formula).filter(Boolean))].map(
                (f, n) => {
                    const spots = [
                        'left-[5%] top-[9%]',
                        'left-[42%] top-[16%]',
                        'right-[6%] top-[8%]',
                        'right-[14%] top-[46%]',
                    ];
                    return (
                        <span
                            key={f}
                            aria-hidden="true"
                            style={{ animationDelay: `${n * 0.8}s` }}
                            className={`pointer-events-none absolute hidden ${spots[n % spots.length]} animate-hero-float rounded-full border border-hero-foreground/20 bg-hero-bg/40 px-5 py-2 font-display text-lg font-bold backdrop-blur-md lg:block`}
                        >
                            {f}
                        </span>
                    );
                },
            )}

            <div className="relative container-page w-full pt-24 pb-10 md:pb-14">
                <p className="flex animate-hero-rise items-center gap-3 text-sm font-bold tracking-[0.2em] text-highlight uppercase">
                    <span
                        className="h-px w-10 bg-highlight"
                        aria-hidden="true"
                    />
                    {h.heroEyebrow}
                </p>
                <h1 className="mt-6 max-w-5xl font-display text-5xl leading-[0.98] font-black text-hero-foreground sm:text-6xl lg:text-7xl">
                    <span className="block animate-hero-rise [animation-delay:.15s]">
                        {h.heroTitle}
                    </span>
                    <span className="mt-2 block animate-hero-rise text-highlight underline decoration-primary decoration-[6px] underline-offset-[12px] [animation-delay:.35s]">
                        {h.heroAccent}
                    </span>
                </h1>
                <p className="mt-8 max-w-2xl animate-hero-rise text-lg text-hero-muted [animation-delay:.55s] md:text-xl">
                    {h.heroSub}
                </p>
                <div className="mt-10 flex animate-hero-rise flex-col gap-3 [animation-delay:.7s] sm:flex-row">
                    <Button
                        asChild
                        size="lg"
                        className="h-14 px-8 text-base shadow-[0_20px_50px_-12px_var(--primary)]"
                    >
                        <LocalLink to={PATHS.contact[lang]}>
                            {d.cta.quote}
                            <ArrowRight />
                        </LocalLink>
                    </Button>
                    <Button
                        asChild
                        size="lg"
                        variant="outline"
                        className="h-14 border-hero-foreground/30 bg-hero-foreground/5 px-8 text-base text-hero-foreground backdrop-blur hover:bg-hero-foreground/15 hover:text-hero-foreground"
                    >
                        <LocalLink to={PATHS.products[lang]}>
                            {d.cta.browse}
                        </LocalLink>
                    </Button>
                </div>

                <div className="mt-14 grid animate-hero-rise gap-px overflow-hidden rounded-xl border border-hero-foreground/15 bg-hero-foreground/15 backdrop-blur-md [animation-delay:.9s] sm:grid-cols-3">
                    {h.heroStats.map(([n, l]) => (
                        <div key={l} className="bg-hero-bg/55 px-6 py-5">
                            <p className="font-display text-4xl font-black text-hero-foreground">
                                {n}
                            </p>
                            <p className="mt-1 text-sm text-hero-muted">{l}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-8 flex items-center justify-between gap-6">
                    <span />
                    <span className="hidden items-center gap-2 text-xs tracking-[0.2em] text-hero-muted uppercase sm:flex">
                        {h.heroScroll}
                        <ArrowDown
                            className="size-4 animate-bounce"
                            aria-hidden="true"
                        />
                    </span>
                </div>
            </div>
        </section>
    );
}
