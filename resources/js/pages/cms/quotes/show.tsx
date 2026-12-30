import { Form, Head, Link } from '@inertiajs/react';
import { index, update } from '@/routes/cms/quotes';

type Quote = {
    id: number;
    company_name: string;
    contact_person: string;
    email: string;
    phone: string | null;
    country: string | null;
    products: string[];
    items: {
        id: string;
        quantity: string | null;
        unit: string;
        packaging: string | null;
    }[];
    quantity: string | null;
    quantity_unit: string | null;
    delivery: string | null;
    message: string | null;
    language: string;
    source_product: string | null;
    created_at: string;
    status: string;
    internal_notes: string | null;
    product_snapshot: Record<
        string,
        { en: string; tr: string; formula: string | null }
    >;
};

export default function QuoteDetails({ quote }: { quote: Quote }) {
    const productName = (id: string) => {
        const snapshot = quote.product_snapshot[id];
        return snapshot?.[quote.language === 'tr' ? 'tr' : 'en'] ?? id;
    };
    const details = [
        ['Contact', quote.contact_person],
        ['Email', quote.email],
        ['Phone', quote.phone],
        ['Country', quote.country],
        ['Products', quote.products.map(productName).join(', ')],
        ...quote.items.map((item) => [
            productName(item.id),
            [item.quantity && item.quantity + ' ' + item.unit, item.packaging]
                .filter(Boolean)
                .join(' · ') || 'Quantity on request',
        ]),
        [
            'Quantity',
            [quote.quantity, quote.quantity_unit].filter(Boolean).join(' '),
        ],
        ['Delivery', quote.delivery],
        ['Message', quote.message],
        ['Language', quote.language],
        [
            'Source product',
            quote.source_product ? productName(quote.source_product) : null,
        ],
        ['Received', quote.created_at],
    ];
    return (
        <div className="w-full min-w-0 space-y-6 p-4 sm:p-6">
            <Head title="Quote request" />
            <Link href={index()} className="text-primary underline">
                Back to quote requests
            </Link>
            <h1 className="text-2xl font-bold">{quote.company_name}</h1>
            <dl className="divide-y rounded-md border">
                {details.map(([label, value]) => (
                    <div key={label} className="grid gap-1 p-3 sm:grid-cols-3">
                        <dt className="font-bold">{label}</dt>
                        <dd className="whitespace-pre-wrap sm:col-span-2">
                            {value || '—'}
                        </dd>
                    </div>
                ))}
            </dl>
            <Form {...update.form(quote.id)} className="space-y-4">
                {({ errors, processing }) => (
                    <>
                        <label className="block font-bold">
                            Status
                            <select
                                name="status"
                                defaultValue={quote.status}
                                className="mt-1 block w-full rounded-md border bg-background p-2"
                            >
                                <option value="new">New</option>
                                <option value="in_progress">In progress</option>
                                <option value="closed">Closed</option>
                            </select>
                        </label>
                        {errors.status && (
                            <p className="text-destructive">{errors.status}</p>
                        )}
                        <label className="block font-bold">
                            Internal notes
                            <textarea
                                name="internal_notes"
                                defaultValue={quote.internal_notes ?? ''}
                                rows={5}
                                className="mt-1 block w-full rounded-md border bg-background p-2 font-normal"
                            />
                        </label>
                        {errors.internal_notes && (
                            <p className="text-destructive">
                                {errors.internal_notes}
                            </p>
                        )}
                        <button
                            disabled={processing}
                            className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
                        >
                            Save changes
                        </button>
                    </>
                )}
            </Form>
        </div>
    );
}
