import productionHall from '@/assets/facility/hall-aisle.webp';
import warehouseExterior from '@/assets/facility/warehouse-exterior.jpg';
import warehouseLoading from '@/assets/facility/dispatch-bay.webp';
import facilityEntrance from '@/assets/facility/facility-entrance.jpg';
import officeFacade from '@/assets/facility/office-facade.jpg';
import storageHall from '@/assets/facility/ibc-stacks.webp';
import siteYard from '@/assets/facility/site-yard.jpg';
import type { PageContent } from '@/i18n/use-lang';
import { preview } from '@/routes/cms/pages/media';
import { show } from '@/routes/site/media';

/** Real Duman Kimya plant photos, order matches DICT[lang].about.gallery captions. */
export const FACILITY_PHOTOS = [
    productionHall,
    warehouseExterior,
    warehouseLoading,
    facilityEntrance,
    officeFacade,
    storageHall,
    siteYard,
];
const HERO_PHOTO = warehouseExterior;
export const ABOUT_PHOTO = officeFacade;

export function heroPhoto(
    content: PageContent | undefined,
    draft: boolean,
    fallback = HERO_PHOTO,
): string {
    const asset = content?.shared?.heroImage;
    const url = draft ? preview.url : show.url;
    return asset ? url(['home', asset]) : fallback;
}

export function aboutPhotos(content: PageContent | undefined, draft: boolean) {
    const url = draft ? preview.url : show.url;
    const image = (field: string, fallback: string) => {
        const asset = content?.shared?.[field];
        return asset ? url(['about', asset]) : fallback;
    };

    return {
        main: image('mainImage', ABOUT_PHOTO),
        gallery: FACILITY_PHOTOS.map((photo, index) =>
            image(`gallery${index}`, photo),
        ),
    };
}
