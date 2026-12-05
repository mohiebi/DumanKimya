import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { dashboard, home } from '@/routes';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="sticky top-0 z-10 flex min-h-16 shrink-0 items-center justify-between gap-3 border-b bg-background px-5 sm:px-8 lg:px-10">
            <div className="flex min-w-0 items-center gap-2">
                <SidebarTrigger className="-ml-2 size-11 shrink-0 cursor-pointer" />
                {breadcrumbs.length > 0 ? (
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                ) : (
                    <Link
                        href={dashboard()}
                        className="rounded-sm text-sm font-bold text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                        Dashboard
                    </Link>
                )}
            </div>
            <a
                href={home.url()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-bold text-foreground transition-colors hover:border-primary hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
            >
                View website
                <ArrowUpRight
                    className="size-4 text-primary"
                    aria-hidden="true"
                />
                <span className="sr-only"> (opens in a new tab)</span>
            </a>
        </header>
    );
}
