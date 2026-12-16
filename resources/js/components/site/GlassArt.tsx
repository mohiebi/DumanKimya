import lockup from '../../../brand/duman-lockup-on-charcoal.svg';
import facility from '@/assets/glass-facility.webp';
import dispatch from '@/assets/glass-dispatch.webp';
import journal from '@/assets/glass-journal.webp';
import sales from '@/assets/glass-sales.webp';
import quality from '@/assets/glass-quality.webp';
import samples from '@/assets/glass-samples.webp';

const artwork = { facility, dispatch, journal, sales, quality, samples };
export type GlassVariant = keyof typeof artwork;

export function GlassArt({
    art = 'journal',
    eager = false,
}: {
    art?: GlassVariant;
    eager?: boolean;
}) {
    const symbol = art === 'sales' || art === 'samples';
    return (
        <div className="glass-art" data-art={art} aria-hidden="true">
            <div className="glass-scene">
                <img
                    src={artwork[art]}
                    alt=""
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                />
                {(symbol || art === 'facility' || art === 'dispatch') && (
                    <img
                        className="glass-sign"
                        src={symbol ? '/favicon.svg' : lockup}
                        alt=""
                    />
                )}
            </div>
        </div>
    );
}
