import type { Localized } from '@/i18n/config';
import type { PageContent, PageEntry } from '@/i18n/use-lang';

export type IndustryId = string;

export interface Industry {
    id: IndustryId;
    name: Localized;
    text: Localized;
}

export const INDUSTRIES: Industry[] = [
    {
        id: 'water',
        name: {
            en: 'Water and wastewater treatment',
            tr: 'Su ve atık su arıtma',
        },
        text: {
            en: 'pH control, disinfection and precipitation.',
            tr: 'pH ayarı, dezenfeksiyon ve çöktürme.',
        },
    },
    {
        id: 'detergents',
        name: {
            en: 'Detergents and cleaning',
            tr: 'Deterjan ve temizlik ürünleri',
        },
        text: {
            en: 'Saponification, bleaching and descaling.',
            tr: 'Sabunlaştırma, ağartma ve kireç çözme.',
        },
    },
    {
        id: 'textile',
        name: { en: 'Textile', tr: 'Tekstil' },
        text: {
            en: 'Scouring, mercerising and bleaching.',
            tr: 'Ön terbiye, merserizasyon ve ağartma.',
        },
    },
    {
        id: 'paper',
        name: { en: 'Paper and pulp', tr: 'Kâğıt ve selüloz' },
        text: {
            en: 'Pulping and pulp bleaching.',
            tr: 'Hamur hazırlama ve selüloz ağartma.',
        },
    },
    {
        id: 'food',
        name: { en: 'Food and beverage', tr: 'Gıda ve içecek' },
        text: {
            en: 'Acidity regulation and processing aids.',
            tr: 'Asitlik düzenleme ve işlem yardımcıları.',
        },
    },
    {
        id: 'pharma',
        name: { en: 'Pharmaceuticals', tr: 'İlaç' },
        text: {
            en: 'Process chemicals and pH adjustment.',
            tr: 'Proses kimyasalları ve pH ayarı.',
        },
    },
    {
        id: 'chemical',
        name: { en: 'Chemical industry', tr: 'Kimya sanayi' },
        text: {
            en: 'Raw materials for synthesis and neutralisation.',
            tr: 'Sentez ve nötralizasyon için hammaddeler.',
        },
    },
    {
        id: 'oilgas',
        name: { en: 'Oil and gas', tr: 'Petrol ve gaz' },
        text: {
            en: 'Drilling fluids and refining.',
            tr: 'Sondaj sıvıları ve rafinasyon.',
        },
    },
    {
        id: 'construction',
        name: { en: 'Construction', tr: 'İnşaat' },
        text: {
            en: 'Concrete accelerators and dust control.',
            tr: 'Beton hızlandırıcılar ve toz kontrolü.',
        },
    },
    {
        id: 'metal',
        name: { en: 'Metal processing', tr: 'Metal işleme' },
        text: {
            en: 'Surface cleaning and treatment.',
            tr: 'Yüzey temizleme ve işlem.',
        },
    },
];

export function industryEntries(): PageEntry[] {
    return INDUSTRIES.map(({ id, name, text }) => ({
        id,
        en: { name: name.en, text: text.en },
        tr: { name: name.tr, text: text.tr },
    }));
}

export function publishedIndustries(content: PageContent | undefined): Industry[] {
    return content?.items?.map(({ id, en, tr }) => ({
        id,
        name: { en: en?.name ?? '', tr: tr?.name ?? '' },
        text: { en: en?.text ?? '', tr: tr?.text ?? '' },
    })) ?? INDUSTRIES;
}
