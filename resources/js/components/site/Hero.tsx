import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/site/ui/button';
import { heroPhoto } from '@/data/facility';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { LocalLink } from './LocalLink';

export function Hero() {
    const { lang, d, pages, preview } = useLang();
    const h = d.home;

    return (
        <section className="relative isolate overflow-hidden bg-hero-bg site-dark">
            <img
                src={heroPhoto(pages.home, preview === 'home')}
                alt={pages.home?.shared?.heroImage ? h.heroImage : ''}
                fetchPriority="high"
                className="absolute right-0 bottom-0 -z-20 company-hero-photo object-cover"
            />
            <div
                className="absolute inset-0 -z-10 company-hero-overlay"
                aria-hidden="true"
            />
            <div className="container-page flex min-h-0 flex-col justify-center pt-14 pb-52 md:min-h-[min(44rem,85svh)] md:py-20 lg:min-h-[43rem]">
                {h.heroEyebrow && (
                    <p className="mb-6 site-kicker text-brand-white">
                        {h.heroEyebrow}
                    </p>
                )}
                <h1 className="max-w-[52rem] text-[clamp(2.65rem,12vw,4.5rem)] leading-[0.99] font-black tracking-[-0.043em] text-balance md:text-[clamp(4rem,7.65vw,7.5rem)]">
                    <span className="block">{h.heroTitle}</span>{' '}
                    <span className="block">{h.heroAccent}</span>
                </h1>
                <p className="mt-6 max-w-[32rem] text-base leading-relaxed md:text-lg md:font-light">
                    {h.heroSub}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <Button
                        asChild
                        size="lg"
                        className="h-[50px] justify-between gap-4 px-4"
                    >
                        <a href="#company">
                            {d.corporate.explore}
                            <span className="grid size-8 place-items-center rounded-sm bg-brand-white/15">
                                <ArrowDown aria-hidden="true" />
                            </span>
                        </a>
                    </Button>
                    <LocalLink
                        to={PATHS.facility[lang]}
                        className="inline-flex min-h-11 items-center gap-2 border-b border-brand-white/60 text-sm font-bold hover:text-brand-amber"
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
