import {
    Building2,
    BookOpenCheck,
    BookOpen,
    Factory,
    FileBadge,
    FileText,
    FlaskConical,
    Home,
    ListTree,
    Mail,
    MessagesSquare,
    ShieldCheck,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { NAV, type PageKey } from '@/i18n/config';
import { index as knowledgeIndex } from '@/routes/cms/knowledge';
import { edit } from '@/routes/cms/pages';
import { index as quotesIndex } from '@/routes/cms/quotes';
import { index as staffIndex } from '@/routes/cms/staff';
import type { NavItem } from '@/types';

export type CmsDestination = NavItem & {
    description: string;
    icon: LucideIcon;
};
type CmsPageLink = { key: string; title: string };

type CmsPageKey = PageKey | 'navigation';

const pageDetails: Record<
    CmsPageKey,
    { icon: LucideIcon; description: string }
> = {
    navigation: {
        icon: ListTree,
        description: 'Add, remove, and reorder links in the public header.',
    },
    home: {
        icon: Home,
        description: 'Headline, hero photo, and homepage sections.',
    },
    products: {
        icon: FlaskConical,
        description:
            'Product finder, search keywords, inquiry labels and document center files.',
    },
    industries: {
        icon: Factory,
        description: 'Industry profiles and related products.',
    },
    certificates: {
        icon: FileBadge,
        description: 'Certificate listings, images, and PDFs.',
    },
    articles: {
        icon: FileText,
        description: 'Bilingual articles and company announcements.',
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

const pageOrder: readonly string[] = ['navigation', 'home', ...NAV, 'privacy'];

export function cmsPages(navigation: CmsPageLink[]): CmsDestination[] {
    const listedPages = new Map(navigation.map((page) => [page.key, page]));
    const orderedKeys = new Set([...pageOrder, ...listedPages.keys()]);

    return Array.from(orderedKeys).flatMap((key) => {
        const page = listedPages.get(key);
        if (!page) return [];

        const details = Object.hasOwn(pageDetails, key)
            ? pageDetails[key as CmsPageKey]
            : { icon: FileText, description: 'Page content and SEO.' };

        return [{ ...details, title: page.title, href: edit(key) }];
    });
}

export const knowledgeBase: CmsDestination = {
    title: 'AI knowledge base',
    description: 'Manage FAQs, notes and PDFs for the sales assistant.',
    href: knowledgeIndex(),
    icon: BookOpenCheck,
};

export const quoteRequests: CmsDestination = {
    title: 'Quote requests',
    description:
        'Review individual materials, packaging and quantities, then update inquiry status.',
    href: quotesIndex(),
    icon: Mail,
};

export const staffManagement: CmsDestination = {
    title: 'Staff',
    description: 'Create accounts and manage CMS access.',
    href: staffIndex(),
    icon: Users,
};
