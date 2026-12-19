import { useEffect, useRef } from 'react';
import lockup from '../../../brand/duman-lockup-on-charcoal.svg';
import facility from '@/assets/glass-facility.webp';
import dispatch from '@/assets/glass-dispatch.webp';
import journal from '@/assets/glass-journal.webp';
import sales from '@/assets/glass-sales.webp';
import quality from '@/assets/glass-quality.webp';
import samples from '@/assets/glass-samples.webp';
import { GlassMotion } from './GlassMotion';

const artwork = { facility, dispatch, journal, sales, quality, samples };
export type GlassVariant = keyof typeof artwork;

export function GlassArt({
    art = 'journal',
    eager = false,
}: {
    art?: GlassVariant;
    eager?: boolean;
}) {
    const scene = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const element = scene.current;
        if (!element) return;
        const image = element.querySelector('img');
        if (!image || !('IntersectionObserver' in window)) return;
        let visible = false;
        const sync = () => {
            element.toggleAttribute(
                'data-playing',
                visible && image.complete && image.naturalWidth > 0,
            );
        };
        const observer = new IntersectionObserver(
            ([entry]) => {
                // Use vertical coverage because the panorama extends beyond narrow screens.
                const coverage =
                    entry.intersectionRect.height /
                    Math.max(
                        1,
                        Math.min(
                            entry.boundingClientRect.height,
                            window.innerHeight,
                        ),
                    );
                if (coverage >= 0.65) visible = true;
                if (coverage < 0.12) visible = false;
                sync();
            },
            { threshold: Array.from({ length: 51 }, (_, i) => i / 50) },
        );
        observer.observe(element);
        image.addEventListener('load', sync);
        return () => {
            observer.disconnect();
            image.removeEventListener('load', sync);
        };
    }, [art]);
    const symbol = art === 'samples';
    return (
        <div className="glass-art" data-art={art} aria-hidden="true">
            <div ref={scene} className="glass-scene">
                <img
                    src={artwork[art]}
                    alt=""
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                />
                <GlassMotion art={art} />
                {art === 'sales' && (
                    <>
                        <img
                            className="envelope-flap"
                            src={sales}
                            alt=""
                            decoding="async"
                            loading={eager ? 'eager' : 'lazy'}
                        />
                        <div className="envelope-letter">
                            <img src="/favicon.svg" alt="" />
                        </div>
                        <img
                            className="envelope-pocket"
                            src={sales}
                            alt=""
                            decoding="async"
                            loading={eager ? 'eager' : 'lazy'}
                        />
                    </>
                )}
                {art === 'quality' && (
                    <img
                        className="glass-seal"
                        src={quality}
                        alt=""
                        decoding="async"
                        loading={eager ? 'eager' : 'lazy'}
                    />
                )}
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
