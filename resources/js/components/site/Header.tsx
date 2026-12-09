import { Menu, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { NAV, PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './LanguageSwitcher';
import { LocalLink } from './LocalLink';
import { Logo } from './Logo';

export function Header() {
    const { lang, d, pathname } = useLang();
    const [open, setOpen] = useState(false);
    const menuId = useId();
    const menuButton = useRef<HTMLButtonElement>(null);

    return (
        <header
            className="relative z-10 bg-brand-charcoal site-dark"
            onKeyDown={(event) => {
                if (event.key === 'Escape' && open) {
                    setOpen(false);
                    menuButton.current?.focus();
                }
            }}
        >
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-10 focus:bg-brand-white focus:px-3 focus:py-2 focus:text-brand-charcoal"
            >
                {d.cta.skip}
            </a>
            <div className="container-page grid min-h-[65px] grid-cols-[1fr_auto] items-center gap-x-3 lg:min-h-[77px] lg:grid-cols-[1fr_auto_1fr] lg:gap-x-5">
                <Logo onCharcoal />
                <nav
                    id={menuId}
                    aria-label={d.corporate.navigation}
                    className={cn(
                        'col-span-2 row-start-2 pb-4 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:block lg:pb-0',
                        !open && 'hidden',
                    )}
                >
                    <ul className="lg:flex lg:items-center lg:gap-5 xl:gap-8">
                        {NAV.map((key) => {
                            const path = PATHS[key][lang];
                            const current = pathname === path;
                            const section = pathname.startsWith(path + '/');

                            return (
                                <li key={key} className="border-t lg:border-0">
                                    <LocalLink
                                        to={path}
                                        aria-current={
                                            current
                                                ? 'page'
                                                : section
                                                  ? 'location'
                                                  : undefined
                                        }
                                        onClick={() => setOpen(false)}
                                        className={cn(
                                            'flex min-h-11 items-center text-sm font-bold whitespace-nowrap hover:text-brand-amber',
                                            (current || section) &&
                                                'text-brand-amber',
                                        )}
                                    >
                                        {d.nav[key]}
                                    </LocalLink>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
                <div className="col-start-2 row-start-1 flex items-center gap-1 justify-self-end lg:col-start-3">
                    <LanguageSwitcher onCharcoal />
                    <button
                        ref={menuButton}
                        type="button"
                        className="inline-grid size-11 cursor-pointer place-items-center rounded-sm border hover:border-brand-amber lg:hidden"
                        onClick={() => setOpen(!open)}
                        aria-expanded={open}
                        aria-controls={menuId}
                        aria-label={open ? d.cta.close : d.cta.menu}
                    >
                        {open ? (
                            <X className="size-5" aria-hidden="true" />
                        ) : (
                            <Menu className="size-5" aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
}
