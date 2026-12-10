import { NAV, PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { LanguageSwitcher } from './LanguageSwitcher';
import { LocalLink } from './LocalLink';
import { Logo } from './Logo';

export function Footer() {
    const { lang, d, contact } = useLang();

    return (
        <footer className="bg-brand-charcoal site-dark">
            <div className="container-page grid gap-10 py-12 md:grid-cols-[1.25fr_1fr_1fr] md:py-16">
                <div>
                    <Logo onCharcoal />
                    <p className="mt-4 max-w-64 text-sm leading-relaxed text-hero-muted">
                        {d.brand.tagline}
                    </p>
                    <LanguageSwitcher onCharcoal className="mt-4 -ml-2" />
                </div>
                <div>
                    <h2 className="mb-3 text-sm font-bold">{d.footer.pages}</h2>
                    <ul className="grid gap-x-5 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
                        {([...NAV, 'news', 'articles', 'privacy'] as const).map(
                            (key) => (
                                <li key={key}>
                                    <LocalLink
                                        to={PATHS[key][lang]}
                                        className="inline-flex min-h-10 items-center text-sm text-hero-muted hover:text-brand-amber"
                                    >
                                        {d.nav[key]}
                                    </LocalLink>
                                </li>
                            ),
                        )}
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
