import { ArrowUpRight } from 'lucide-react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { aboutPhotos } from '@/data/facility';
import { useLang } from '@/i18n/use-lang';
import { cn } from '@/lib/utils';

const photoIndices = [0, 5, 2];

export function FacilityTour({
    id: sectionId,
    fullWidth = false,
    crossfade = false,
}: {
    id?: string;
    fullWidth?: boolean;
    crossfade?: boolean;
}) {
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
            id={sectionId}
            tabIndex={sectionId ? -1 : undefined}
            className={
                fullWidth
                    ? 'border-t bg-background'
                    : 'bg-hero-bg site-section site-dark'
            }
            aria-labelledby={id + '-title'}
        >
            <div className={cn(fullWidth ? 'flex flex-col' : 'container-page')}>
                <div
                    className={cn(
                        'grid gap-5 lg:grid-cols-[1fr_21rem] lg:items-end lg:gap-9',
                        crossfade
                            ? 'container-page pb-8'
                            : fullWidth
                              ? 'order-last container-page py-10'
                              : 'mb-7',
                    )}
                >
                    <div>
                        <p className="mb-4 site-kicker">{d.nav.facility}</p>
                        <h2 id={id + '-title'} className="site-heading">
                            {d.facility.tourTitle}
                        </h2>
                    </div>
                    <p
                        className={cn(
                            'max-w-sm text-base leading-relaxed',
                            fullWidth
                                ? 'text-muted-foreground'
                                : 'text-hero-muted',
                        )}
                    >
                        {d.facility.tourSub}
                    </p>
                </div>
                <div
                    className={cn(
                        'grid',
                        fullWidth && 'tour-stage',
                        !fullWidth &&
                            'gap-2.5 lg:grid-cols-[minmax(0,2.65fr)_minmax(15rem,1fr)]',
                    )}
                >
                    <div
                        role="tablist"
                        aria-label={d.facility.viewsLabel}
                        className={cn(
                            'grid grid-cols-3 divide-x',
                            fullWidth
                                ? 'container-page border-t'
                                : 'border lg:col-start-2 lg:row-start-1 lg:grid-cols-1 lg:divide-x-0 lg:divide-y',
                        )}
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
                                    'relative flex min-h-12 cursor-pointer items-center justify-center gap-2 px-2 py-3 text-center text-xs font-bold sm:text-sm',
                                    fullWidth
                                        ? 'hover:bg-surface-alt'
                                        : 'hover:bg-brand-charcoal lg:justify-between lg:px-5 lg:text-left lg:text-base',
                                    active === index && [
                                        'after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-brand-orange',
                                        fullWidth
                                            ? 'bg-surface-alt'
                                            : 'bg-brand-charcoal',
                                    ],
                                    active === index &&
                                        !fullWidth &&
                                        'lg:after:inset-y-0 lg:after:right-auto lg:after:h-auto lg:after:w-[3px]',
                                )}
                            >
                                {fullWidth && (
                                    <span
                                        aria-hidden="true"
                                        className="tour-marker"
                                    >
                                        0{index + 1}
                                    </span>
                                )}
                                {label}
                                <ArrowUpRight
                                    className={cn(
                                        'hidden size-4 lg:block',
                                        fullWidth
                                            ? 'text-brand-rust'
                                            : 'text-brand-amber',
                                    )}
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
                        className={cn(
                            'relative isolate overflow-hidden bg-brand-charcoal',
                            fullWidth
                                ? 'min-h-[clamp(20rem,60svh,45rem)]'
                                : 'aspect-[4/3] sm:aspect-video lg:col-start-1 lg:row-start-1 lg:aspect-[1.95]',
                        )}
                    >
                        {(crossfade ? photoIndices : [photoIndex]).map(
                            (index) => (
                                <img
                                    key={index}
                                    src={photos.gallery[index]}
                                    alt={
                                        index === photoIndex
                                            ? d.about.gallery[index]
                                            : ''
                                    }
                                    aria-hidden={index !== photoIndex}
                                    loading={
                                        fullWidth && !crossfade
                                            ? 'eager'
                                            : 'lazy'
                                    }
                                    decoding="async"
                                    className="tour-photo absolute inset-0 h-full w-full object-cover"
                                />
                            ),
                        )}
                        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent pt-12 pb-4 text-sm text-brand-white">
                            <p
                                className={
                                    fullWidth
                                        ? 'container-page'
                                        : 'px-4 sm:px-6'
                                }
                            >
                                {d.about.gallery[photoIndex]}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
