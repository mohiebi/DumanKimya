import { useRef, type ReactNode } from 'react';

type CoverFlowProps = {
    items: { image: string; label: string }[];
    active: number;
    onSelect: (index: number) => void;
    onKeyboardFocus?: () => void;
    progress?: ReactNode;
};

export function CoverFlow({
    items,
    active,
    onSelect,
    onKeyboardFocus,
    progress,
}: CoverFlowProps) {
    const start = useRef<number | null>(null);
    const count = items.length;
    const middle = Math.floor(count / 2);

    return (
        <div
            className="hero-deck"
            onTouchStart={(event) => {
                start.current = event.touches[0].clientX;
            }}
            onTouchEnd={(event) => {
                if (start.current === null) return;
                const delta = event.changedTouches[0].clientX - start.current;
                if (Math.abs(delta) > 40)
                    onSelect((active - Math.sign(delta) + count) % count);
                start.current = null;
            }}
        >
            {items.map(({ image, label }, index) => {
                const offset =
                    ((index - active + count + middle) % count) - middle;
                if (Math.abs(offset) > 2) return null;
                return (
                    <button
                        type="button"
                        key={index}
                        data-offset={offset}
                        aria-label={label}
                        title={label}
                        aria-pressed={active === index}
                        onFocus={(event) => {
                            if (event.currentTarget.matches(':focus-visible'))
                                onKeyboardFocus?.();
                        }}
                        onClick={() => onSelect(index)}
                    >
                        <img src={image} alt="" draggable={false} />
                        <span aria-hidden="true">
                            {String(index + 1).padStart(2, '0')}
                        </span>
                        {index === active && progress}
                    </button>
                );
            })}
        </div>
    );
}
