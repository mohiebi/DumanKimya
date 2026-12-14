import glassFlow from '@/assets/glass-flow.webp';
export function GlassArt({
    src = glassFlow,
    eager = false,
}: {
    src?: string;
    eager?: boolean;
}) {
    return (
        <img
            className="glass-art"
            src={src}
            alt=""
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
        />
    );
}
