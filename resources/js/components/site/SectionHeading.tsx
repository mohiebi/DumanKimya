import { cn } from '@/lib/utils';
export function SectionHeading({
    title,
    label,
    sub,
}: {
    title: string;
    label?: string;
    sub?: string;
}) {
    return (
        <div
            className={cn(
                'mb-8 grid gap-4 md:mb-10',
                sub && 'lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-12',
            )}
        >
            <div>
                {label && <p className="mb-4 site-kicker">{label}</p>}
                <h2 className="site-heading">{title}</h2>
            </div>
            {sub && (
                <p className="max-w-sm leading-relaxed text-muted-foreground">
                    {sub}
                </p>
            )}
        </div>
    );
}
