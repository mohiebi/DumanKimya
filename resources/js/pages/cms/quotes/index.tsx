import { Form, Head, Link } from '@inertiajs/react';
import { index, show } from '@/routes/cms/quotes';

type Quote = {
    id: number;
    company_name: string;
    contact_person: string;
    email: string;
    status: string;
    created_at: string;
};

export default function QuoteInbox({
    quotes,
    filters,
    newCount,
}: {
    quotes: {
        data: Quote[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    filters: { search?: string; status?: string };
    newCount: number;
}) {
    return (
        <div className="space-y-6 p-6">
            <Head title="Quote requests" />
            <div>
                <h1 className="text-2xl font-bold">Quote requests</h1>
                <p className="text-muted-foreground">{newCount} new requests</p>
            </div>
            <Form
                action={index.url()}
                method="get"
                className="flex flex-wrap gap-3"
            >
                <input
                    name="search"
                    defaultValue={filters.search}
                    placeholder="Search company, contact, or email"
                    className="rounded-md border bg-background px-3 py-2"
                />
                <select
                    name="status"
                    defaultValue={filters.status ?? ''}
                    aria-label="Status"
                    className="rounded-md border bg-background px-3 py-2"
                >
                    <option value="">All statuses</option>
                    <option value="new">New</option>
                    <option value="in_progress">In progress</option>
                    <option value="closed">Closed</option>
                </select>
                <button className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
                    Filter
                </button>
            </Form>
            <div className="divide-y rounded-md border">
                {quotes.data.length === 0 && (
                    <p className="p-4">No quote requests found.</p>
                )}
                {quotes.data.map((quote) => (
                    <Link
                        key={quote.id}
                        href={show(quote.id)}
                        className="flex flex-wrap justify-between gap-2 p-4 hover:bg-accent"
                    >
                        <span>
                            <strong>{quote.company_name}</strong>
                            <br />
                            {quote.contact_person} · {quote.email}
                        </span>
                        <span>
                            {quote.status.replace('_', ' ')} ·{' '}
                            {quote.created_at}
                        </span>
                    </Link>
                ))}
            </div>
            <nav aria-label="Pagination" className="flex gap-2">
                {quotes.links.map(
                    (link, index) =>
                        link.url && (
                            <Link
                                key={index}
                                href={link.url}
                                aria-current={link.active ? 'page' : undefined}
                                className="rounded border px-3 py-1"
                            >
                                {link.label
                                    .replace('&laquo;', '‹')
                                    .replace('&raquo;', '›')}
                            </Link>
                        ),
                )}
            </nav>
        </div>
    );
}
