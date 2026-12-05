import { useEffect, useState } from 'react';
import { Download, FileBadge, X } from 'lucide-react';
import { Button } from '@/components/site/ui/button';
import { publishedCertificates, type Certificate } from '@/data/certificates';
import { useLang } from '@/i18n/use-lang';

function Sheet({ cert, big }: { cert: Certificate; big?: boolean }) {
    const { lang, d } = useLang();
    return cert.image ? (
        <img
            src={cert.image}
            alt={cert.title[lang]}
            className="h-full w-full object-contain"
        />
    ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-card p-4 text-center text-sm text-muted-foreground">
            <FileBadge
                className={
                    big ? 'size-20 text-highlight' : 'size-10 text-highlight'
                }
                strokeWidth={1.25}
                aria-hidden="true"
            />
            <span
                className={
                    big
                        ? 'text-xl font-bold text-foreground'
                        : 'font-bold text-foreground'
                }
            >
                {cert.title[lang]}
            </span>
            {d.certificates.placeholder}
        </div>
    );
}

export function CertificateWall() {
    const { lang, d, pages, preview } = useLang();
    const certificates = publishedCertificates(
        pages.certificates,
        preview === 'certificates',
    );
    const [open, setOpen] = useState<Certificate | null>(null);
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <section className="py-16 cert-wall md:py-24">
            <div className="container-page grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
                {certificates.map((c, n) => (
                    <div key={c.id} className="flex flex-col items-center">
                        <span
                            className="size-3 rounded-full bg-highlight shadow-[0_2px_4px_rgb(0_0_0/.6)]"
                            aria-hidden="true"
                        />
                        <div
                            className="w-full animate-cert-sway"
                            style={{ animationDelay: `${n * -1.7}s` }}
                        >
                            <svg
                                viewBox="0 0 100 20"
                                className="h-8 w-full text-hero-muted"
                                aria-hidden="true"
                            >
                                <path
                                    d="M50 0 L12 20 M50 0 L88 20"
                                    stroke="currentColor"
                                    strokeWidth=".6"
                                    fill="none"
                                />
                            </svg>
                            <button
                                type="button"
                                onClick={() => setOpen(c)}
                                aria-label={`${d.certificates.open}: ${c.title[lang]}`}
                                className="block aspect-[3/4] w-full border-[10px] border-[var(--frame)] bg-card p-2 shadow-[0_30px_40px_-15px_rgb(0_0_0/.7)] transition-transform duration-300 hover:scale-105 focus-visible:scale-105"
                            >
                                <Sheet cert={c} />
                            </button>
                        </div>
                        {(c.issuer || c.validUntil) && (
                            <p className="mt-6 text-center text-sm text-hero-muted">
                                {[c.issuer, c.validUntil]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </p>
                        )}
                    </div>
                ))}
            </div>
            {open && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={open.title[lang]}
                    className="fixed inset-0 z-[70] flex flex-col bg-hero-bg/95 p-4 backdrop-blur md:p-8"
                >
                    <div className="flex justify-end gap-2">
                        {open.pdf && (
                            <Button asChild variant="secondary">
                                <a href={open.pdf} download>
                                    <Download />
                                    {d.cta.download}
                                </a>
                            </Button>
                        )}
                        <Button
                            variant="secondary"
                            onClick={() => setOpen(null)}
                            autoFocus
                        >
                            <X />
                            {d.certificates.closeView}
                        </Button>
                    </div>
                    <div className="mx-auto mt-4 min-h-0 w-full max-w-3xl flex-1 animate-cert-open border-[12px] border-[var(--frame)]">
                        <Sheet cert={open} big />
                    </div>
                </div>
            )}
        </section>
    );
}
