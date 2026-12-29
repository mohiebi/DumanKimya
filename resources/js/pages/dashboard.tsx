import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { heroPhoto } from '@/data/facility';
import {
    cmsPages,
    knowledgeBase,
    quoteRequests,
    staffManagement,
    type CmsDestination,
} from '@/lib/cms-navigation';
import { dashboard } from '@/routes';
import { edit } from '@/routes/cms/pages';

export default function Dashboard() {
    const {
        canManageCms,
        canManageQuotes,
        canManageStaff,
        canManageKnowledge,
        cmsNavigation,
    } = usePage().props;
    const pages = canManageCms ? cmsPages(cmsNavigation) : [];
    const operations = [
        ...(canManageQuotes ? [quoteRequests] : []),
        ...(canManageKnowledge ? [knowledgeBase] : []),
        ...(canManageStaff ? [staffManagement] : []),
    ];

    return (
        <>
            <Head title="Dashboard" />

            <section className="relative isolate overflow-hidden bg-brand-charcoal px-5 py-10 text-brand-white sm:px-8 sm:py-12 lg:px-10 lg:py-14">
                <img
                    src={heroPhoto(undefined, false)}
                    className="pointer-events-none absolute inset-0 -z-20 size-full object-cover object-[50%_42%]"
                    alt=""
                    fetchPriority="high"
                />
                <div className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-r from-brand-charcoal via-brand-charcoal/95 via-58% to-brand-charcoal/20 max-sm:bg-brand-charcoal/70" />
                <div className="max-w-2xl sm:w-[62%]">
                    <span
                        className="mb-5 block h-1 w-12 bg-brand-amber"
                        aria-hidden="true"
                    />
                    <h1 className="font-display text-4xl leading-[1.05] font-black tracking-tight sm:text-5xl xl:text-6xl">
                        Website{' '}
                        <span className="text-brand-amber">dashboard</span>
                    </h1>
                    {canManageCms && (
                        <>
                            <p className="mt-4 max-w-md text-base leading-relaxed text-brand-white/90 sm:text-lg">
                                Manage the English and Turkish versions of the
                                Duman Kimya website.
                            </p>
                            <Link
                                href={edit('home')}
                                className="mt-6 inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-md bg-brand-rust px-4 py-2 font-bold text-brand-white transition-colors hover:bg-brand-rust/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber motion-reduce:transition-none"
                            >
                                Edit homepage
                                <ArrowRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </>
                    )}
                </div>
            </section>

            <div className="@container/dashboard flex-1 bg-secondary px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
                {canManageCms ? (
                    <div
                        className={
                            operations.length > 0
                                ? 'grid items-start gap-8 @min-[65rem]/dashboard:grid-cols-[minmax(0,1fr)_18rem]'
                                : undefined
                        }
                    >
                        <section
                            aria-labelledby="website-pages"
                            className="@container/pages min-w-0"
                        >
                            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                                <h2
                                    id="website-pages"
                                    className="font-display text-2xl font-black tracking-tight sm:text-3xl"
                                >
                                    Website pages
                                </h2>
                                <span className="text-sm text-muted-foreground">
                                    {pages.length}{' '}
                                    {pages.length === 1 ? 'page' : 'pages'}
                                </span>
                            </div>
                            <ul className="grid gap-3 @min-[28rem]/pages:grid-cols-2 @min-[43rem]/pages:grid-cols-3 @min-[66rem]/pages:grid-cols-4">
                                {pages.map((page) => (
                                    <li key={page.title}>
                                        <PageCard page={page} />
                                    </li>
                                ))}
                            </ul>
                        </section>

                        {operations.length > 0 && (
                            <aside aria-labelledby="operations">
                                <h2
                                    id="operations"
                                    className="mb-5 font-display text-2xl font-black tracking-tight sm:text-3xl"
                                >
                                    Operations
                                </h2>
                                <ul className="divide-y overflow-hidden rounded-lg border bg-card text-card-foreground">
                                    {operations.map((operation) => (
                                        <li key={operation.title}>
                                            <Link
                                                href={operation.href}
                                                className="group flex min-h-20 cursor-pointer items-start gap-3 p-4 transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
                                            >
                                                <operation.icon
                                                    className="mt-0.5 size-5 shrink-0 text-primary"
                                                    aria-hidden="true"
                                                />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block font-bold">
                                                        {operation.title}
                                                    </span>
                                                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                                                        {operation.description}
                                                    </span>
                                                </span>
                                                <ArrowRight
                                                    className="mt-1 size-4 shrink-0 text-primary"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </aside>
                        )}
                    </div>
                ) : (
                    <p className="max-w-xl rounded-lg border bg-card p-5 text-card-foreground">
                        Your account does not have CMS access. An administrator
                        can grant access.
                    </p>
                )}
            </div>
        </>
    );
}

function PageCard({ page }: { page: CmsDestination }) {
    return (
        <Link
            href={page.href}
            className="group flex h-full min-h-36 cursor-pointer flex-col rounded-lg border bg-card p-4 text-card-foreground transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none sm:p-5"
        >
            <div className="flex items-start justify-between gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-md bg-accent text-primary">
                    <page.icon className="size-5" aria-hidden="true" />
                </span>
                <ArrowRight
                    className="mt-1 size-4 text-primary transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none"
                    aria-hidden="true"
                />
            </div>
            <h3 className="mt-4 text-base font-bold">{page.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {page.description}
            </p>
        </Link>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
