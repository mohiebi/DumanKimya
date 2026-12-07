import { NAV, PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { LocalLink } from './LocalLink';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Footer() {
    const { lang, d, contact } = useLang();
    return (
        <footer className="border-t bg-surface-alt">
            <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
                <div className="space-y-4">
                    <Logo />
                    <p className="max-w-xs text-sm text-muted-foreground">
                        {d.brand.tagline}
                    </p>
                </div>
                <div>
                    <h2 className="mb-4 text-sm font-bold">{d.footer.pages}</h2>
                    <ul className="space-y-2 text-sm">
                        {[...NAV, 'privacy' as const].map((k) => (
                            <li key={k}>
                                <LocalLink
                                    to={PATHS[k][lang]}
                                    className="hover:text-primary"
                                >
                                    {d.nav[k]}
                                </LocalLink>
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h2 className="mb-4 text-sm font-bold">
                        {d.footer.contact}
                    </h2>
                    <address className="space-y-2 text-sm not-italic">
                        <p className="font-bold">{contact.companyName}</p>
                        <p>{contact.address}</p>
                        <p>
                            {d.contact.phone}: {contact.phone}
                        </p>
                        <p>
                            {d.contact.email}:{' '}
                            <a
                                className="hover:underline"
                                href={contact.emailHref}
                            >
                                {contact.email}
                            </a>
                        </p>
                    </address>
                    <div className="mt-6">
                        <h2 className="mb-2 text-sm font-bold">
                            {d.footer.language}
                        </h2>
                        <LanguageSwitcher />
                    </div>
                </div>
            </div>
            <div className="border-t">
                <p className="container-page py-5 text-xs text-muted-foreground">
                    © {new Date().getFullYear()} {d.brand.name}.{' '}
                    {d.footer.rights}
                </p>
            </div>
        </footer>
    );
}
