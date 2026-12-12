import { Link } from '@inertiajs/react';
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & { to: string };

export function LocalLink({ to, ...rest }: Props) {
    return <Link viewTransition href={to} {...rest} />;
}
