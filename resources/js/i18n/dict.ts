import siteCopy from './site-copy.json';
import type { Lang } from './config';

export type Dict = typeof siteCopy.en;
export const DICT: Record<Lang, Dict> = siteCopy;
export const t = (lang: Lang) => DICT[lang];
