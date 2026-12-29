import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, X } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Button } from '@/components/ui/button';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import {
    cmsPages,
    knowledgeBase,
    quoteRequests,
    staffManagement,
} from '@/lib/cms-navigation';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const overview: NavItem[] = [
    { title: 'Dashboard', href: dashboard(), icon: LayoutGrid },
];

export function AppSidebar() {
    const {
        canManageQuotes,
        canManageCms,
        canManageStaff,
        canManageKnowledge,
        cmsNavigation,
    } = usePage().props;
    const { isMobile, setOpenMobile } = useSidebar();
    const pages = canManageCms ? cmsPages(cmsNavigation) : [];
    const operations = [
        ...(canManageQuotes ? [quoteRequests] : []),
        ...(canManageKnowledge ? [knowledgeBase] : []),
        ...(canManageStaff ? [staffManagement] : []),
    ];

    return (
        <Sidebar collapsible="icon">
            <div className="cms-sidebar flex min-h-0 flex-1 flex-col bg-sidebar text-sidebar-foreground">
                <SidebarHeader className="min-h-16 shrink-0 flex-row items-center border-b border-sidebar-border">
                    <SidebarMenu className="min-w-0 flex-1">
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                size="lg"
                                asChild
                                className="cursor-pointer rounded-sm px-3 group-data-[collapsible=icon]:justify-center hover:bg-transparent"
                            >
                                <Link
                                    href={dashboard()}
                                    aria-label="Duman Kimya dashboard"
                                    onSuccess={() => setOpenMobile(false)}
                                >
                                    <AppLogo onCharcoal />
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                    {isMobile && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-11 shrink-0 cursor-pointer text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-sidebar-ring"
                            aria-label="Close navigation"
                            onClick={() => setOpenMobile(false)}
                        >
                            <X aria-hidden="true" />
                        </Button>
                    )}
                </SidebarHeader>

                <SidebarContent className="py-3">
                    <nav aria-label="CMS navigation" className="space-y-2">
                        <NavMain items={overview} />
                        {pages.length > 0 && (
                            <NavMain items={pages} label="Website pages" />
                        )}
                        {operations.length > 0 && (
                            <NavMain
                                items={operations}
                                label="Operations"
                                includeChildren
                            />
                        )}
                    </nav>
                </SidebarContent>

                <SidebarFooter className="border-t border-sidebar-border">
                    <NavUser />
                </SidebarFooter>
            </div>
        </Sidebar>
    );
}
