import { materialImage } from '@/data/product-artwork';
export function MaterialThumbnail({
    id,
    className,
}: {
    id: string;
    className: string;
}) {
    return (
        <img
            alt=""
            className={className}
            loading="lazy"
            src={materialImage(id)}
        />
    );
}
