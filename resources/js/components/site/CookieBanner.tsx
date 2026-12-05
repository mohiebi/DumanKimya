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
            aria-label="Cookies"
            className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-lg border bg-background p-4 shadow-lg sm:inset-x-6 sm:pr-20"
        >
            <p className="text-sm">
                {d.cookie.text}{' '}
                <LocalLink
                    to={PATHS.privacy[lang]}
                    className="text-primary underline underline-offset-2"
                >
                    {d.cookie.more}
                </LocalLink>
            </p>
            <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => decide('accepted')}>
                    {d.cookie.accept}
                </Button>
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => decide('declined')}
                >
                    {d.cookie.decline}
                </Button>
            </div>
        </div>
    );
}
