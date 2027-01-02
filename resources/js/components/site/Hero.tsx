import {
    ArrowDown,
    ArrowUpRight,
    ChevronLeft,
    ChevronRight,
    Pause,
    Play,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import factoryExterior from '@/assets/facility/factory-exterior.webp';
import warehousePortrait from '@/assets/facility/warehouse-portrait.webp';
import hall from '@/assets/facility/hall-sunlight.webp';
import dispatch from '@/assets/facility/dispatch-bay.webp';
import office from '@/assets/facility/office-wide.webp';
import liquid from '@/assets/home-liquid.webp';
import { heroPhoto } from '@/data/facility';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';
import { CoverFlow } from './CoverFlow';
import { LocalLink } from './LocalLink';

export function Hero() {
    const { lang, d, pages, preview } = useLang();
    const h = d.home;
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(Boolean(preview));
    const hero = useRef<HTMLElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const element = hero.current;
        if (!element) return;
        let inView = false;
        const sync = () => setVisible(inView && !document.hidden);
        const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            sync();
        });
        observer.observe(element);
        document.addEventListener('visibilitychange', sync);
        return () => {
            observer.disconnect();
            document.removeEventListener('visibilitychange', sync);
        };
    }, []);

    const tr = lang === 'tr';
    const slides = [
        {
            image: heroPhoto(pages.home, preview === 'home', factoryExterior),
            label: d.nav.about,
            title: h.heroTitle,
            accent: h.heroAccent,
            text: h.heroSub,
            target: 'company',
            action: d.corporate.explore,
        },
        {
            image: hall,
            label: d.nav.facility,
            title: d.facility.tourTitle,
            text: d.facility.tourSub,
            target: 'tour',
            action: d.corporate.seeFacility,
        },
        {
            image: liquid,
            label: d.nav.products,
            title: h.productsTitle,
            text: d.products.sub,
            target: 'products',
            action: d.cta.browse,
        },
        {
            image: dispatch,
            label: d.nav.industries,
            title: d.corporate.operationsTitle,
            text: d.facility.sub,
            target: 'operations',
            action: d.nav.industries,
        },
        {
            image: office,
            label: d.nav.contact,
            title: h.bandTitle,
            text: h.bandSub,
            target: 'contact',
            action: d.corporate.contactSales,
        },
    ];
    const current = slides[active];
    const count = slides.length;
    function select(index: number) {
        setPaused(true);
        setActive((index + count) % count);
    }

    return (
        <section
            ref={hero}
            className="home-hero site-dark"
            data-playing={visible && !paused}
            aria-label={h.sections}
            onKeyDown={(event) => {
                if (event.key === 'ArrowRight') select(active + 1);
                if (event.key === 'ArrowLeft') select(active - 1);
            }}
        >
            {slides.map(({ image, label }, index) => (
                <picture
                    key={label + index}
                    className="hero-scene"
                    data-current={index === active}
                    aria-hidden={index !== active}
                >
                    {index === 0 && !pages.home?.shared?.heroImage && (
                        <source
                            media="(max-width: 47.999rem)"
                            srcSet={warehousePortrait}
                        />
                    )}
                    <img
                        src={image}
                        alt={
                            index === 0 && pages.home?.shared?.heroImage
                                ? h.heroImage
                                : ''
                        }
                        fetchPriority={index === 0 ? 'high' : 'low'}
                    />
                </picture>
            ))}
            <div className="hero-stage container-page">
                <div>
                    <div aria-live={paused ? 'polite' : 'off'}>
                        <div key={active} className="hero-copy">
                            {h.heroEyebrow && (
                                <p className="mb-5 site-kicker">
                                    {h.heroEyebrow}
                                </p>
                            )}
                            <h1 className="home-display">
                                <span className="block">{current.title}</span>
                                {current.accent && (
                                    <span className="block font-light">
                                        {current.accent}
                                    </span>
                                )}
                            </h1>
                            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/90 md:text-lg">
                                {current.text}
                            </p>
                        </div>
                    </div>
                    <div
                        className="mt-7 flex flex-wrap gap-3"
                        onFocus={() => setPaused(true)}
                    >
                        <a className="hero-action" href={'#' + current.target}>
                            {current.action}
                            <ArrowDown aria-hidden="true" />
                        </a>
                        <LocalLink
                            className="hero-action hero-glass"
                            to={
                                active === 1
                                    ? PATHS.products[lang]
                                    : PATHS.facility[lang]
                            }
                        >
                            {active === 1 ? d.nav.products : d.nav.facility}
                            <ArrowUpRight aria-hidden="true" />
                        </LocalLink>
                    </div>
                </div>
                <div className="hero-picker">
                    <CoverFlow
                        items={slides}
                        active={active}
                        onSelect={select}
                        onKeyboardFocus={() => setPaused(true)}
                        progress={
                            <i
                                aria-hidden="true"
                                onAnimationEnd={() =>
                                    setActive((active + 1) % count)
                                }
                            />
                        }
                    />
                    <div className="hero-controls hero-glass">
                        <button
                            type="button"
                            aria-label={tr ? 'Önceki' : 'Previous'}
                            onClick={() => select(active - 1)}
                        >
                            <ChevronLeft />
                        </button>
                        <span>{current.label}</span>
                        <button
                            type="button"
                            className="motion-reduce:hidden"
                            aria-label={
                                paused
                                    ? tr
                                        ? 'Oynat'
                                        : 'Play'
                                    : tr
                                      ? 'Duraklat'
                                      : 'Pause'
                            }
                            onClick={() => setPaused(!paused)}
                        >
                            {paused ? <Play /> : <Pause />}
                        </button>
                        <button
                            type="button"
                            aria-label={tr ? 'Sonraki' : 'Next'}
                            onClick={() => select(active + 1)}
                        >
                            <ChevronRight />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
