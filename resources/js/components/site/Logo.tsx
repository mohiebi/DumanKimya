import lockup from '../../../brand/duman-lockup.svg';
import { LocalLink } from './LocalLink';
import { PATHS } from '@/i18n/config';
import { useLang } from '@/i18n/use-lang';

export function Logo() {
    const { lang, d } = useLang();
    return (
        <LocalLink
            to={PATHS.home[lang]}
            className="inline-flex shrink-0 rounded-sm px-1 py-2"
            aria-label={`${d.brand.name} — ${d.nav.home}`}
        >
            <img src={lockup} alt="" className="h-7 w-auto sm:h-8" />
        </LocalLink>
    );
}
