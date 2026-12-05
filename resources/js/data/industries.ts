import type { Localized } from '@/i18n/config';
import type { PageContent, PageEntry } from '@/i18n/use-lang';
import defaults from './industry-defaults.json';

export type IndustryId = string;

export interface Industry {
    id: IndustryId;
    name: Localized;
    text: Localized;
}

export function industryEntries(): PageEntry[] {
    return defaults;
}

export function publishedIndustries(content?: PageContent): Industry[] {
    return (content?.items ?? industryEntries()).map(({ id, en, tr }) => ({
        id,
        name: { en: en?.name ?? '', tr: tr?.name ?? '' },
        text: { en: en?.text ?? '', tr: tr?.text ?? '' },
    }));
}
