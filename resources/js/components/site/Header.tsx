import { Menu, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { PATHS, type PageKey } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { cn } from '@/lib/utils';
import { LanguageSwitcher } from './LanguageSwitcher';
import { LocalLink } from './LocalLink';
import { Logo } from './Logo';

export function Header() {
    const { lang, d, pathname, pages } = useLang();
    const [open, setOpen] = useState(false);
    const menuId = useId();
    const menuButton = useRef<HTMLButtonElement>(null);
    const items = (pages.navigation?.items ?? []).flatMap((item) => {
        const destination = item.shared?.destination;
        if (destination === 'custom') {
            const { label, url } = item[lang] ?? {};
            return label && url
                ? [{ id: item.id, label, url, custom: true }]
                : [];
        }
        if (!destination || !Object.hasOwn(PATHS, destination)) return [];

        const page = destination as PageKey;
        return [
            {
                id: item.id,
                label: item[lang]?.label || d.nav[page],
                url: PATHS[page][lang],
                custom: false,
            },
        ];
    });

    return (
        <header
            className="site-header relative z-10 bg-brand-charcoal site-dark"
            onKeyDown={(event) => {
                if (event.key === 'Escape' && open) {
                    setOpen(false);
                    menuButton.current?.focus();
                }
            }}
        >
            <div className="container-page grid min-h-[65px] grid-cols-[1fr_auto] items-center gap-x-3 lg:min-h-[77px] lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-5">
                <Logo onCharcoal />
                {items.length > 0 && (
                    <nav
                        id={menuId}
                        aria-label={d.corporate.navigation}
                        className={cn(
                            'col-span-2 row-start-2 pb-4 lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:block lg:pb-0',
                            !open && 'hidden',
                        )}
                    >
                        <ul className="grid sm:grid-cols-2 sm:gap-x-6 lg:flex lg:flex-wrap lg:items-center lg:justify-center lg:gap-x-5 lg:py-2 xl:gap-x-8">
                            {items.map(({ id, label, url, custom }) => {
                                const current = !custom && pathname === url;
                                const section =
                                    !custom &&
                                    url !== PATHS.home[lang] &&
                                    pathname.startsWith(url + '/');
                                const className = cn(
                                    'menu-link flex min-h-12 items-center py-2 text-base font-bold wrap-anywhere hover:text-brand-amber lg:min-h-11 lg:text-sm',
                                    (current || section) && 'text-brand-amber',
                                );

                                return (
                                    <li
                                        key={id}
                                        className="max-w-full min-w-0 border-t lg:border-0"
                                    >
                                        {custom ? (
                                            <a
                                                href={url}
                                                className={className}
                                                onClick={() => setOpen(false)}
                                            >
                                                {label}
                                            </a>
                                        ) : (
                                            <LocalLink
                                                to={url}
                                                aria-current={
                                                    current
                                                        ? 'page'
                                                        : section
                                                          ? 'location'
                                                          : undefined
                                                }
                                                onClick={() => setOpen(false)}
                                                className={className}
                                            >
                                                {label}
                                            </LocalLink>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                )}
                <div className="col-start-2 row-start-1 flex items-center gap-1 justify-self-end lg:col-start-3">
                    <LanguageSwitcher onCharcoal />
                    {items.length > 0 && (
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
                    )}
                </div>
            </div>
        </header>
    );
}
