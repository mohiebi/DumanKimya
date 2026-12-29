import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            canManageCms: boolean;
            canManageQuotes: boolean;
            canManageStaff: boolean;
            canManageKnowledge: boolean;
            cmsNavigation: { key: string; title: string }[];
            [key: string]: unknown;
        };
    }
}
