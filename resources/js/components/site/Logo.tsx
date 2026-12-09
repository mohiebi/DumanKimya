import lockup from '../../../brand/duman-lockup.svg';
import lockupOnCharcoal from '../../../brand/duman-lockup-on-charcoal.svg';
import { LocalLink } from './LocalLink';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';

export function Logo({ onCharcoal = false }: { onCharcoal?: boolean }) {
    const { lang, d } = useLang();
    return (
        <LocalLink
            to={PATHS.home[lang]}
            className="inline-flex min-h-11 shrink-0 items-center"
            aria-label={`${d.brand.name} — ${d.nav.home}`}
        >
            <img
                src={onCharcoal ? lockupOnCharcoal : lockup}
                alt=""
                width={300}
                height={67}
                className="h-auto w-32 md:w-40"
            />
        </LocalLink>
    );
}
