import { usePage } from '@inertiajs/react';
import { langFromPath } from './paths';
import { DICT } from './dict';

export function useLang() {
    const { url } = usePage();
    const pathname =
        new URL(url, 'https://dumankimya.com').pathname.replace(/\/$/, '') ||
        '/';
    const lang = langFromPath(pathname);
    return { lang, d: DICT[lang], pathname };
}
