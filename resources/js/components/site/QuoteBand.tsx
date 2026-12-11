import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/site/ui/button';
import { PATHS } from '@/i18n/config';
import { DICT } from '@/i18n/dict';
import { useLang } from '@/i18n/use-lang';
import { cn } from '@/lib/utils';
import { LocalLink } from './LocalLink';

export function QuoteBand({
    id,
    className,
}: {
    id?: string;
    className?: string;
}) {
    const { lang, d } = useLang();

    return (
        <section id={id} className={cn('bg-hero-bg site-dark', className)}>
            <div className="container-page flex flex-col gap-7 py-14 md:flex-row md:items-end md:justify-between md:py-18">
                <div>
                    <p className="mb-4 site-kicker">{d.nav.contact}</p>
                    <h2 className="max-w-3xl text-[clamp(2rem,4vw,4rem)] leading-tight font-black tracking-[-0.035em] text-balance">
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
    );
}
