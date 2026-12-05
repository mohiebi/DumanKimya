import { useEffect, type ReactNode } from 'react';
import { useLang } from '@/i18n/use-lang';
import { Header } from './Header';
import { Footer } from './Footer';
import { WhatsAppButton } from './WhatsAppButton';
import { CookieBanner } from './CookieBanner';
import { PageDive } from './PageDive';

export function SiteLayout({ children }: { children: ReactNode }) {
    const { lang, pathname } = useLang();

    useEffect(() => {
        const root = document.documentElement;
        root.lang = lang;

        return () => {
            root.lang = root.dataset.appLang ?? 'en';
        };
    }, [lang]);

    return (
        <div className="public-site flex min-h-screen flex-col">
            <Header key={pathname} />
            <main id="main" className="flex-1">
                {children}
            </main>
            <Footer />
            <WhatsAppButton />
            <CookieBanner />
            <PageDive />
        </div>
    );
}
