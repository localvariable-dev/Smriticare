export type WildlifeMotifKey =
  | 'peacock'
  | 'tiger'
  | 'chital'
  | 'hornbill'
  | 'lotus'
  | 'marigold'
  | 'fort'
  | 'diya';

export type CraftMotifKey =
  | 'morpis'
  | 'koyri'
  | 'paithani-lotus'
  | 'warli-tarpa'
  | 'warli-sun'
  | 'warli-tree';

export type MandaiItemKey =
  | 'poha'
  | 'onion'
  | 'peanuts'
  | 'ginger'
  | 'coriander'
  | 'tomato'
  | 'okra'
  | 'mango'
  | 'jaggery'
  | 'coconut'
  | 'cardamom'
  | 'dal';

export function WildlifeIllustration({
  kind,
  className = 'w-16 h-16',
}: {
  kind: WildlifeMotifKey;
  className?: string;
}) {
  switch (kind) {
    case 'peacock':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path
            d="M40 12c-16 0-28 12-28 28 0 8 3 15 9 20h38c6-5 9-12 9-20 0-16-12-28-28-28Z"
            fill="#dde8dc"
            stroke="#292321"
            strokeWidth="2.2"
          />
          <circle cx="24" cy="28" r="4.5" fill="#a83f53" />
          <circle cx="40" cy="20" r="4.5" fill="#a83f53" />
          <circle cx="56" cy="28" r="4.5" fill="#a83f53" />
          <circle cx="19" cy="42" r="4" fill="#74645f" />
          <circle cx="61" cy="42" r="4" fill="#74645f" />
          <path
            d="M40 66c-4-7-4-16-1-24 2-5 1-8-2-10 3-3 7-1 8 3 1 5-1 10 0 15 1 6 3 11 1 16H40Z"
            fill="#a83f53"
            stroke="#292321"
            strokeWidth="2"
          />
          <path d="M35 29l-4-2" stroke="#292321" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'tiger':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="23" cy="24" r="8" fill="#f0dfe4" stroke="#292321" strokeWidth="2.2" />
          <circle cx="57" cy="24" r="8" fill="#f0dfe4" stroke="#292321" strokeWidth="2.2" />
          <circle cx="40" cy="43" r="22" fill="#e8b882" stroke="#292321" strokeWidth="2.4" />
          <path d="M40 22v8M31 25l3 6M49 25l-3 6M22 42h7M51 42h7" stroke="#292321" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="33" cy="39" r="2.6" fill="#292321" />
          <circle cx="47" cy="39" r="2.6" fill="#292321" />
          <path d="M36 48l4 4 4-4z" fill="#a83f53" />
          <path d="M34 55c3 3 9 3 12 0" stroke="#292321" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'chital':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M32 14c-2 6 0 12 4 16M48 14c2 6 0 12-4 16" stroke="#292321" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M25 22c-5 2-7 7-4 10M55 22c5 2 7 7 4 10" stroke="#292321" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="40" cy="46" rx="16" ry="20" fill="#e5c7a8" stroke="#292321" strokeWidth="2.2" />
          <circle cx="34" cy="42" r="2.4" fill="#292321" />
          <circle cx="46" cy="42" r="2.4" fill="#292321" />
          <circle cx="40" cy="56" r="3" fill="#292321" />
          <circle cx="31" cy="54" r="2" fill="#fcf9f4" />
          <circle cx="49" cy="54" r="2" fill="#fcf9f4" />
        </svg>
      );
    case 'hornbill':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M22 48c0-15 10-26 22-26 7 0 12 5 12 12v22H22v-8Z" fill="#292321" />
          <path d="M48 26c12-1 20 5 22 12-8 2-15 1-22-3v-9Z" fill="#e8b882" stroke="#292321" strokeWidth="2" />
          <path d="M46 21c6-3 14-2 17 3-5 3-11 3-17 1v-4Z" fill="#a83f53" />
          <circle cx="44" cy="31" r="2.5" fill="#fcf9f4" />
          <path d="M26 56l-6 10h18" stroke="#292321" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'lotus':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M40 16c8 12 11 22 11 31 0 8-5 14-11 17-6-3-11-9-11-17 0-9 3-19 11-31Z" fill="#f0dfe4" stroke="#a83f53" strokeWidth="2.2" />
          <path d="M28 32c-10 4-16 14-16 24 8 4 15 3 21-3" fill="#f0dfe4" stroke="#a83f53" strokeWidth="2.2" />
          <path d="M52 32c10 4 16 14 16 24-8 4-15 3-21-3" fill="#f0dfe4" stroke="#a83f53" strokeWidth="2.2" />
          <path d="M18 64c14 4 30 4 44 0" stroke="#74645f" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'marigold':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="22" fill="#eab354" stroke="#292321" strokeWidth="2.2" strokeDasharray="6 4" />
          <circle cx="40" cy="40" r="14" fill="#d9822b" stroke="#292321" strokeWidth="1.8" />
          <circle cx="40" cy="40" r="6" fill="#a83f53" />
        </svg>
      );
    case 'fort':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M16 62V30h10v8h8v-8h12v8h8v-8h10v32H16Z" fill="#e8e0ed" stroke="#292321" strokeWidth="2.2" />
          <path d="M33 62V47c0-5 3-8 7-8s7 3 7 8v15H33Z" fill="#74645f" stroke="#292321" strokeWidth="2" />
          <path d="M40 14v12M40 14l10 4-10 4" stroke="#a83f53" strokeWidth="2.2" fill="#a83f53" />
        </svg>
      );
    case 'diya':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M40 16c6 9 8 15 8 20 0 5-4 8-8 8s-8-3-8-8c0-5 2-11 8-20Z" fill="#eab354" stroke="#a83f53" strokeWidth="2" />
          <path d="M16 46h48c-3 12-12 18-24 18s-21-6-24-18Z" fill="#a83f53" stroke="#292321" strokeWidth="2.2" />
        </svg>
      );
  }
}

export function CraftMotifIllustration({
  kind,
  className = 'w-16 h-16',
}: {
  kind: CraftMotifKey;
  className?: string;
}) {
  switch (kind) {
    case 'morpis':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M40 14c12 10 18 22 18 34 0 10-8 18-18 18s-18-8-18-18c0-12 6-24 18-34Z" fill="#dde8dc" stroke="#292321" strokeWidth="2.2" />
          <circle cx="40" cy="42" r="9" fill="#a83f53" />
          <circle cx="40" cy="42" r="4" fill="#fcf9f4" />
        </svg>
      );
    case 'koyri':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M46 16c-16 4-24 18-22 32 2 11 11 18 22 18 10 0 17-7 17-16 0-9-7-14-14-14-6 0-10 4-10 9 0-10 5-19 15-24-3-4-5-5-8-5Z" fill="#f0dfe4" stroke="#a83f53" strokeWidth="2.4" />
          <circle cx="42" cy="52" r="4" fill="#a83f53" />
        </svg>
      );
    case 'paithani-lotus':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M40 18l10 18-10 18-10-18 10-18Z" fill="#a83f53" stroke="#292321" strokeWidth="2" />
          <path d="M22 40l14 6-10 12-4-18Z" fill="#eab354" stroke="#292321" strokeWidth="2" />
          <path d="M58 40l-14 6 10 12 4-18Z" fill="#eab354" stroke="#292321" strokeWidth="2" />
          <path d="M22 62h36" stroke="#292321" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'warli-tarpa':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="40" r="24" stroke="#a83f53" strokeWidth="2.5" strokeDasharray="5 4" />
          <path d="M35 28l10 0-5 11 5 11-10 0 5-11-5-11Z" fill="#292321" />
          <circle cx="40" cy="22" r="3.5" fill="#292321" />
        </svg>
      );
    case 'warli-sun':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <circle cx="40" cy="30" r="10" fill="#eab354" stroke="#292321" strokeWidth="2.2" />
          <path d="M40 12v4M40 44v4M22 30h4M54 30h4M27 17l3 3M50 40l3 3M53 17l-3 3M30 40l-3 3" stroke="#292321" strokeWidth="2" strokeLinecap="round" />
          <path d="M14 62l16-16 12 12 14-14 10 18H14Z" fill="#f0dfe4" stroke="#292321" strokeWidth="2.2" />
        </svg>
      );
    case 'warli-tree':
      return (
        <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden="true">
          <path d="M40 64V24" stroke="#292321" strokeWidth="3" strokeLinecap="round" />
          <path d="M40 44l-14-10M40 44l14-10M40 32l-10-9M40 32l10-9" stroke="#292321" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="32" r="4" fill="#a83f53" />
          <circle cx="56" cy="32" r="4" fill="#a83f53" />
          <circle cx="28" cy="21" r="3.5" fill="#74645f" />
          <circle cx="52" cy="21" r="3.5" fill="#74645f" />
          <circle cx="40" cy="18" r="4" fill="#dde8dc" stroke="#292321" strokeWidth="2" />
        </svg>
      );
  }
}

export function MandaiIllustration({
  kind,
  className = 'w-14 h-14',
}: {
  kind: MandaiItemKey;
  className?: string;
}) {
  const palette: Record<MandaiItemKey, { bg: string; fg: string; shape: 'round' | 'long' | 'bowl' | 'leaf' }> = {
    poha: { bg: '#f0dfe4', fg: '#74645f', shape: 'bowl' },
    onion: { bg: '#e8e0ed', fg: '#a83f53', shape: 'round' },
    peanuts: { bg: '#f5e6d3', fg: '#8f5b34', shape: 'round' },
    ginger: { bg: '#f3e3c6', fg: '#9c6b30', shape: 'long' },
    coriander: { bg: '#dde8dc', fg: '#3b6b47', shape: 'leaf' },
    tomato: { bg: '#f0dfe4', fg: '#b53d44', shape: 'round' },
    okra: { bg: '#dde8dc', fg: '#3b6b47', shape: 'long' },
    mango: { bg: '#fae5ba', fg: '#d47c1e', shape: 'round' },
    jaggery: { bg: '#eed7c2', fg: '#8c4e27', shape: 'bowl' },
    coconut: { bg: '#ece6df', fg: '#524541', shape: 'round' },
    cardamom: { bg: '#dde8dc', fg: '#53784f', shape: 'long' },
    dal: { bg: '#f9ebc2', fg: '#b88324', shape: 'bowl' },
  };
  const cfg = palette[kind];
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill={cfg.bg} stroke="rgba(41,35,33,0.14)" strokeWidth="2" />
      {cfg.shape === 'round' && (
        <>
          <circle cx="32" cy="34" r="13" fill={cfg.fg} />
          <path d="M32 16c2 4 1 7-2 9" stroke="#3b6b47" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
      {cfg.shape === 'long' && (
        <path
          d="M20 42c6-12 14-18 24-22-2 10-8 18-24 22Z"
          fill={cfg.fg}
          stroke="#292321"
          strokeWidth="1.8"
        />
      )}
      {cfg.shape === 'bowl' && (
        <>
          <path d="M16 34h32c-2 10-8 15-16 15s-14-5-16-15Z" fill={cfg.fg} />
          <circle cx="26" cy="29" r="3" fill={cfg.fg} />
          <circle cx="34" cy="27" r="3.5" fill={cfg.fg} />
          <circle cx="40" cy="30" r="2.8" fill={cfg.fg} />
        </>
      )}
      {cfg.shape === 'leaf' && (
        <>
          <path d="M32 48V22" stroke={cfg.fg} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="24" cy="28" r="5" fill={cfg.fg} />
          <circle cx="40" cy="28" r="5" fill={cfg.fg} />
          <circle cx="32" cy="20" r="5" fill={cfg.fg} />
        </>
      )}
    </svg>
  );
}

export function MemorySceneIllustration({
  kind,
  className = 'w-full h-44',
}: {
  kind: 'veranda-chai' | 'ganesh-modak' | 'godavari-aarti' | 'paithani-wedding' | 'sahyadri-monsoon';
  className?: string;
}) {
  return (
    <svg viewBox="0 0 320 150" className={className} fill="none" aria-hidden="true">
      <rect width="320" height="150" rx="18" fill="#f0dfe4" fillOpacity="0.45" />
      {kind === 'veranda-chai' && (
        <>
          <path d="M24 30c18-12 42-12 60 0" stroke="#74645f" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M50 45l-8 22M75 45l-8 22M100 45l-8 22" stroke="#74645f" strokeWidth="2" strokeLinecap="round" />
          <path d="M125 88h70v8c0 14-16 24-35 24s-35-10-35-24v-8Z" fill="#a83f53" />
          <path d="M195 92h10c6 0 10 4 10 10s-4 10-10 10h-10" stroke="#a83f53" strokeWidth="4" />
          <path d="M148 74c-4-8 6-14 2-22M165 74c-4-8 6-14 2-22" stroke="#74645f" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="110" y="122" width="100" height="8" rx="4" fill="#292321" fillOpacity="0.16" />
        </>
      )}
      {kind === 'ganesh-modak' && (
        <>
          <ellipse cx="160" cy="112" rx="92" ry="18" fill="#dde8dc" stroke="#292321" strokeWidth="2" />
          {[120, 160, 200].map((cx) => (
            <g key={cx}>
              <path
                d={`M${cx} 62c11 12 18 24 18 34 0 9-8 14-18 14s-18-5-18-14c0-10 7-22 18-34Z`}
                fill="#fcf9f4"
                stroke="#a83f53"
                strokeWidth="2.2"
              />
              <path d={`M${cx} 62v46`} stroke="#a83f53" strokeWidth="1.4" strokeOpacity="0.45" />
            </g>
          ))}
        </>
      )}
      {kind === 'godavari-aarti' && (
        <>
          <path d="M24 108c45-8 90 8 135 0s90-8 137 0" stroke="#74645f" strokeWidth="2.2" />
          <path d="M40 124c45-6 90 6 135 0s75-6 110 0" stroke="#74645f" strokeWidth="1.6" strokeOpacity="0.5" />
          {[115, 205].map((cx) => (
            <g key={cx}>
              <path d={`M${cx} 54c5 8 7 13 7 17 0 4-3 7-7 7s-7-3-7-7c0-4 2-9 7-17Z`} fill="#eab354" />
              <path d={`M${cx - 22} 80h44c-3 10-10 15-22 15s-19-5-22-15Z`} fill="#a83f53" />
            </g>
          ))}
        </>
      )}
      {(kind === 'paithani-wedding' || kind === 'sahyadri-monsoon') && (
        <>
          <rect x="44" y="28" width="232" height="94" rx="14" fill="#f0dfe4" stroke="#a83f53" strokeWidth="2.2" />
          <rect x="56" y="40" width="208" height="70" rx="8" stroke="#eab354" strokeWidth="2" strokeDasharray="6 4" />
          <circle cx="110" cy="75" r="18" fill="#dde8dc" stroke="#292321" strokeWidth="2" />
          <circle cx="160" cy="75" r="18" fill="#a83f53" fillOpacity="0.85" />
          <circle cx="210" cy="75" r="18" fill="#e8e0ed" stroke="#292321" strokeWidth="2" />
        </>
      )}
    </svg>
  );
}
