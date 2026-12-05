import { MessageCircle } from 'lucide-react';
import { useLang } from '@/i18n/use-lang';

export function WhatsAppButton() {
    const { d, contact } = useLang();
    if (!contact.whatsappHref) return null;

    return (
        <a
            href={contact.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={d.cta.whatsapp}
            className="fixed right-5 bottom-5 z-40 inline-flex size-14 items-center justify-center rounded-full bg-whatsapp text-primary-foreground shadow-lg transition-transform hover:scale-105"
        >
            <MessageCircle className="size-6" aria-hidden="true" />
        </a>
    );
}
