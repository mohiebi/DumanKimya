import type { Localized } from '@/i18n/config';
import type { PageContent, PageEntry } from '@/i18n/use-lang';
import { preview } from '@/routes/cms/pages/media';
import { show } from '@/routes/site/media';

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

export function certificateEntries(): PageEntry[] {
    return CERTIFICATES.map((item) => ({
        id: item.id,
        en: { title: item.title.en },
        tr: { title: item.title.tr },
        shared: { issuer: item.issuer, validUntil: item.validUntil },
    }));
}

export function publishedCertificates(
    content: PageContent | undefined,
    draft: boolean,
): Certificate[] {
    const mediaUrl = draft ? preview.url : show.url;
    return (
        content?.items?.map(({ id, en, tr, shared }) => ({
            id,
            title: { en: en?.title ?? '', tr: tr?.title ?? '' },
            issuer: shared?.issuer ?? '',
            validUntil: shared?.validUntil ?? '',
            image: shared?.image
                ? mediaUrl(['certificates', shared.image])
                : null,
            pdf: shared?.pdf ? mediaUrl(['certificates', shared.pdf]) : null,
        })) ?? CERTIFICATES
    );
}
