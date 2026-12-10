import { usePage } from '@inertiajs/react';
import { LANGS, LANG_STORAGE_KEY, type EditorialSection } from '@/i18n/config';
import { alternatePath, resourceEntryPath } from '@/i18n/paths';
import { useLang, type PageEntry } from '@/i18n/use-lang';
import { preview as previewPage, previewProduct } from '@/routes/cms/pages';
import { LocalLink } from './LocalLink';
import { cn } from '@/lib/utils';

export function LanguageSwitcher({
    className,
    onCharcoal = false,
}: {
    className?: string;
    onCharcoal?: boolean;
}) {
    const { lang, pathname, catalog, preview } = useLang();
    const { productEntry, entry, section } = usePage<{
        productEntry?: PageEntry;
        entry?: PageEntry;
        section?: EditorialSection;
    }>().props;
    return (
        <div
            className={cn('flex items-center text-sm font-bold', className)}
            aria-label="Language / Dil"
            role="group"
        >
            {LANGS.map((l) => (
                <LocalLink
                    key={l}
                    to={
                        l === lang
                            ? pathname
                            : preview
                              ? productEntry
                                  ? previewProduct.url([productEntry.id, l])
                                  : previewPage.url([preview, l])
                              : entry && section
                                ? resourceEntryPath(l, section, entry)
                                : alternatePath(pathname, l, catalog)
                    }
                    hrefLang={l}
                    lang={l}
                    aria-label={l === 'en' ? 'English' : 'Türkçe'}
                    aria-current={l === lang ? 'true' : undefined}
                    onClick={() => {
                        try {
                            localStorage.setItem(LANG_STORAGE_KEY, l);
                        } catch {
                            /* ignore */
                        }
                    }}
                    className={cn(
                        'inline-flex min-h-11 min-w-10 items-center justify-center rounded-sm text-xs',
                        onCharcoal
                            ? 'text-hero-muted hover:text-brand-white'
                            : 'text-muted-foreground hover:text-ink',
                        l === lang &&
                            (onCharcoal
                                ? 'text-brand-white underline decoration-brand-amber underline-offset-4'
                                : 'text-primary underline underline-offset-4'),
                    )}
                >
                    {l === 'en' ? 'EN' : 'TR'}
                </LocalLink>
            ))}
        </div>
    );
}
