import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard } from '@/routes';
import { edit } from '@/routes/cms/pages';
import { index } from '@/routes/cms/quotes';

export default function Dashboard() {
    const { canManageCms, canManageQuotes, cmsNavigation } = usePage<{
        canManageCms: boolean;
        canManageQuotes: boolean;
        cmsNavigation: { key: string; title: string }[];
    }>().props;
    return (
        <>
            <Head title="Dashboard" />
            <div className="space-y-6 p-6">
                <h1 className="text-2xl font-bold">Dashboard</h1>
                <p className="text-muted-foreground">
                    Manage your website and customer requests.
                </p>
                {!canManageCms && (
                    <p className="rounded-lg border p-5">
                        Your account does not have CMS access. An administrator
                        can grant access.
                    </p>
                )}
                <div className="grid gap-4 md:grid-cols-2">
                    {canManageCms &&
                        cmsNavigation.map(({ key, title }) => (
                            <Link
                                key={key}
                                href={edit(key)}
                                className="rounded-lg border bg-card p-6 font-bold hover:bg-accent"
                            >
                                {title}
                            </Link>
                        ))}
                    {canManageQuotes && (
                        <Link
                            href={index()}
                            className="rounded-lg border bg-card p-6 hover:bg-accent"
                        >
                            <h2 className="font-bold">Quote requests</h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Review and manage incoming requests.
                            </p>
                        </Link>
                    )}
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
