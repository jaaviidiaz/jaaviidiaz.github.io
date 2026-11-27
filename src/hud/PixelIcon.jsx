/** Iconos pixel-art propios, descritos como rejillas de 12×12. */
const PALETTE = {
  k: '#1d1b17', w: '#f4f1e6', b: '#8a5c3a', d: '#5f3f27', y: '#f2c14e', r: '#d8402f',
  g: '#5ea636', s: '#9a968f', c: '#4fe0d6', p: '#ead9a8', o: '#e67a3c',
};

const ICONS = {
  home: [
    '.....kk.....', '....krrk....', '...krrrrk...', '..krrrrrrk..', '.krrrrrrrrk.', 'kkkkkkkkkkkk',
    '.kpppppppp k', '.kpccppddpk.', '.kpccppddpk.', '.kppppp dpk.', '.kppppp dpk.', '.kkkkkkkkkk.',
  ],
  chest: [
    '............', '.kkkkkkkkkk.', 'kbbbbbbbbbbk', 'kbyybbbbyybk', 'kbbbbbbbbbbk', 'kkkkkwwkkkkk',
    'kddddwwddddk', 'kdddddddddk k', 'kdyyddddyydk', 'kddddddddddk', '.kkkkkkkkkk.', '............',
  ],
  pick: [
    '...kkkkkk...', '..kcccccck..', '...kkkkccck.', '.......kbcck', '......kbkcck', '.....kbk.kck',
    '....kbk..kck', '...kbk....k.', '..kbk.......', '.kbk........', 'kbk.........', 'kk..........',
  ],
  chart: [
    '............', '.........kk.', '.........kgk', '.........kgk', '.....kk..kgk', '.....kyk.kgk',
    '.....kyk.kgk', '.kk..kyk.kgk', '.krk.kyk.kgk', '.krk.kyk.kgk', 'kkkkkkkkkkkk', '............',
  ],
  mail: [
    '............', '............', 'kkkkkkkkkkkk', 'kkwwwwwwwwkk', 'kwkwwwwwwkwk', 'kwwkwwwwkwwk',
    'kwwwkrrkwwwk', 'kwwwwkkwwwwk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk', '............', '............',
  ],
  star: [
    '.....kk.....', '....kyyk....', '....kyyk....', 'kkkkkyykkkkk', 'kyyyyyyyyyyk', '.kyyyyyyyyk.',
    '..kyyyyyyk..', '..kyyyyyyk..', '.kyyykkyyyk.', '.kyyk..kyyk.', 'kyk......kyk', 'kk........kk',
  ],
  fork: [
    '.kk......kk.', 'kggk....kggk', 'kggk....kggk', '.kk......kk.', '..k......k..', '..kk....kk..',
    '...kkkkkk...', '.....kk.....', '.....kk.....', '....kggk....', '....kggk....', '.....kk.....',
  ],
};

export function PixelIcon({ name, className = 'size-8' }) {
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={className} aria-hidden="true">
      {ICONS[name].flatMap((row, y) =>
        [...row.slice(0, 12)].map((pixel, x) =>
          PALETTE[pixel] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PALETTE[pixel]} /> : null,
        ),
      )}
    </svg>
  );
}

export function MineralBlock({ color, className = 'size-10' }) {
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" className={className} aria-hidden="true">
      <rect width="12" height="12" fill="#85827c" />
      {[[1, 1], [7, 1], [4, 4], [8, 6], [1, 7], [5, 9]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="3" height="2" fill={color} />
          <rect x={x} y={y} width="1" height="1" fill="#ffffff" opacity="0.65" />
        </g>
      ))}
      <path d="M0 0h12v1H1v11H0z" fill="#ffffff" opacity="0.35" />
      <path d="M12 0v12H0v-1h11V0z" fill="#000000" opacity="0.35" />
    </svg>
  );
}
