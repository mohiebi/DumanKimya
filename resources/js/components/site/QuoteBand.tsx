import type { ReactNode } from 'react';
import glassDrop from '@/assets/glass-drop.webp';
import glassFlow from '@/assets/glass-flow.webp';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/site/ui/button';
import { PATHS } from '@/i18n/config';
import { DICT } from '@/i18n/dict';
import { useLang } from '@/i18n/use-lang';
import { LocalLink } from './LocalLink';

export function QuoteBand({ children }: { children?: ReactNode }) {
    const { lang, d } = useLang();

    return (
        <div className="home-finale">
            {children && (
                <div className="finale-light" aria-hidden="true">
                    <img
                        src={glassDrop}
                        alt=""
                        loading="lazy"
                        decoding="async"
                    />
                </div>
            )}
            {children}
            <div className="home-contact home-glass">
                <img
                    className="glass-art"
                    src={glassFlow}
                    alt=""
                    loading="lazy"
                    decoding="async"
                />
                <section id="contact" className="site-dark">
                    <div className="container-page flex flex-col gap-7 py-14 md:py-18">
                        <div>
                            <p className="mb-4 site-kicker">{d.nav.contact}</p>
                            <h2 className="max-w-3xl text-[clamp(2rem,4vw,4rem)] leading-tight font-normal tracking-[-0.035em] text-balance">
                                {d.home.bandTitle === DICT[lang].home.bandTitle
                                    ? d.corporate.contactTitle
                                    : d.home.bandTitle}
                            </h2>
                            {d.home.bandSub && (
                                <p className="mt-3 max-w-xl text-hero-muted">
                                    {d.home.bandSub}
                                </p>
                            )}
                        </div>
                        <Button asChild size="lg" className="w-fit">
                            <LocalLink to={PATHS.contact[lang]}>
                                {d.cta.quote}
                                <ArrowUpRight aria-hidden="true" />
                            </LocalLink>
                        </Button>
                    </div>
                </section>
            </div>
        </div>
    );
}
