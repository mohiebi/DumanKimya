import { cn } from '@/lib/utils';
import lockup from '../../../brand/duman-lockup-on-charcoal.svg';

export function LogoReveal({
    image,
    className,
}: {
    image?: string;
    className?: string;
}) {
    return (
        <div className={cn('logo-reveal', className)} aria-hidden="true">
            {image && (
                <img
                    className="logo-reveal-photo"
                    src={image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                />
            )}
            <div className="logo-reveal-mark">
                {image && (
                    <span className="logo-reveal-mask">
                        <img src={image} alt="" loading="lazy" />
                    </span>
                )}
                <img
                    className="logo-reveal-lockup"
                    src={lockup}
                    width={1190}
                    height={264}
                    alt=""
                    loading="lazy"
                />
            </div>
        </div>
    );
}
