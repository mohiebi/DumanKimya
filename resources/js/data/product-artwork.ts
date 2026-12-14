import glassFlow from '@/assets/glass-flow.webp';
import calciumChloride from '@/assets/products/calcium-chloride.webp';
import citricAcid from '@/assets/products/citric-acid-monohydrate.webp';
import peroxide from '@/assets/products/hydrogen-peroxide.webp';
import causticSoda from '@/assets/products/liquid-caustic-soda.webp';

export const productArtwork: Partial<Record<string, string>> = {
    'liquid-caustic-soda': causticSoda,
    'hydrogen-peroxide': peroxide,
    'citric-acid-monohydrate': citricAcid,
    'calcium-chloride': calciumChloride,
};

export function materialImage(id: string) {
    return productArtwork[id] ?? glassFlow;
}
