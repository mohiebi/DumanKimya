import type { Localized } from '@/i18n/config';
import type { PageContent } from '@/i18n/use-lang';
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

export function publishedCertificates(
    content: PageContent | undefined,
    draft: boolean,
): Certificate[] {
    const mediaUrl = draft ? preview.url : show.url;
    return (content?.items ?? [])
        .map(({ id, en, tr, shared }) => ({
            id,
            title: {
                en: (en?.title ?? '')
                    .trim()
                    .replace(/^\[Certificate \d+ title\]$/, ''),
                tr: (tr?.title ?? '')
                    .trim()
                    .replace(/^\[Sertifika \d+ adı\]$/, ''),
            },
            issuer: shared?.issuer === '[issuer]' ? '' : (shared?.issuer ?? ''),
            validUntil:
                shared?.validUntil === '[date]'
                    ? ''
                    : (shared?.validUntil ?? ''),
            image: shared?.image
                ? mediaUrl(['certificates', shared.image])
                : null,
            pdf: shared?.pdf ? mediaUrl(['certificates', shared.pdf]) : null,
        }))
        .filter(({ title }) => title.en || title.tr);
}
