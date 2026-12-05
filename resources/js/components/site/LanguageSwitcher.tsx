import { LANGS, LANG_STORAGE_KEY } from '@/i18n/config';
import { alternatePath } from '@/i18n/paths';
import { useLang } from '@/i18n/use-lang';
import { LocalLink } from './LocalLink';
import { cn } from '@/lib/utils';

export function LanguageSwitcher({ className }: { className?: string }) {
    const { lang, pathname } = useLang();
    return (
        <div
            className={cn('flex items-center text-sm font-bold', className)}
            aria-label="Language / Dil"
            role="group"
        >
            {LANGS.map((l, i) => (
                <span key={l} className="flex items-center">
                    {i > 0 && (
                        <span className="px-1.5 text-border" aria-hidden="true">
                            |
                        </span>
                    )}
                    <LocalLink
                        to={l === lang ? pathname : alternatePath(pathname, l)}
                        hrefLang={l}
                        lang={l}
                        aria-current={l === lang ? 'true' : undefined}
                        onClick={() => {
                            try {
                                localStorage.setItem(LANG_STORAGE_KEY, l);
                            } catch {
                                /* ignore */
                            }
                        }}
                        className={cn(
                            'rounded px-1 py-0.5',
                            l === lang
                                ? 'text-primary'
                                : 'text-muted-foreground hover:text-ink',
                        )}
                    >
                        {l === 'en' ? 'EN' : 'TR'}
                    </LocalLink>
                </span>
            ))}
        </div>
    );
}
