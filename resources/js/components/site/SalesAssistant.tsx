import { usePage } from '@inertiajs/react';
import { MessagesSquare, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { chat } from '@/routes/sales-assistant';
import { ProductLinks } from './ProductTools';
import { QuoteForm, type QuoteDraft } from './QuoteForm';

type Turn = {
    customer: boolean;
    text: string;
    sources?: string[];
    recommendations?: string[];
};

export function SalesAssistant() {
    const { lang, d, catalog } = useLang();
    const enabled = usePage<{ salesAssistant: boolean }>().props.salesAssistant;
    const tr = lang === 'tr';
    const title = tr ? 'Yapay zekâ satış asistanı' : 'AI sales assistant';
    const panel = useRef<HTMLDialogElement>(null);
    const review = useRef<HTMLDialogElement>(null);
    const log = useRef<HTMLDivElement>(null);
    const conversation = useRef('');
    const [turns, setTurns] = useState<Turn[]>([]);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);
    const [draft, setDraft] = useState<QuoteDraft | null>(null);
    const sent = useRef(false);

    useEffect(() => {
        if (log.current) log.current.scrollTop = log.current.scrollHeight;
    }, [turns, busy]);

    useEffect(() => {
        function ask(event: Event) {
            if (
                event instanceof CustomEvent &&
                typeof event.detail === 'string' &&
                !busy
            ) {
                setMessage(event.detail.slice(0, 1200));
                panel.current?.showModal();
            }
        }
        window.addEventListener('duman:ask', ask);
        return () => window.removeEventListener('duman:ask', ask);
    }, [busy]);
    if (!enabled) return null;

    async function send(text: string) {
        if (busy || !text.trim()) return;
        setBusy(true);
        setFailed(false);
        setMessage('');
        setTurns((old) => [...old, { customer: true, text }]);
        try {
            conversation.current ||= crypto.randomUUID();
            const token = document.cookie
                .split('; ')
                .find((part) => part.startsWith('XSRF-TOKEN='))
                ?.slice(11);
            const response = await fetch(chat.url(), {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-XSRF-TOKEN': decodeURIComponent(token ?? ''),
                },
                body: JSON.stringify({
                    language: lang,
                    conversation: conversation.current,
                    message: text,
                }),
            });
            if (!response.ok) throw new Error();
            const data: {
                reply: string;
                draft: QuoteDraft | null;
                sources: string[];
                recommendations: string[];
            } = await response.json();
            setTurns((old) => [
                ...old,
                {
                    customer: false,
                    text: data.reply,
                    sources: data.sources,
                    recommendations: data.recommendations,
                },
            ]);
            setDraft(data.draft);
        } catch {
            setTurns((old) => old.slice(0, -1));
            setFailed(true);
            setMessage(text);
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <button
                type="button"
                aria-label={title}
                onClick={() => panel.current?.showModal()}
                className="fixed right-5 bottom-24 z-40 flex size-14 items-center justify-center rounded-full bg-brand-charcoal text-brand-white shadow-lg"
            >
                <MessagesSquare aria-hidden="true" />
            </button>
            <dialog
                ref={panel}
                aria-label={title}
                className="fixed inset-auto right-4 bottom-4 m-0 w-96 max-w-[calc(100vw-2rem)] rounded-2xl bg-brand-white text-brand-charcoal shadow-xl backdrop:bg-black/20"
            >
                <div className="flex h-[min(36rem,85dvh)] flex-col">
                    <div className="flex items-center justify-between border-b-4 border-brand-orange bg-brand-charcoal p-4 text-brand-white">
                        <strong>{title}</strong>
                        <button
                            type="button"
                            aria-label={tr ? 'Kapat' : 'Close'}
                            onClick={() => panel.current?.close()}
                        >
                            <X />
                        </button>
                    </div>
                    <div
                        ref={log}
                        role="log"
                        className="flex-1 space-y-3 overflow-y-auto p-4 text-sm"
                    >
                        <p>
                            {tr
                                ? 'Merhaba! Hangi ürünle ilgileniyorsunuz?'
                                : 'Hello! Which material are you interested in?'}
                        </p>
                        {turns.length === 0 &&
                            [
                                d.contact.formTitle,
                                tr ? 'Görüşme talep et' : 'Request a meeting',
                            ].map((label) => (
                                <button
                                    key={label}
                                    type="button"
                                    className="mr-2 rounded-full border px-3 py-2 font-bold"
                                    onClick={() => void send(label)}
                                >
                                    {label}
                                </button>
                            ))}
                        {turns.map((turn, i) => (
                            <div
                                key={i}
                                className={
                                    'rounded-xl p-3 [overflow-wrap:anywhere] whitespace-pre-wrap ' +
                                    (turn.customer
                                        ? 'ml-8 bg-brand-charcoal text-brand-white'
                                        : 'mr-6 bg-brand-charcoal/5')
                                }
                            >
                                {turn.text}
                                {turn.sources && turn.sources.length > 0 && (
                                    <span className="mt-2 block border-t border-brand-charcoal/20 pt-2 text-xs">
                                        <strong>
                                            {tr ? 'Kaynaklar' : 'Sources'}
                                        </strong>
                                        {turn.sources.map((source) => (
                                            <span
                                                className="block"
                                                key={source}
                                            >
                                                {source}
                                            </span>
                                        ))}
                                    </span>
                                )}
                                {catalog
                                    .filter((p) =>
                                        turn.recommendations?.includes(p.id),
                                    )
                                    .map((p) => (
                                        <div
                                            key={p.id}
                                            className="mt-3 border-t pt-2"
                                        >
                                            <ProductLinks product={p} />
                                        </div>
                                    ))}
                            </div>
                        ))}
                        {busy && <p>{tr ? 'Yazıyor…' : 'Typing…'}</p>}
                        {failed && (
                            <p role="alert">
                                {tr
                                    ? 'Lütfen tekrar deneyin veya '
                                    : 'Please retry or use the '}
                                <a
                                    className="underline"
                                    href={PATHS.contact[lang]}
                                >
                                    {d.contact.title}
                                </a>
                            </p>
                        )}
                        {draft && !busy && (
                            <button
                                type="button"
                                className="rounded-lg bg-brand-charcoal p-3 font-bold text-brand-white"
                                onClick={() => review.current?.showModal()}
                            >
                                {d.form.reviewTitle}
                            </button>
                        )}
                    </div>
                    <form
                        className="flex gap-2 border-t p-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            void send(message.trim());
                        }}
                    >
                        <input
                            className="min-w-0 flex-1 p-2"
                            maxLength={1200}
                            required
                            disabled={busy}
                            aria-label={tr ? 'Mesaj' : 'Message'}
                            placeholder={
                                tr ? 'Mesaj yazın…' : 'Write a message…'
                            }
                            value={message}
                            onChange={(event) => setMessage(event.target.value)}
                        />
                        <button
                            disabled={busy || !message.trim()}
                            aria-label={tr ? 'Gönder' : 'Send'}
                            className="p-2 disabled:opacity-40"
                        >
                            <Send />
                        </button>
                    </form>
                    <p className="px-4 pb-3 text-xs">
                        {tr
                            ? 'Mesajlar OpenAI tarafından işlenir. Yanıtlanamayan soruların özetleri kaydedilebilir. '
                            : 'Messages are processed by OpenAI. Unanswered questions may be saved as summaries. '}
                        <a className="underline" href={PATHS.privacy[lang]}>
                            {tr ? 'Gizlilik' : 'Privacy'}
                        </a>
                    </p>
                </div>
            </dialog>
            <dialog
                ref={review}
                aria-label={d.form.reviewTitle}
                className="m-auto max-h-[90dvh] w-[min(95vw,52rem)] overflow-y-auto rounded-xl bg-brand-white p-5 text-brand-charcoal backdrop:bg-black/40"
                onClose={() => {
                    if (sent.current) {
                        sent.current = false;
                        setDraft(null);
                        setTurns([]);
                        conversation.current = '';
                        panel.current?.close();
                    }
                }}
            >
                <button
                    type="button"
                    className="ml-auto block p-2"
                    aria-label={tr ? 'Kapat' : 'Close'}
                    onClick={() => review.current?.close()}
                >
                    <X />
                </button>
                {draft && (
                    <QuoteForm
                        draft={draft}
                        onSent={() => {
                            sent.current = true;
                        }}
                    />
                )}
            </dialog>
        </>
    );
}
