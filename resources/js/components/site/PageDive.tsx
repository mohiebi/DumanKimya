import { useState } from 'react';
import { heroPhoto } from '@/data/facility';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { cn } from '@/lib/utils';

export function PageDive() {
    const { lang, pathname, pages, preview } = useLang();
    const [transition, setTransition] = useState({
        pathname,
        count: 0,
        zoomOut: false,
    });

    if (transition.pathname !== pathname) {
        const zoomOut =
            pathname === PATHS.home[lang] &&
            transition.pathname !== PATHS.home.en &&
            transition.pathname !== PATHS.home.tr;

        setTransition({ pathname, count: transition.count + 1, zoomOut });
    }

    if (transition.count === 0) return null;
    return (
        <div
            key={transition.count}
            aria-hidden="true"
            className={cn(
                'pointer-events-none fixed inset-0 z-[60] motion-reduce:hidden',
                transition.zoomOut
                    ? 'animate-page-zoom-out'
                    : 'animate-page-dive',
            )}
        >
            <img
                src={heroPhoto(pages.home, preview === 'home')}
                alt=""
                className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 hero-overlay" />
        </div>
    );
}
