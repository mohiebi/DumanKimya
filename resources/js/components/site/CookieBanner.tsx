import { useEffect, useState } from 'react';
import { Button } from '@/components/site/ui/button';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { LocalLink } from './LocalLink';

const KEY = 'dk-cookie-consent';

function loadGA() {
    const id = import.meta.env['VITE_GA4_ID'] as string | undefined;
    if (!id || document.getElementById('ga4')) return;
    const s = document.createElement('script');
    s.id = 'ga4';
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
    const w = window as unknown as {
        dataLayer: unknown[];
        gtag: (...a: unknown[]) => void;
    };
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() {
        w.dataLayer.push(arguments);
    };
    w.gtag('js', new Date());
    w.gtag('config', id, { anonymize_ip: true });
}

export function CookieBanner() {
    const { lang, d } = useLang();
    const [show, setShow] = useState(false);
    useEffect(() => {
        const v = localStorage.getItem(KEY);
        if (v === 'accepted') loadGA();
        else if (!v) setShow(true);
    }, []);
    if (!show) return null;
    const decide = (v: 'accepted' | 'declined') => {
        localStorage.setItem(KEY, v);
        if (v === 'accepted') loadGA();
        setShow(false);
    };
    return (
        <div
            role="region"
            aria-label={lang === 'tr' ? 'Çerezler' : 'Cookies'}
            className="border-t bg-background px-5 py-3 md:sticky md:bottom-0 md:z-30 md:border"
        >
            <div className="container-page flex flex-wrap items-center justify-between gap-3 px-0 sm:px-2">
                <p className="max-w-prose text-sm">
                    {d.cookie.text}{' '}
                    <LocalLink
                        to={PATHS.privacy[lang]}
                        className="text-primary underline underline-offset-2"
                    >
                        {d.cookie.more}
                    </LocalLink>
                </p>
                <div className="flex gap-2">
                    <Button
                        className="min-h-11"
                        onClick={() => decide('accepted')}
                    >
                        {d.cookie.accept}
                    </Button>
                    <Button
                        className="min-h-11"
                        variant="outline"
                        onClick={() => decide('declined')}
                    >
                        {d.cookie.decline}
                    </Button>
                </div>
            </div>
        </div>
    );
}
