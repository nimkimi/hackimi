import '@/styles/arrival.css';

type Mark = {
  name: string;
  viewBox: string;
  /** Stroke widths, painted widest first: lines alternate with the page colour to form an inline track. */
  bands: number[];
  /** Pen order: the N in one stroke, then the H as stem, bar and stem. */
  strokes: string[];
};

const MARKS: Mark[] = [
  {
    name: 'tall',
    viewBox: '0 0 320 520',
    bands: [36, 33, 13, 10],
    // The last stem goes up, so the spark leaves the pen at the top and falls to the name.
    strokes: ['M18 502 V18 L134 502 V18', 'M186 18 V502', 'M192 260 H296', 'M302 502 V18'],
  },
  {
    name: 'wide',
    viewBox: '0 0 358 118',
    bands: [24, 21.5, 9, 6.5],
    strokes: ['M12 106 V12 L158 106 V12', 'M200 12 V106', 'M204 59 H342', 'M346 12 V106'],
  },
];

/**
 * The signature arrival: the NH monogram draws itself on beside the name (above
 * it on narrow screens) in lime and dries to a hairline. Timing and placement
 * live in arrival.css; without animation this is the finished still.
 */
export default function Arrival() {
  return MARKS.map(({ name, viewBox, bands, strokes }) => (
    <svg
      key={name}
      aria-hidden
      className={`arrival-mark arrival-mark--${name}`}
      viewBox={viewBox}
      preserveAspectRatio="xMaxYMid"
    >
      {['ink', 'lime'].map((tone) => (
        <g key={tone} className={`arrival-${tone}`}>
          {bands.map((width) => (
            <g key={width} strokeWidth={width}>
              {strokes.map((d) => (
                <path key={d} d={d} pathLength={1} />
              ))}
            </g>
          ))}
        </g>
      ))}
    </svg>
  ));
}
