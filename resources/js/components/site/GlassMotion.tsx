import { useId } from 'react';
import type { GlassVariant } from './GlassArt';

// The illustrations occupy the right half of each 3:1 panorama.
export function GlassMotion({ art }: { art: GlassVariant }) {
    const id = useId();
    if (art === 'sales' || art === 'quality') return null;

    return (
        <svg className="glass-motion" viewBox="0 0 600 400" focusable="false">
            <defs>
                <linearGradient id={id} x1="0%" y1="0%" x2="20%" y2="100%">
                    <stop stopColor="#fff" stopOpacity=".65" />
                    <stop offset=".23" stopColor="#b6bfca" stopOpacity=".12" />
                    <stop offset=".65" stopColor="#171311" stopOpacity=".7" />
                    <stop offset="1" stopColor="#ff9900" stopOpacity=".58" />
                </linearGradient>
            </defs>
            {art === 'journal' && (
                <path
                    className="turning-leaf"
                    fill={`url(#${id})`}
                    stroke="#ffce96"
                    strokeWidth="1.5"
                />
            )}
            {art === 'facility' && (
                <>
                    {[
                        '51,228 63,225 63,232 51,235',
                        '76,222 91,219 91,226 76,229',
                        '109,214 127,210 127,219 109,223',
                        '152,204 175,199 175,209 152,214',
                        '210,191 248,183 248,195 210,203',
                        '296,172 352,160 352,174 296,186',
                        '415,158 447,172 447,185 415,172',
                        '472,181 490,189 490,201 472,193',
                        '505,197 518,203 518,214 505,208',
                    ].map((points, i) => (
                        <polygon
                            className="warehouse-light"
                            key={points}
                            points={points}
                            style={{ animationDelay: `${400 + i * 135}ms` }}
                        />
                    ))}
                    <polygon
                        className="bay-light"
                        points="149,237 178,233 178,287 149,285"
                    />
                    <path
                        className="bay-reflection"
                        d="M149 285 L178 287 L119 300 L68 295 Z"
                    />
                </>
            )}
            {art === 'dispatch' && (
                <>
                    {[
                        [34, 256, 11, 16],
                        [72, 257, 11, 16],
                        [113, 259, 12, 17],
                        [300, 264, 13, 18],
                        [424, 267, 14, 18],
                    ].map(([x, y, rx, ry]) => (
                        <g
                            key={x}
                            transform={`translate(${x} ${y}) scale(${rx / 18} ${ry / 18})`}
                        >
                            <g className="tanker-hub">
                                <circle
                                    r="13"
                                    stroke="#26211d"
                                    strokeWidth="6"
                                    fill="none"
                                />
                                <circle
                                    r="13"
                                    stroke="#efdfca"
                                    strokeWidth="4"
                                    strokeDasharray="3.2 7.01"
                                    fill="none"
                                />
                                <path
                                    d="M-17 0 A17 17 0 0 1 0 -17"
                                    stroke="#ff9900"
                                    strokeWidth="2"
                                    fill="none"
                                />
                            </g>
                        </g>
                    ))}
                    <path
                        className="truck-lamps"
                        d="M482 242 L501 244 L504 254 L483 252 Z M548 244 L557 241 L557 251 L546 254 Z"
                    />
                </>
            )}
            {art === 'samples' && (
                <>
                    {[
                        122, 178, 341, 147, 293, 188, 135, 326, 114, 169, 304,
                        193,
                    ].map((x, i) => (
                        <circle
                            key={x}
                            className={
                                x > 250
                                    ? 'sample-bubble short-rise'
                                    : 'sample-bubble'
                            }
                            cx={x}
                            cy={x > 250 ? 242 : 282}
                            r={2 + (i % 4)}
                            fill={`url(#${id})`}
                            stroke="#ffdbaa"
                            style={{ animationDelay: `${400 + i * 165}ms` }}
                        />
                    ))}
                </>
            )}
        </svg>
    );
}
