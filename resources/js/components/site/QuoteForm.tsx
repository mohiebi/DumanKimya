import { MaterialThumbnail } from './MaterialThumbnail';
import type { InquiryItem } from './ProductTools';
import { useHttp } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
} from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { useRef, useState } from 'react';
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

export type QuoteDraft = {
    items?: InquiryItem[];
    company: string;
    contact: string;
    email: string;
    phone: string;
    country: string;
    quantity: string;
    unit: 'kg' | 'tonne';
    products: string[];
    delivery: string;
    message: string;
};

export function QuoteForm({
    preselect,
    inquiry,
    draft,
    onSent,
}: {
    preselect?: ProductId;
    inquiry?: InquiryItem[];
    draft?: QuoteDraft;
    onSent?: () => void;
}) {
    const prefix = inquiry ? 'inquiry-' : draft ? 'assistant-' : '';
    const { lang, d, preview, catalog } = useLang();
    const f = d.form;
    const steps = [f.detailsTitle, f.materialsTitle, f.reviewTitle];
    const [stage, setStage] = useState(draft ? 2 : 0);
    const [missingProduct, setMissingProduct] = useState(false);
    const heading = useRef<HTMLHeadingElement>(null);
    function goTo(index: number) {
        setStage(index);
        requestAnimationFrame(() => heading.current?.focus());
    }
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
        ...draft,
        ...(inquiry
            ? {
                  products: inquiry.map((row) => row.id),
                  items: inquiry,
                  quantity: '',
              }
            : {}),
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
        if (form.processing) return;
        if (stage === 0) {
            if (event.currentTarget.reportValidity()) goTo(1);
            return;
        }
        if (stage === 1) {
            if (!form.data.products.length) {
                setMissingProduct(true);
                event.currentTarget
                    .querySelector<HTMLElement>('fieldset button')
                    ?.focus();
                return;
            }
            goTo(2);
            return;
        }
        if (preview) return;
        setServerError(null);

        try {
            await form.submit(store(), {
                onSuccess: () => {
                    onSent?.();
                },
                onError: (errors) => {
                    const keys = Object.keys(errors);
                    if (fields.some((field) => keys.includes(field.name)))
                        goTo(0);
                    else if (
                        keys.some((key) =>
                            /^(items|products|delivery|quantity|unit)/.test(
                                key,
                            ),
                        )
                    )
                        goTo(1);
                },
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

    const lines = form.data.items;
    function editItem(id: string, patch: Partial<InquiryItem>) {
        if (lines)
            form.setData(
                'items',
                lines.map((row) =>
                    row.id === id ? { ...row, ...patch } : row,
                ),
            );
    }
    const selectedNames = lines
        ? lines
              .map((row) =>
                  [
                      catalog.find((p) => p.id === row.id)?.name[lang],
                      row.quantity && row.quantity + ' ' + row.unit,
                      row.packaging,
                  ]
                      .filter(Boolean)
                      .join(' · '),
              )
              .join('; ')
        : [
              ...catalog
                  .filter((item) => form.data.products.includes(item.id))
                  .map((item) => item.name[lang]),
              ...(form.data.products.includes('other') ? [f.other] : []),
          ].join(', ');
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
                        <dd>{selectedNames}</dd>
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
        (missingProduct && !form.data.products.length
            ? 'products'
            : undefined) ??
        form.errors.products ??
        Object.entries(form.errors).find(([key]) =>
            key.startsWith('products.'),
        )?.[1];

    return (
        <form onSubmit={submit} noValidate className="quote-sheet" lang={lang}>
            <ol className="quote-progress">
                {steps.map((label, index) => (
                    <li
                        key={label}
                        aria-current={index === stage ? 'step' : undefined}
                        data-complete={index < stage}
                    >
                        <span>0{index + 1}</span> {label}
                    </li>
                ))}
            </ol>
            <h3 ref={heading} tabIndex={-1} aria-live="polite">
                {steps[stage]}
            </h3>
            <div hidden={stage !== 0} className="quote-panel">
                {fields.map(({ name, autoComplete, ...attributes }) => (
                    <Field
                        key={name}
                        id={prefix + name}
                        label={f[name]}
                        required={'required' in attributes}
                        error={errorMessage(form.errors[name])}
                    >
                        <Input
                            className="min-h-11 bg-background"
                            id={prefix + name}
                            name={name}
                            autoComplete={autoComplete}
                            aria-invalid={Boolean(form.errors[name])}
                            aria-describedby={
                                form.errors[name]
                                    ? `${prefix}${name}-error`
                                    : undefined
                            }
                            value={form.data[name]}
                            onChange={(event) =>
                                form.setData(name, event.target.value)
                            }
                            {...attributes}
                        />
                    </Field>
                ))}
            </div>
            <div hidden={stage !== 1} className="quote-panel">
                {lines ? (
                    lines.map((row) => (
                        <fieldset
                            key={row.id}
                            className="grid gap-3 sm:col-span-2 sm:grid-cols-3"
                        >
                            <legend className="mb-2 font-bold">
                                {
                                    catalog.find((p) => p.id === row.id)?.name[
                                        lang
                                    ]
                                }
                            </legend>
                            <label>
                                {f.quantity}
                                <Input
                                    inputMode="decimal"
                                    maxLength={20}
                                    value={row.quantity}
                                    onChange={(event) =>
                                        editItem(row.id, {
                                            quantity: event.target.value,
                                        })
                                    }
                                />
                            </label>
                            <label>
                                {f.unit}
                                <select
                                    className="block h-10 w-full rounded-md border bg-background"
                                    value={row.unit}
                                    onChange={(event) =>
                                        editItem(row.id, {
                                            unit: event.target.value,
                                        })
                                    }
                                >
                                    <option value="kg">{f.kg}</option>
                                    <option value="tonne">{f.tonne}</option>
                                </select>
                            </label>
                            <label>
                                {d.products.packaging}
                                <Input
                                    maxLength={150}
                                    value={row.packaging}
                                    onChange={(event) =>
                                        editItem(row.id, {
                                            packaging: event.target.value,
                                        })
                                    }
                                />
                            </label>
                        </fieldset>
                    ))
                ) : (
                    <>
                        <fieldset
                            className="sm:col-span-2"
                            aria-describedby={
                                productError
                                    ? prefix + 'products-error'
                                    : undefined
                            }
                        >
                            <legend className="mb-3 text-sm font-medium text-ink">
                                {f.products}{' '}
                                <span
                                    className="text-primary"
                                    aria-hidden="true"
                                >
                                    *
                                </span>
                            </legend>
                            <div className="grid gap-2.5 sm:grid-cols-2">
                                {products.map(({ id, label }) => {
                                    const checked =
                                        form.data.products.includes(id);

                                    return (
                                        <label
                                            key={id}
                                            className={cn(
                                                'flex min-h-11 cursor-pointer items-center gap-3 rounded-md border bg-background px-3 py-2.5 text-sm transition-colors',
                                                checked &&
                                                    'border-primary bg-accent',
                                            )}
                                        >
                                            <Checkbox
                                                checked={checked}
                                                onCheckedChange={(selected) =>
                                                    form.setData(
                                                        'products',
                                                        selected === true
                                                            ? [
                                                                  ...form.data
                                                                      .products,
                                                                  id,
                                                              ]
                                                            : form.data.products.filter(
                                                                  (value) =>
                                                                      value !==
                                                                      id,
                                                              ),
                                                    )
                                                }
                                            />
                                            <MaterialThumbnail
                                                id={id}
                                                className="quote-sample"
                                            />
                                            <span>{label}</span>
                                        </label>
                                    );
                                })}
                            </div>
                            {productError && (
                                <p
                                    id={prefix + 'products-error'}
                                    className="mt-2 text-sm text-destructive"
                                >
                                    {errorMessage(productError)}
                                </p>
                            )}
                        </fieldset>{' '}
                        <Field
                            id={prefix + 'quantity'}
                            label={f.quantity}
                            error={errorMessage(form.errors.quantity)}
                        >
                            <div className="flex gap-2">
                                <Input
                                    id={prefix + 'quantity'}
                                    inputMode="decimal"
                                    className="min-h-11 min-w-0 flex-1 bg-background"
                                    aria-invalid={Boolean(form.errors.quantity)}
                                    aria-describedby={
                                        form.errors.quantity
                                            ? prefix + 'quantity-error'
                                            : undefined
                                    }
                                    value={form.data.quantity}
                                    onChange={(event) =>
                                        form.setData(
                                            'quantity',
                                            event.target.value,
                                        )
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
                    </>
                )}
                <Field
                    id={prefix + 'delivery'}
                    label={f.delivery}
                    error={errorMessage(form.errors.delivery)}
                >
                    <Input
                        className="min-h-11 bg-background"
                        id={prefix + 'delivery'}
                        aria-invalid={Boolean(form.errors.delivery)}
                        aria-describedby={
                            form.errors.delivery
                                ? prefix + 'delivery-error'
                                : undefined
                        }
                        value={form.data.delivery}
                        onChange={(event) =>
                            form.setData('delivery', event.target.value)
                        }
                    />
                </Field>
            </div>
            {lines &&
                Object.keys(form.errors).some(
                    (k) => k.startsWith('items') || k.startsWith('products'),
                ) && (
                    <p role="alert">
                        {lang === 'tr'
                            ? 'Listeyi ve miktarları kontrol edin.'
                            : 'Check your list and quantities.'}
                    </p>
                )}
            <div hidden={stage !== 2} className="quote-panel">
                <dl className="quote-summary sm:col-span-2">
                    {[
                        [f.company, form.data.company],
                        [
                            f.contact,
                            [
                                form.data.contact,
                                form.data.email,
                                form.data.phone,
                                form.data.country,
                            ]
                                .filter(Boolean)
                                .join(' · '),
                        ],
                        [f.products, selectedNames],
                        [
                            f.quantity,
                            form.data.quantity &&
                                form.data.quantity + ' ' + form.data.unit,
                        ],
                        [f.delivery, form.data.delivery],
                    ].map(
                        ([label, value]) =>
                            value && (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd>{value}</dd>
                                </div>
                            ),
                    )}
                </dl>
                <Field
                    id={prefix + 'message'}
                    label={f.message}
                    className="sm:col-span-2"
                    error={errorMessage(form.errors.message)}
                >
                    <Textarea
                        className="bg-background"
                        id={prefix + 'message'}
                        rows={4}
                        aria-invalid={Boolean(form.errors.message)}
                        aria-describedby={
                            form.errors.message
                                ? prefix + 'message-error'
                                : undefined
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
                    <label htmlFor={prefix + 'website'}>Website</label>
                    <input
                        id={prefix + 'website'}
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
                                form.errors.consent
                                    ? prefix + 'consent-error'
                                    : undefined
                            }
                        />
                        <span>{f.consent}</span>
                    </label>
                    {form.errors.consent && (
                        <p
                            id={prefix + 'consent-error'}
                            className="mt-2 text-sm text-destructive"
                        >
                            {errorMessage(form.errors.consent)}
                        </p>
                    )}
                </div>
            </div>{' '}
            {serverError && (
                <p
                    role="alert"
                    className="text-sm text-destructive sm:col-span-2"
                >
                    {f.errors[serverError]}
                </p>
            )}
            <div className="quote-actions">
                {stage > 0 && (
                    <button
                        type="button"
                        disabled={form.processing}
                        onClick={() => goTo(stage - 1)}
                    >
                        <ArrowLeft className="size-4" />
                        {f.backLabel}
                    </button>
                )}
                <Button
                    type="submit"
                    size="lg"
                    disabled={
                        form.processing || (stage === 2 && Boolean(preview))
                    }
                    className="w-full sm:w-auto"
                >
                    {stage < 2 ? (
                        <>
                            {f.continueLabel}
                            <ArrowRight />
                        </>
                    ) : (
                        <>
                            {form.processing ? f.sending : f.submit}
                            <ArrowUpRight />
                        </>
                    )}
                </Button>
            </div>
        </form>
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
