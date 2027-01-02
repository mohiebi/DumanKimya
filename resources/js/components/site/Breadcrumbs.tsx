import { ChevronRight } from 'lucide-react';
import { useLang } from '@/i18n/use-lang';
import { LocalLink } from './LocalLink';

export function Breadcrumbs({
    items,
}: {
    items: { label: string; to?: string }[];
}) {
    const { d } = useLang();
    return (
        <nav
            aria-label={d.breadcrumb}
            className="site-crumbs text-sm text-muted-foreground"
        >
            <ol className="flex flex-wrap items-center gap-1">
                {items.map((it, i) => (
                    <li key={i} className="flex items-center gap-1">
                        {i > 0 && (
                            <ChevronRight
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        )}
                        {it.to ? (
                            <LocalLink
                                to={it.to}
                                className="hover:text-primary"
                            >
                                {it.label}
                            </LocalLink>
                        ) : (
                            <span aria-current="page" className="text-ink">
                                {it.label}
                            </span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}
