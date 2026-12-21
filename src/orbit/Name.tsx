/**
 * "AMINE" in very wide capitals, drawn for this page: 175 units tall, 55-unit stems, 34-unit bars,
 * with the top of the A and the foot of the M rounded.
 */
const A = 'M0 175 L82 33 Q101 0 139 0 H158 Q196 0 215 33 L297 175 H239 L218 138 H79 L58 175 Z M98 104 H199 L177 63 C167 44 161 35 148.5 35 C136 35 130 44 120 63 Z';
const M = 'M0 0 H80 L148 97 Q160 114 172 97 L240 0 H320 V175 H265 V59 L196 158 Q184 175 160 175 Q136 175 124 158 L55 59 V175 H0 Z';
const I = 'M0 0 H55 V175 H0 Z';
const N = 'M0 0 H66 L207 119 V0 H262 V175 H196 L55 56 V175 H0 Z';
const E = 'M0 0 H240 V34 H55 V70 H227 V101 H55 V141 H240 V175 H0 Z';

const LETTERS: [string, number][] = [[A, 0], [M, 309], [I, 657], [N, 740], [E, 1030]];

export default function Name() {
  return (
    <svg viewBox="0 0 1270 175" aria-hidden>
      {LETTERS.map(([d, x]) => <path key={x} d={d} fillRule="evenodd" transform={`translate(${x} 0)`} />)}
    </svg>
  );
}
