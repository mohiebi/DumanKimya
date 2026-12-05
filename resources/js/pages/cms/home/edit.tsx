import { Head, useForm } from '@inertiajs/react';
import { DICT } from '@/i18n/dict';
import { store } from '@/routes/cms/home';

type Language = 'en' | 'tr';
type HomeText = { heroTitle: string; heroAccent: string; heroSub: string };
type Revision = { id: number; content: string; published: boolean; created_at: string };

export default function HomeEditor({ revision }: { revision: Revision | null }) {
    return <HomeEditorForm key={revision?.id ?? 'new'} revision={revision} />;
}

function HomeEditorForm({ revision }: { revision: Revision | null }) {
    const defaults = (language: Language): HomeText => {
        const { heroTitle, heroAccent, heroSub } = DICT[language].home;
        return { heroTitle, heroAccent, heroSub };
    };
    const content = revision ? JSON.parse(revision.content) as Record<Language, HomeText> : { en: defaults('en'), tr: defaults('tr') };
    const form = useForm({ base_revision: revision?.id ?? null, content, publish: false });

    function save(publish: boolean) {
        form.transform((data) => ({ ...data, publish }));
        form.post(store.url());
    }

    return (
        <div className="max-w-4xl space-y-6 p-6">
            <Head title="Home page" />
            <h1 className="text-2xl font-bold">Home page</h1>
            <p className="text-muted-foreground">Edit the main headline and introduction in both languages.</p>
            {form.errors.base_revision && <p role="alert" className="text-destructive">{form.errors.base_revision}</p>}
            <div className="grid gap-4 lg:grid-cols-2">{(['en', 'tr'] as const).map((language) => (
                <fieldset key={language} className="space-y-4 rounded-lg border p-5">
                    <legend className="px-2 font-bold">{language === 'en' ? 'English' : 'Türkçe'}</legend>
                    {([['heroTitle', 'Headline'], ['heroAccent', 'Headline accent'], ['heroSub', 'Introduction']] as const).map(([field, label]) => (
                        <label key={field} className="block space-y-1">
                            <span className="font-medium">{label}</span>
                            <textarea rows={field === 'heroSub' ? 3 : 1} className="block w-full rounded-md border bg-background p-2" value={form.data.content[language][field]} onChange={(event) => form.setData('content', { ...form.data.content, [language]: { ...form.data.content[language], [field]: event.target.value } })} />
                            {form.errors[`content.${language}.${field}`] && <span className="text-sm text-destructive">{form.errors[`content.${language}.${field}`]}</span>}
                        </label>
                    ))}
                </fieldset>
            ))}</div>
            <div className="flex gap-3">
                <button type="button" disabled={form.processing} onClick={() => save(false)} className="rounded-md border px-4 py-2">Save draft</button>
                <button type="button" disabled={form.processing} onClick={() => save(true)} className="rounded-md bg-primary px-4 py-2 text-primary-foreground">Publish both languages</button>
            </div>
        </div>
    );
}
