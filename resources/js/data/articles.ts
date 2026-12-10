import storageHall from '@/assets/facility/storage-hall.jpg';
import citricAcid from '@/assets/products/citric-acid-monohydrate.webp';
import type { Lang } from '@/i18n/config';
import type { PageEntry } from '@/i18n/use-lang';
import { preview } from '@/routes/cms/pages/media';
import { show } from '@/routes/site/media';

export function articleImage(entry: PageEntry, lang: Lang, draft = false) {
    if (entry.shared?.image) {
        return {
            src: (draft ? preview : show).url(['articles', entry.shared.image]),
            alt: entry[lang]?.imageAlt ?? '',
        };
    }

    if (entry.id === 'prepare-a-quote-request') {
        return {
            src: storageHall,
            alt:
                lang === 'tr'
                    ? 'Duman Kimya deposundaki endüstriyel konteynerler'
                    : 'Industrial containers inside the Duman Kimya warehouse',
        };
    }

    if (entry.en?.slug === 'product-catalogue-in-english-and-turkish') {
        return {
            src: citricAcid,
            alt:
                lang === 'tr'
                    ? 'Sitrik asit kristalleri'
                    : 'Citric acid crystals',
        };
    }
}
