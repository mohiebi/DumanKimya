import type { Localized } from '@/i18n/config';

export interface Certificate {
    id: string;
    title: Localized;
    issuer: string;
    validUntil: string;
    pdf: string | null;
    image: string | null;
}

/** Placeholders until Duman Kimya supplies the real certificates. */
export const CERTIFICATES: Certificate[] = [1, 2, 3, 4].map((n) => ({
    id: `cert-${n}`,
    title: { en: `[Certificate ${n} title]`, tr: `[Sertifika ${n} adı]` },
    issuer: '[issuer]',
    validUntil: '[date]',
    pdf: null,
    image: null,
}));
