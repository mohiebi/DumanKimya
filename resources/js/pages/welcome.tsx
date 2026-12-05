import { Link, router } from '@inertiajs/react';
import { useEffect } from 'react';
import { LANG_STORAGE_KEY, PATHS } from '@/i18n/config';

export default function Welcome() {
    useEffect(() => {
        let savedLanguage: string | null = null;

        try {
            savedLanguage = localStorage.getItem(LANG_STORAGE_KEY);
        } catch {
            // A browser can disable access to local storage.
        }

        const lang =
            savedLanguage === 'en' || savedLanguage === 'tr'
                ? savedLanguage
                : navigator.language.toLowerCase().startsWith('tr')
                  ? 'tr'
                  : 'en';

        router.visit(PATHS.home[lang], { replace: true });
    }, []);

    return (
        <main className="public-site flex min-h-screen items-center justify-center gap-6 text-lg font-semibold">
            <Link href={PATHS.home.en} hrefLang="en" className="text-primary">
                English
            </Link>
            <Link href={PATHS.home.tr} hrefLang="tr" className="text-primary">
                Türkçe
            </Link>
        </main>
    );
}
