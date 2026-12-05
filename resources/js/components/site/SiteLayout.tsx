import { useEffect, type ReactNode } from 'react';
import { useLang } from '@/i18n/use-lang';
import { edit } from '@/routes/cms/pages';
import { Header } from './Header';
import { Footer } from './Footer';
import { WhatsAppButton } from './WhatsAppButton';
import { CookieBanner } from './CookieBanner';
import { PageDive } from './PageDive';

export function SiteLayout({ children }: { children: ReactNode }) {
    const { lang, pathname, preview } = useLang();

    useEffect(() => {
        const root = document.documentElement;
        root.lang = lang;

        return () => {
            root.lang = root.dataset.appLang ?? 'en';
        };
    }, [lang]);

    return (
        <div className="public-site flex min-h-screen flex-col">
            {preview && (
                <p className="bg-hero-bg px-4 py-2 text-center text-sm font-bold text-hero-foreground">
                    Private preview ·{' '}
                    <a className="underline" href={edit.url(preview)}>
                        Back to editor
                    </a>
                </p>
            )}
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
