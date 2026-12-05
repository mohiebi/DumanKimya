import { usePage } from '@inertiajs/react';
import { langFromPath } from './paths';
import { DICT } from './dict';
import type { Lang } from './config';

export function useLang() {
    const { url, props } = usePage();
    const pathname =
        new URL(url, 'https://dumankimya.com').pathname.replace(/\/$/, '') ||
        '/';
  const lang = langFromPath(pathname);
    const home = props.cmsHome as Partial<Record<Lang, Partial<typeof DICT.en.home>>> | null;
    const d = home?.[lang] ? { ...DICT[lang], home: { ...DICT[lang].home, ...home[lang] } } : DICT[lang];
    return { lang, d, pathname };
}
