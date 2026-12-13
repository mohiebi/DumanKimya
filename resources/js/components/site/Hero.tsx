import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/site/ui/button';
import factoryExterior from '@/assets/facility/factory-exterior.webp';
import warehousePortrait from '@/assets/facility/warehouse-portrait.webp';
import { heroPhoto } from '@/data/facility';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { LocalLink } from './LocalLink';

export function Hero() {
    const { lang, d, pages, preview } = useLang();
    const h = d.home;

    return (
        <section
            className="home-hero photo-section site-dark"
            data-exterior={!pages.home?.shared?.heroImage}
        >
            <picture className="contents">
                {!pages.home?.shared?.heroImage && (
                    <source
                        media="(max-width: 47.999rem)"
                        srcSet={warehousePortrait}
                    />
                )}
                <img
                    src={heroPhoto(
                        pages.home,
                        preview === 'home',
                        factoryExterior,
                    )}
                    alt={pages.home?.shared?.heroImage ? h.heroImage : ''}
                    fetchPriority="high"
                    className="photo-section-image"
                />
            </picture>
            <div className="home-hero-content container-page">
                {h.heroEyebrow && (
                    <p className="mb-6 site-kicker text-brand-white">
                        {h.heroEyebrow}
                    </p>
                )}
                <h1 className="home-display">
                    <span className="block">{h.heroTitle}</span>{' '}
                    <span className="block font-light">{h.heroAccent}</span>
                </h1>
                <p className="mt-6 max-w-[34rem] text-base leading-relaxed text-hero-muted md:text-lg md:font-light">
                    {h.heroSub}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <Button
                        asChild
                        size="lg"
                        className="gap-4 rounded-none bg-brand-amber px-4 text-brand-charcoal hover:bg-brand-yellow"
                    >
                        <a href="#company">
                            {d.corporate.explore}
                            <ArrowDown aria-hidden="true" />
                        </a>
                    </Button>
                    <LocalLink
                        to={PATHS.facility[lang]}
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold underline underline-offset-4 hover:text-brand-amber"
                    >
                        {d.corporate.seeFacility}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </LocalLink>
                </div>
            </div>
            {!pages.home?.shared?.heroImage && (
                <p className="pointer-events-none absolute right-5 bottom-5 left-5 flex items-center gap-3 text-xs md:right-[max(2rem,calc((100%-83rem)/2))] md:left-auto">
                    <span
                        className="h-px w-6 bg-brand-white/75"
                        aria-hidden="true"
                    />
                    {d.corporate.heroCaption}
                </p>
            )}
        </section>
    );
}
