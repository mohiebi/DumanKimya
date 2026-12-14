import { useHttp } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { useState } from 'react';
import { Button } from '@/components/site/ui/button';
import { Textarea } from '@/components/site/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ProductId } from '@/data/products';
import { useLang } from '@/i18n/use-lang';
import { cn } from '@/lib/utils';
import { store } from '@/routes/quote-requests';

type ErrorKey = keyof ReturnType<typeof useLang>['d']['form']['errors'];

const fields = [
    { name: 'company', autoComplete: 'organization', required: true },
    { name: 'contact', autoComplete: 'name', required: true },
    { name: 'email', autoComplete: 'email', type: 'email', required: true },
    { name: 'phone', autoComplete: 'tel', type: 'tel' },
    { name: 'country', autoComplete: 'country-name' },
] as const satisfies readonly {
    name: string;
    autoComplete: string;
    type?: string;
    required?: boolean;
}[];

export function QuoteForm({ preselect }: { preselect?: ProductId }) {
    const { lang, d, preview, catalog } = useLang();
    const f = d.form;
    const [serverError, setServerError] = useState<ErrorKey | null>(null);
    const form = useHttp({
        company: '',
        contact: '',
        email: '',
        phone: '',
        country: '',
        quantity: '',
        unit: 'tonne',
        products: preselect ? [preselect] : [],
        delivery: '',
        message: '',
        consent: false,
        website: '',
        language: lang,
        sourceProduct: preselect,
    });

    function errorMessage(message: string | undefined) {
        return message
            ? f.errors[
                  Object.hasOwn(f.errors, message)
                      ? (message as ErrorKey)
                      : 'generic'
              ]
            : undefined;
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (preview) return;
        setServerError(null);

        try {
            await form.submit(store(), {
                onHttpException: (response) => {
                    setServerError(
                        response.status === 429 ? 'rate' : 'generic',
                    );
                    return false;
                },
                onNetworkError: () => {
                    setServerError('generic');
                    return false;
                },
            });
        } catch {
            // The request callbacks populate the validation and submission feedback.
        }
    }

    if (form.wasSuccessful) {
        return (
            <article
                className="quote-letter"
                role="status"
                tabIndex={-1}
                ref={(node) => {
                    node?.focus();
                }}
            >
                <p className="site-kicker">
                    <CheckCircle2 className="size-5" aria-hidden="true" />
                    {f.received}
                </p>
                <p className="mt-10 text-3xl tracking-tight">
                    {f.greeting} {form.data.contact.trim()},
                </p>
                <p className="mt-5 max-w-lg text-lg leading-relaxed">
                    {f.success}
                </p>
                <p className="mt-8">
                    {f.signoff}
                    <br />
                    <strong>{f.team}</strong>
                </p>
                <dl className="mt-10 grid gap-3 border-t pt-5 text-sm">
                    <div>
                        <dt className="font-bold">{f.email}</dt>
                        <dd>{form.data.email}</dd>
                    </div>
                    <div>
                        <dt className="font-bold">{f.products}</dt>
                        <dd>
                            {[
                                ...catalog
                                    .filter((item) =>
                                        form.data.products.includes(item.id),
                                    )
                                    .map((item) => item.name[lang]),
                                ...(form.data.products.includes('other')
                                    ? [f.other]
                                    : []),
                            ].join(', ')}
                        </dd>
                    </div>
                </dl>
            </article>
        );
    }

    const products = [
        ...catalog.map((product) => ({
            id: product.id,
            label: product.name[lang],
        })),
        { id: 'other' as const, label: f.other },
    ];
    const productError =
        form.errors.products ??
        Object.entries(form.errors).find(([key]) =>
            key.startsWith('products.'),
        )?.[1];

    return (
        <form
            onSubmit={submit}
            noValidate
            className="quote-sheet grid gap-5 sm:grid-cols-2"
            lang={lang}
        >
            <FormHeading number="01" title={f.detailsTitle} />
            {fields.map(({ name, autoComplete, ...attributes }) => (
                <Field
                    key={name}
                    id={name}
                    label={f[name]}
                    required={'required' in attributes}
                    error={errorMessage(form.errors[name])}
                >
                    <Input
                        className="min-h-11 bg-background"
                        id={name}
                        name={name}
                        autoComplete={autoComplete}
                        aria-invalid={Boolean(form.errors[name])}
                        aria-describedby={
                            form.errors[name] ? `${name}-error` : undefined
                        }
                        value={form.data[name]}
                        onChange={(event) =>
                            form.setData(name, event.target.value)
                        }
                        {...attributes}
                    />
                </Field>
            ))}
            <FormHeading number="02" title={f.materialsTitle} />
            <fieldset
                className="sm:col-span-2"
                aria-describedby={productError ? 'products-error' : undefined}
            >
                <legend className="mb-3 text-sm font-medium text-ink">
                    {f.products}{' '}
                    <span className="text-primary" aria-hidden="true">
                        *
                    </span>
                </legend>
                <div className="grid gap-2.5 sm:grid-cols-2">
                    {products.map(({ id, label }) => {
                        const checked = form.data.products.includes(id);

                        return (
                            <label
                                key={id}
                                className={cn(
                                    'flex min-h-11 cursor-pointer items-center gap-3 rounded-md border bg-background px-3 py-2.5 text-sm transition-colors',
                                    checked && 'border-primary bg-accent',
                                )}
                            >
                                <Checkbox
                                    checked={checked}
                                    onCheckedChange={(selected) =>
                                        form.setData(
                                            'products',
                                            selected === true
                                                ? [...form.data.products, id]
                                                : form.data.products.filter(
                                                      (value) => value !== id,
                                                  ),
                                        )
                                    }
                                />
                                <span>{label}</span>
                            </label>
                        );
                    })}
                </div>
                {productError && (
                    <p
                        id="products-error"
                        className="mt-2 text-sm text-destructive"
                    >
                        {errorMessage(productError)}
                    </p>
                )}
            </fieldset>{' '}
            <Field
                id="quantity"
                label={f.quantity}
                error={errorMessage(form.errors.quantity)}
            >
                <div className="flex gap-2">
                    <Input
                        id="quantity"
                        inputMode="decimal"
                        className="min-h-11 min-w-0 flex-1 bg-background"
                        aria-invalid={Boolean(form.errors.quantity)}
                        aria-describedby={
                            form.errors.quantity ? 'quantity-error' : undefined
                        }
                        value={form.data.quantity}
                        onChange={(event) =>
                            form.setData('quantity', event.target.value)
                        }
                    />
                    <select
                        aria-label={f.unit}
                        className="h-11 rounded-md border border-input bg-background px-3 text-sm"
                        value={form.data.unit}
                        onChange={(event) =>
                            form.setData('unit', event.target.value)
                        }
                    >
                        <option value="kg">{f.kg}</option>
                        <option value="tonne">{f.tonne}</option>
                    </select>
                </div>
            </Field>
            <Field
                id="delivery"
                label={f.delivery}
                error={errorMessage(form.errors.delivery)}
            >
                <Input
                    className="min-h-11 bg-background"
                    id="delivery"
                    aria-invalid={Boolean(form.errors.delivery)}
                    aria-describedby={
                        form.errors.delivery ? 'delivery-error' : undefined
                    }
                    value={form.data.delivery}
                    onChange={(event) =>
                        form.setData('delivery', event.target.value)
                    }
                />
            </Field>
            <FormHeading number="03" title={f.notesTitle} />
            <Field
                id="message"
                label={f.message}
                className="sm:col-span-2"
                error={errorMessage(form.errors.message)}
            >
                <Textarea
                    className="bg-background"
                    id="message"
                    rows={4}
                    aria-invalid={Boolean(form.errors.message)}
                    aria-describedby={
                        form.errors.message ? 'message-error' : undefined
                    }
                    value={form.data.message}
                    onChange={(event) =>
                        form.setData('message', event.target.value)
                    }
                />
            </Field>
            <div
                aria-hidden="true"
                className="absolute -left-[9999px] h-px w-px overflow-hidden"
            >
                <label htmlFor="website">Website</label>
                <input
                    id="website"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.data.website}
                    onChange={(event) =>
                        form.setData('website', event.target.value)
                    }
                />
            </div>
            <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <Checkbox
                        className="mt-0.5"
                        checked={form.data.consent}
                        onCheckedChange={(checked) =>
                            form.setData('consent', checked === true)
                        }
                        aria-invalid={Boolean(form.errors.consent)}
                        aria-describedby={
                            form.errors.consent ? 'consent-error' : undefined
                        }
                    />
                    <span>{f.consent}</span>
                </label>
                {form.errors.consent && (
                    <p
                        id="consent-error"
                        className="mt-2 text-sm text-destructive"
                    >
                        {errorMessage(form.errors.consent)}
                    </p>
                )}
            </div>
            {serverError && (
                <p
                    role="alert"
                    className="text-sm text-destructive sm:col-span-2"
                >
                    {f.errors[serverError]}
                </p>
            )}
            <div className="sm:col-span-2">
                <Button
                    type="submit"
                    size="lg"
                    disabled={form.processing || Boolean(preview)}
                    className="w-full sm:w-auto"
                >
                    {form.processing ? f.sending : f.submit}
                </Button>
            </div>
        </form>
    );
}

function FormHeading({ number, title }: { number: string; title: string }) {
    return (
        <h3 className="flex items-baseline gap-4 text-xl tracking-tight sm:col-span-2">
            <span className="text-sm font-bold text-brand-rust">{number}</span>
            {title}
        </h3>
    );
}

function Field({
    id,
    label,
    required,
    error,
    className,
    children,
}: {
    id: string;
    label: string;
    required?: boolean;
    error?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={cn('space-y-2', className)}>
            <Label htmlFor={id}>
                {label}
                {required && (
                    <span className="text-primary" aria-hidden="true">
                        {' '}
                        *
                    </span>
                )}
            </Label>
            {children}
            {error && (
                <p id={`${id}-error`} className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}
