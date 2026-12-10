import {
    Building2,
    BookOpen,
    Factory,
    FileBadge,
    FileText,
    FlaskConical,
    Home,
    Mail,
    MessagesSquare,
    Newspaper,
    ShieldCheck,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { NAV, RESOURCE_SECTIONS, type PageKey } from '@/i18n/config';
import { edit } from '@/routes/cms/pages';
import { index as quotesIndex } from '@/routes/cms/quotes';
import { index as staffIndex } from '@/routes/cms/staff';
import type { NavItem } from '@/types';

export type CmsDestination = NavItem & {
    description: string;
    icon: LucideIcon;
};
type CmsPageLink = { key: string; title: string };

const pageDetails: Record<PageKey, { icon: LucideIcon; description: string }> =
    {
        home: {
            icon: Home,
            description: 'Headline, hero photo, and homepage sections.',
        },
        products: {
            icon: FlaskConical,
            description: 'Catalog, specifications, and product documents.',
        },
        industries: {
            icon: Factory,
            description: 'Industry profiles and related products.',
        },
        certificates: {
            icon: FileBadge,
            description: 'Certificate listings, images, and PDFs.',
        },
        news: {
            icon: Newspaper,
            description: 'Company announcements in English and Turkish.',
        },
        articles: {
            icon: FileText,
            description: 'Bilingual articles, summaries, and cover images.',
        },
        catalogues: {
            icon: BookOpen,
            description: 'Manage separate English and Turkish PDF downloads.',
        },
        about: {
            icon: Building2,
            description: 'Company information and facility photography.',
        },
        facility: {
            icon: Factory,
            description: 'Facility overview and photo tour copy.',
        },
        contact: {
            icon: MessagesSquare,
            description: 'Contact details and the quote form introduction.',
        },
        privacy: {
            icon: ShieldCheck,
            description: 'Privacy policy in English and Turkish.',
        },
    };

const pageOrder: readonly string[] = [
    'home',
    ...NAV,
    ...RESOURCE_SECTIONS,
    'privacy',
];

export function cmsPages(navigation: CmsPageLink[]): CmsDestination[] {
    const listedPages = new Map(navigation.map((page) => [page.key, page]));
    const orderedKeys = new Set([...pageOrder, ...listedPages.keys()]);

    return Array.from(orderedKeys).flatMap((key) => {
        const page = listedPages.get(key);
        if (!page) return [];

        const details = Object.hasOwn(pageDetails, key)
            ? pageDetails[key as PageKey]
            : { icon: FileText, description: 'Page content and SEO.' };

        return [{ ...details, title: page.title, href: edit(key) }];
    });
}

export const quoteRequests: CmsDestination = {
    title: 'Quote requests',
    description: 'Review inquiries and update their status.',
    href: quotesIndex(),
    icon: Mail,
};

export const staffManagement: CmsDestination = {
    title: 'Staff',
    description: 'Create accounts and manage CMS access.',
    href: staffIndex(),
    icon: Users,
};
