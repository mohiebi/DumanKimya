import { useState } from 'react';
import { Menu, X, Phone } from 'lucide-react';
import { Button } from '@/components/site/ui/button';
import { NAV, PATHS, CONTACT } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { LocalLink } from './LocalLink';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { cn } from '@/lib/utils';

export function Header() {
    const { lang, d, pathname } = useLang();
    const [open, setOpen] = useState(false);
    const isActive = (path: string) =>
        path === PATHS.home[lang]
            ? pathname === path
            : pathname.startsWith(path);

    return (
        <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-background focus:px-3 focus:py-2"
            >
                {d.cta.skip}
            </a>
            <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-[72px]">
                <Logo />
                <nav className="hidden lg:block" aria-label="Main">
                    <ul className="flex items-center gap-1">
                        {NAV.map((k) => (
                            <li key={k}>
                                <LocalLink
                                    to={PATHS[k][lang]}
                                    className={cn(
                                        'rounded-md px-3 py-2 text-[0.9375rem] font-medium transition-colors hover:text-primary',
                                        isActive(PATHS[k][lang])
                                            ? 'text-primary'
                                            : 'text-ink',
                                    )}
                                >
                                    {d.nav[k]}
                                </LocalLink>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="flex items-center gap-3">
                    <LanguageSwitcher className="hidden sm:flex" />
                    <Button asChild className="hidden sm:inline-flex">
                        <LocalLink to={PATHS.contact[lang]}>
                            {d.cta.quote}
                        </LocalLink>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="lg:hidden"
                        onClick={() => setOpen((o) => !o)}
                        aria-expanded={open}
                        aria-controls="mobile-menu"
                        aria-label={open ? d.cta.close : d.cta.menu}
                    >
                        {open ? <X /> : <Menu />}
                    </Button>
                </div>
            </div>
            {open && (
                <div
                    id="mobile-menu"
                    className="border-t bg-background lg:hidden"
                >
                    <nav className="container-page py-4" aria-label="Mobile">
                        <ul className="flex flex-col">
                            {NAV.map((k) => (
                                <li key={k}>
                                    <LocalLink
                                        to={PATHS[k][lang]}
                                        onClick={() => setOpen(false)}
                                        className={cn(
                                            'block border-b py-3 text-base font-medium',
                                            isActive(PATHS[k][lang])
                                                ? 'text-primary'
                                                : 'text-ink',
                                        )}
                                    >
                                        {d.nav[k]}
                                    </LocalLink>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-4 flex flex-col gap-3">
                            <Button asChild size="lg">
                                <LocalLink
                                    to={PATHS.contact[lang]}
                                    onClick={() => setOpen(false)}
                                >
                                    {d.cta.quote}
                                </LocalLink>
                            </Button>
                            <div className="flex items-center justify-between">
                                <a
                                    href={CONTACT.phoneHref || undefined}
                                    className="flex items-center gap-2 text-sm text-ink"
                                >
                                    <Phone className="size-4 text-primary" />
                                    {CONTACT.phone}
                                </a>
                                <LanguageSwitcher />
                            </div>
                        </div>
                    </nav>
                </div>
            )}
        </header>
    );
}
