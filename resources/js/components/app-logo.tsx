import AppLogoIcon from '@/components/app-logo-icon';
import lockup from '../../brand/duman-lockup.svg';
import lockupOnCharcoal from '../../brand/duman-lockup-on-charcoal.svg';

export default function AppLogo({
    onCharcoal = false,
}: {
    onCharcoal?: boolean;
}) {
    return (
        <>
            <span className="sr-only">Duman Kimya</span>
            <span className="group-data-[collapsible=icon]:hidden">
                {onCharcoal ? (
                    <img src={lockupOnCharcoal} alt="" className="h-7 w-auto" />
                ) : (
                    <>
                        <img
                            src={lockup}
                            alt=""
                            className="h-6 w-auto dark:hidden"
                        />
                        <img
                            src={lockupOnCharcoal}
                            alt=""
                            className="hidden h-6 w-auto dark:block"
                        />
                    </>
                )}
            </span>
            <AppLogoIcon className="hidden size-6 shrink-0 group-data-[collapsible=icon]:block" />
        </>
    );
}
