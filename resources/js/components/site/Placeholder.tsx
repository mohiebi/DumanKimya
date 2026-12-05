import { cn } from '@/lib/utils';

/** Clearly labelled image placeholder until real photography is supplied. */
export function Placeholder({
    label,
    className,
}: {
    label: string;
    className?: string;
}) {
    return (
        <div
            role="img"
            aria-label={label}
            className={cn(
                'flex items-center justify-center rounded-lg border border-dashed bg-surface-alt text-sm font-medium text-muted-foreground',
                className,
            )}
        >
            {label}
        </div>
    );
}
