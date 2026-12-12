import { ArrowUp } from 'lucide-react';
import { NAV, PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { LanguageSwitcher } from './LanguageSwitcher';
import { LocalLink } from './LocalLink';
import { Logo } from './Logo';

export function Footer() {
    const { lang, d, contact } = useLang();

    return (
        <footer className="site-footer bg-brand-charcoal site-dark">
            <div className="container-page">
                <div className="flex items-center justify-between gap-6 border-b py-10 md:py-16">
                    <div className="footer-lockup">
                        <Logo onCharcoal />
                    </div>
                    <a
                        href="#page-start"
                        className="inline-flex min-h-12 shrink-0 items-center gap-3 text-sm font-bold hover:text-brand-amber"
                    >
                        <span className="sr-only sm:not-sr-only">
                            {lang === 'tr' ? 'Başa dön' : 'Back to top'}
                        </span>
                        <ArrowUp
                            aria-hidden="true"
                            className="size-12 border p-3"
                        />
                    </a>
                </div>
            </div>
            <div className="container-page grid gap-10 py-12 md:grid-cols-[1.25fr_1fr_1fr] md:py-16">
                <div>
                    <p className="max-w-sm text-2xl leading-tight font-light tracking-tight md:text-3xl">
                        {d.brand.tagline}
                    </p>
                    <LanguageSwitcher onCharcoal className="mt-4 -ml-2" />
                </div>
                <div>
                    <h2 className="mb-3 text-sm font-bold">{d.footer.pages}</h2>
                    <ul className="grid grid-cols-2 gap-x-5 md:grid-cols-1 xl:grid-cols-2">
                        {([...NAV, 'privacy'] as const).map((key) => (
                            <li key={key}>
                                <LocalLink
                                    to={PATHS[key][lang]}
                                    className="inline-flex min-h-11 items-center text-sm text-hero-muted hover:text-brand-amber"
                                >
                                    {d.nav[key]}
                                </LocalLink>
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h2 className="mb-4 text-sm font-bold">
                        {d.footer.contact}
                    </h2>
                    <address className="flex flex-col items-start gap-3 text-sm leading-relaxed text-hero-muted not-italic">
                        <p className="font-bold text-brand-white">
                            {contact.companyName}
                        </p>
                        <p>{contact.address}</p>
                        {contact.phone && (
                            <a
                                className="hover:text-brand-amber"
                                href={contact.phoneHref}
                            >
                                {contact.phone}
                            </a>
                        )}
                        <a
                            className="break-all hover:text-brand-amber"
                            href={contact.emailHref}
                        >
                            {contact.email}
                        </a>
                    </address>
                </div>
            </div>
            <div className="border-t">
                <p className="container-page py-5 text-xs text-hero-muted">
                    © {new Date().getFullYear()} {d.brand.name}.{' '}
                    {d.footer.rights}
                </p>
            </div>
        </footer>
    );
}
