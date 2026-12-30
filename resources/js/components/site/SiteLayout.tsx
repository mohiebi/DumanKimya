import { useEffect, type ReactNode } from 'react';
import { useLang } from '@/i18n/use-lang';
import { edit } from '@/routes/cms/pages';
import { SalesAssistant } from './SalesAssistant';
import { ProductTools } from './ProductTools';
import { Header } from './Header';
import { Footer } from './Footer';
import { WhatsAppButton } from './WhatsAppButton';
import { CookieBanner } from './CookieBanner';

export function SiteLayout({ children }: { children: ReactNode }) {
    const { d, lang, pathname, preview } = useLang();

    useEffect(() => {
        const root = document.documentElement;
        root.lang = lang;

        return () => {
            root.lang = root.dataset.appLang ?? 'en';
        };
    }, [lang]);

    return (
        <div
            id="page-start"
            tabIndex={-1}
            className="public-site flex min-h-screen flex-col"
        >
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:bg-brand-white focus:px-3 focus:py-2 focus:text-brand-charcoal"
            >
                {d.cta.skip}
            </a>
            {preview && (
                <p className="bg-hero-bg px-4 py-2 text-center text-sm font-bold text-hero-foreground">
                    Private preview ·{' '}
                    <a className="underline" href={edit.url(preview)}>
                        Back to editor
                    </a>
                </p>
            )}
            <Header key={pathname} />
            <ProductTools>
                <main id="main" tabIndex={-1} className="flex-1">
                    {children}
                </main>
                <CookieBanner />
                <Footer />
                <WhatsAppButton />
                {!preview && <SalesAssistant key={lang} />}
            </ProductTools>
        </div>
    );
}
