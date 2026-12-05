import { Phone } from 'lucide-react';
import { Button } from '@/components/site/ui/button';
import { PATHS, CONTACT } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { LocalLink } from './LocalLink';

export function QuoteBand() {
    const { lang, d } = useLang();
    return (
        <section className="bg-primary text-primary-foreground">
            <div className="container-page flex flex-col gap-8 py-14 md:flex-row md:items-center md:justify-between md:py-16">
                <div className="max-w-xl">
                    <h2 className="text-2xl font-black text-primary-foreground md:text-3xl">
                        {d.home.bandTitle}
                    </h2>
                    <p className="mt-3 text-primary-foreground/90">
                        {d.home.bandSub}
                    </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <Button asChild size="lg" variant="inverse">
                        <LocalLink to={PATHS.contact[lang]}>
                            {d.cta.quote}
                        </LocalLink>
                    </Button>
                    <a
                        href={CONTACT.phoneHref || undefined}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-primary-foreground/40 px-6 text-[0.9375rem] font-medium"
                    >
                        <Phone className="size-4" aria-hidden="true" />
                        {CONTACT.phone}
                    </a>
                </div>
            </div>
        </section>
    );
}
