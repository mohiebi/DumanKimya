import { ArrowUpRight } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { aboutPhotos } from '@/data/facility';
import { useLang } from '@/i18n/use-lang';
import { cn } from '@/lib/utils';

const photoIndices = [0, 5, 2];

export function FacilityTour() {
    const { d, pages, preview } = useLang();
    const [active, setActive] = useState(0);
    const id = useId();
    const tabs = useRef<(HTMLButtonElement | null)[]>([]);
    const photoIndex = photoIndices[active];
    const photos = aboutPhotos(pages.about, preview === 'about');

    function handleTabKey(
        event: KeyboardEvent<HTMLButtonElement>,
        index: number,
    ) {
        const last = photoIndices.length - 1;
        const nextByKey: Record<string, number> = {
            ArrowLeft: index === 0 ? last : index - 1,
            ArrowRight: index === last ? 0 : index + 1,
            Home: 0,
            End: last,
        };
        const next = nextByKey[event.key];

        if (next === undefined) return;

        event.preventDefault();
        setActive(next);
        tabs.current[next]?.focus();
    }

    return (
        <section
            className="bg-hero-bg site-section site-dark"
            aria-labelledby={id + '-title'}
        >
            <div className="container-page">
                <div className="mb-7 grid gap-5 lg:grid-cols-[1fr_21rem] lg:items-end lg:gap-9">
                    <div>
                        <p className="mb-4 site-kicker">{d.nav.facility}</p>
                        <h2 id={id + '-title'} className="site-heading">
                            {d.facility.tourTitle}
                        </h2>
                    </div>
                    <p className="max-w-sm text-base leading-relaxed text-hero-muted">
                        {d.facility.tourSub}
                    </p>
                </div>
                <div className="grid gap-2.5 lg:grid-cols-[minmax(0,2.65fr)_minmax(15rem,1fr)]">
                    <div
                        role="tablist"
                        aria-label={d.facility.viewsLabel}
                        className="grid grid-cols-3 divide-x border lg:col-start-2 lg:row-start-1 lg:grid-cols-1 lg:divide-x-0 lg:divide-y"
                    >
                        {d.facility.views.map((label, index) => (
                            <button
                                key={index}
                                ref={(element) => {
                                    tabs.current[index] = element;
                                }}
                                id={id + '-tab-' + index}
                                type="button"
                                role="tab"
                                aria-selected={active === index}
                                aria-controls={id + '-panel'}
                                tabIndex={active === index ? 0 : -1}
                                onClick={() => setActive(index)}
                                onKeyDown={(event) =>
                                    handleTabKey(event, index)
                                }
                                className={cn(
                                    'relative flex min-h-12 cursor-pointer items-center justify-center gap-2 px-2 py-3 text-center text-xs font-bold hover:bg-brand-charcoal sm:text-sm lg:justify-between lg:px-5 lg:text-left lg:text-base',
                                    active === index &&
                                        'bg-brand-charcoal after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-brand-orange lg:after:inset-y-0 lg:after:right-auto lg:after:h-auto lg:after:w-[3px]',
                                )}
                            >
                                {label}
                                <ArrowUpRight
                                    className="hidden size-4 text-brand-amber lg:block"
                                    aria-hidden="true"
                                />
                            </button>
                        ))}
                    </div>
                    <div
                        id={id + '-panel'}
                        role="tabpanel"
                        aria-labelledby={id + '-tab-' + active}
                        tabIndex={0}
                        className="relative isolate aspect-[4/3] overflow-hidden bg-brand-charcoal sm:aspect-video lg:col-start-1 lg:row-start-1 lg:aspect-[1.95]"
                    >
                        <img
                            key={photoIndex}
                            src={photos.gallery[photoIndex]}
                            alt={d.about.gallery[photoIndex]}
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                        <p className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent px-4 pt-12 pb-4 text-sm sm:px-6">
                            {d.about.gallery[photoIndex]}
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
