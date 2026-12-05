import { useHttp } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { preview, upload } from '@/routes/cms/pages/media';

export function AssetField({
    label,
    kind,
    page,
    value,
    onChange,
    onBusyChange,
}: {
    label: string;
    kind: 'image' | 'pdf';
    page: string;
    value: string;
    onChange: (value: string) => void;
    onBusyChange: (busy: boolean) => void;
}) {
    const form = useHttp<{ file: File | null }, { asset: string }>({
        file: null,
    });
    const [failed, setFailed] = useState(false);

    async function uploadFile(file: File) {
        setFailed(false);
        onBusyChange(true);
        form.transform(() => ({ file }));
        try {
            const result = await form.submit(upload([page, kind]));
            onChange(result.asset);
        } catch {
            setFailed(true);
        } finally {
            onBusyChange(false);
        }
    }

    return (
        <div className="space-y-2">
            <label className="block space-y-1">
                <span className="font-bold">{label}</span>
                <Input
                    type="file"
                    accept={
                        kind === 'image'
                            ? 'image/jpeg,image/png,image/webp'
                            : 'application/pdf'
                    }
                    disabled={form.processing}
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = '';
                        if (file) void uploadFile(file);
                    }}
                />
            </label>
            {form.processing && (
                <p role="status" className="text-sm text-muted-foreground">
                    Uploading…
                </p>
            )}
            {failed && (
                <p role="alert" className="text-sm text-destructive">
                    {form.errors.file ??
                        'Upload failed. Try a supported file under 10 MB.'}
                </p>
            )}
            {value && (
                <div className="flex items-center gap-2">
                    <Button variant="link" size="sm" asChild>
                        <a
                            href={preview.url([page, value])}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Open file
                        </a>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={form.processing}
                        onClick={() => onChange('')}
                    >
                        Remove file
                    </Button>
                </div>
            )}
        </div>
    );
}
