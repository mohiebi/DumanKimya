import { ArrowUpRight, Download, FileBadge } from 'lucide-react';
import { Button } from '@/components/site/ui/button';
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { publishedCertificates } from '@/data/certificates';
import { PATHS } from '@/i18n/config';
import { DICT } from '@/i18n/dict';
import { useLang } from '@/i18n/use-lang';
import { LocalLink } from './LocalLink';

export function CertificateWall() {
    const { lang, d, pages, preview, contact } = useLang();
    const certificates = publishedCertificates(
        pages.certificates,
        preview === 'certificates',
    );
    const customIntro = d.certificates.sub !== DICT[lang].certificates.sub;

    return (
        <div>
            <h2 className="mb-5 site-heading">{d.certificates.title}</h2>
            {customIntro && (
                <p className="mb-6 max-w-2xl text-muted-foreground">
                    {d.certificates.sub}
                </p>
            )}
            {certificates.length === 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-4 border-y py-5">
                    <p className="text-muted-foreground">
                        {d.corporate.certificatesEmpty}
                    </p>
                    <LocalLink
                        to={PATHS.contact[lang]}
                        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline"
                    >
                        {d.corporate.contactSales}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </LocalLink>
                </div>
            ) : (
                <ul className="divide-y border-y">
                    {certificates.map((certificate) => {
                        const title =
                            certificate.title[lang] ||
                            certificate.title[lang === 'en' ? 'tr' : 'en'];

                        return (
                            <li
                                key={certificate.id}
                                className="grid gap-4 py-6 sm:grid-cols-[1fr_auto] sm:items-center"
                            >
                                <div className="flex items-start gap-3">
                                    <FileBadge
                                        className="mt-1 size-5 shrink-0 text-primary"
                                        aria-hidden="true"
                                    />
                                    <div>
                                        <h3 className="text-lg font-bold">
                                            {title}
                                        </h3>
                                        {certificate.issuer && (
                                            <p className="text-sm text-muted-foreground">
                                                {d.certificates.issuer} ·{' '}
                                                {certificate.issuer}
                                            </p>
                                        )}
                                        {certificate.validUntil && (
                                            <p className="text-sm text-muted-foreground">
                                                {d.certificates.validity} ·{' '}
                                                {certificate.validUntil}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-3">
                                    {certificate.image && (
                                        <Dialog>
                                            <DialogTrigger asChild>
                                                <Button
                                                    size="lg"
                                                    variant="outline"
                                                    aria-label={
                                                        d.certificates.open +
                                                        ' — ' +
                                                        title
                                                    }
                                                >
                                                    {d.certificates.open}
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent
                                                className="max-h-[calc(100dvh-2rem)] overflow-auto bg-brand-white text-brand-charcoal sm:max-w-3xl"
                                                closeLabel={
                                                    d.certificates.closeView
                                                }
                                                aria-describedby={undefined}
                                            >
                                                <DialogTitle className="pr-10">
                                                    {title}
                                                </DialogTitle>
                                                <img
                                                    src={certificate.image}
                                                    alt={title}
                                                    className="max-h-[68dvh] w-full object-contain"
                                                />
                                            </DialogContent>
                                        </Dialog>
                                    )}
                                    {certificate.pdf ? (
                                        <Button
                                            asChild
                                            size="lg"
                                            aria-label={
                                                d.cta.download + ' — ' + title
                                            }
                                        >
                                            <a href={certificate.pdf} download>
                                                <Download aria-hidden="true" />
                                                {d.cta.download}
                                            </a>
                                        </Button>
                                    ) : (
                                        <a
                                            href={
                                                contact.emailHref +
                                                '?subject=' +
                                                encodeURIComponent(title)
                                            }
                                            className="inline-flex min-h-11 items-center text-sm font-bold text-primary underline underline-offset-4"
                                        >
                                            {d.products.notAvailable}
                                        </a>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
