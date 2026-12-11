import type { ArtKind } from "@/lib/fleet";

const body = "var(--accent)";
const dark = "var(--machine-dark)";
const steel = "var(--machine-steel)";
const glass = "var(--machine-glass)";

const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={dark} />
      <circle cx={x} cy={y} r={r * 0.4} fill={steel} />
    </>
  );
}

function Excavator() {
  return (
    <>
      <path d="M130 96 168 40 204 82" stroke={body} strokeWidth={11} {...line} />
      <path d="M140 98 160 60M173 40 190 58" stroke={steel} strokeWidth={4} {...line} />
      <path d="M204 80l-15 7c0 13 9 19 21 17l6-18z" fill={dark} />
      <rect x={38} y={116} width={116} height={26} rx={13} fill={dark} />
      {[53, 75, 96, 117, 139].map((x) => (
        <circle key={x} cx={x} cy={129} r={x === 53 || x === 139 ? 6.5 : 3.5} fill={steel} />
      ))}
      <rect x={84} y={106} width={30} height={12} fill={dark} />
      <path d="M50 108V86a8 8 0 0 1 8-8h74a6 6 0 0 1 6 6v24z" fill={body} />
      <path d="M94 80V50a6 6 0 0 1 6-6h24l12 20v16z" fill={body} />
      <path d="M100 74V54a3 3 0 0 1 3-3h18l9 16v7z" fill={glass} />
      <path d="M56 98h30" stroke={dark} strokeWidth={3} opacity={0.3} {...line} />
    </>
  );
}

function Dumper() {
  return (
    <>
      <path d="M92 98V46h32v52" stroke={dark} strokeWidth={5} {...line} />
      <rect x={58} y={98} width={134} height={12} rx={4} fill={dark} />
      <path d="M44 98V76a6 6 0 0 1 6-6h42v28z" fill={body} />
      <rect x={96} y={82} width={20} height={16} rx={3} fill={dark} />
      <path d="M132 60h82l-18 40h-58z" fill={body} />
      <path d="M128 60h90" stroke={body} strokeWidth={7} {...line} />
      <path d="M52 80h26M52 87h26" stroke={dark} strokeWidth={2.5} opacity={0.3} {...line} />
      <Wheel x={76} y={122} r={20} />
      <Wheel x={172} y={122} r={20} />
    </>
  );
}

function Roller() {
  return (
    <>
      <path d="M96 78V34h54v44" stroke={dark} strokeWidth={5} {...line} />
      <rect x={60} y={94} width={12} height={26} fill={dark} />
      <rect x={168} y={94} width={12} height={26} fill={dark} />
      <path d="M50 100V84a8 8 0 0 1 8-8h124a8 8 0 0 1 8 8v16z" fill={body} />
      <rect x={108} y={62} width={22} height={14} rx={3} fill={dark} />
      <path d="M140 76l8-18m-6 0h13" stroke={dark} strokeWidth={4} {...line} />
      {[66, 174].map((x) => (
        <g key={x}>
          <circle cx={x} cy={118} r={22} fill={steel} stroke={dark} strokeWidth={4} />
          <circle cx={x} cy={118} r={5} fill={dark} />
        </g>
      ))}
    </>
  );
}

function Compactor() {
  return (
    <>
      <path d="M96 104 54 58H34" stroke={dark} strokeWidth={6} {...line} />
      <path d="M30 58h18" stroke={body} strokeWidth={9} {...line} />
      <rect x={142} y={72} width={9} height={22} rx={3} fill={dark} />
      <rect x={100} y={78} width={36} height={16} rx={6} fill={steel} />
      <rect x={86} y={92} width={76} height={36} rx={6} fill={body} />
      <path d="M98 104h22M98 112h22" stroke={dark} strokeWidth={2.5} opacity={0.3} {...line} />
      <circle cx={142} cy={110} r={8} fill={dark} />
      <path d="M66 140h112l12-13H72a6 6 0 0 0-6 6z" fill={dark} />
    </>
  );
}

function Telehandler() {
  return (
    <>
      <path d="M150 52 206 35" stroke={steel} strokeWidth={7} {...line} />
      <path d="M56 80 170 46" stroke={body} strokeWidth={13} {...line} />
      <path d="M206 28v36" stroke={dark} strokeWidth={6} {...line} />
      <path d="M206 64h24" stroke={dark} strokeWidth={5} {...line} />
      <path d="M44 108V92a6 6 0 0 1 6-6h128a8 8 0 0 1 8 8v14z" fill={body} />
      <path d="M92 90V58a6 6 0 0 1 6-6h22l10 16v22z" fill={body} />
      <path d="M98 84V58h18l8 13v13z" fill={glass} />
      <Wheel x={74} y={122} r={19} />
      <Wheel x={160} y={122} r={19} />
    </>
  );
}

function Scissor({ levels }: { levels: number }) {
  const top = 112 - levels * 18;
  return (
    <>
      {Array.from({ length: levels }, (_, i) => {
        const yb = 112 - i * 18;
        const yt = yb - 18;
        return (
          <path key={i} d={`M70 ${yb} 170 ${yt}M170 ${yb} 70 ${yt}`} stroke={steel} strokeWidth={4.5} {...line} />
        );
      })}
      <rect x={58} y={110} width={124} height={22} rx={5} fill={body} />
      <path d="M70 121h24" stroke={dark} strokeWidth={2.5} opacity={0.3} {...line} />
      <Wheel x={78} y={134} r={9} />
      <Wheel x={162} y={134} r={9} />
      <path
        d={`M56 ${top - 6}V${top - 30}H184V${top - 6}M56 ${top - 18}H184`}
        stroke={dark}
        strokeWidth={3}
        {...line}
      />
      <rect x={52} y={top - 6} width={136} height={7} rx={2} fill={dark} />
      <rect x={160} y={top - 26} width={14} height={10} rx={2} fill={body} />
    </>
  );
}

function Boom() {
  return (
    <>
      <path d="M112 92 78 58 158 26 198 40" stroke={body} strokeWidth={9} {...line} />
      <circle cx={78} cy={58} r={5.5} fill={dark} />
      <circle cx={158} cy={26} r={5.5} fill={dark} />
      <path d="M92 106V88h44v18z" fill={dark} />
      <rect x={60} y={104} width={112} height={18} rx={6} fill={body} />
      <Wheel x={82} y={126} r={14} />
      <Wheel x={150} y={126} r={14} />
      <rect x={192} y={38} width={28} height={24} rx={2} stroke={dark} strokeWidth={3} fill="none" />
      <rect x={192} y={54} width={28} height={8} fill={dark} />
    </>
  );
}

function Generator() {
  return (
    <>
      <path d="M180 116h38" stroke={dark} strokeWidth={5} {...line} />
      <path d="M204 116v22" stroke={steel} strokeWidth={4} {...line} />
      <circle cx={204} cy={138} r={4.5} fill={dark} />
      <path d="M108 66v-9h18v9" stroke={dark} strokeWidth={4} {...line} />
      <rect x={52} y={64} width={130} height={56} rx={8} fill={body} />
      <path d="M64 78h34M64 87h34M64 96h34M64 105h34" stroke={dark} strokeWidth={3} opacity={0.3} {...line} />
      <rect x={132} y={76} width={38} height={28} rx={3} fill={dark} />
      <circle cx={142} cy={86} r={3} fill={glass} />
      <circle cx={152} cy={86} r={3} fill={glass} />
      <rect x={138} y={94} width={26} height={4} rx={2} fill={steel} />
      <path d="M92 126a26 26 0 0 1 52 0" stroke={dark} strokeWidth={5} {...line} />
      <Wheel x={118} y={128} r={14} />
    </>
  );
}

function Tower() {
  return (
    <>
      <path d="M110 98V28" stroke={steel} strokeWidth={8} {...line} />
      <path d="M110 62V18" stroke={dark} strokeWidth={4.5} {...line} />
      <path d="M82 22h56M86 40h48" stroke={dark} strokeWidth={4} {...line} />
      {[
        [76, 10],
        [122, 10],
        [80, 30],
        [118, 30],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={22} height={15} rx={2.5} fill={dark} />
          <rect x={x + 2.5} y={y + 2.5} width={17} height={10} rx={1.5} fill="var(--machine-lamp)" />
        </g>
      ))}
      <path d="M154 120h42" stroke={dark} strokeWidth={5} {...line} />
      <path d="M186 120v20M72 124l-20 16" stroke={steel} strokeWidth={4} {...line} />
      <rect x={66} y={98} width={88} height={30} rx={7} fill={body} />
      <path d="M78 110h26M78 118h26" stroke={dark} strokeWidth={2.5} opacity={0.3} {...line} />
      <Wheel x={112} y={132} r={11} />
    </>
  );
}

const DRAWINGS: Record<ArtKind, (scale: number) => React.ReactNode> = {
  excavator: () => <Excavator />,
  dumper: () => <Dumper />,
  roller: () => <Roller />,
  compactor: () => <Compactor />,
  telehandler: () => <Telehandler />,
  scissor: (scale) => <Scissor levels={scale >= 1 ? 4 : 3} />,
  boom: () => <Boom />,
  generator: () => <Generator />,
  tower: () => <Tower />,
};

interface MachineArtProps {
  kind: ArtKind;
  scale?: number;
  /** Pass a label when the drawing is the only description of the machine. */
  label?: string;
  /** Overall size, drawn as dimension lines around the machine. */
  size?: { length: string; height: string };
  className?: string;
}

const dim = { stroke: "var(--muted)", strokeWidth: 0.8, fill: "none" } as const;

/** Side-profile fleet drawings, written as SVG so every machine wears the same livery. */
export function MachineArt({ kind, scale = 1, label, size, className }: MachineArtProps) {
  const half = 100 * scale;
  const top = 142 - 132 * scale;
  return (
    <svg
      viewBox={size ? "-34 -4 300 180" : "0 0 240 160"}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <ellipse cx={120} cy={143} rx={92 * scale} ry={4.5} fill="#000" opacity={0.35} />
      <g transform={`translate(120 142) scale(${scale}) translate(-120 -142)`}>{DRAWINGS[kind](scale)}</g>
      {size ? (
        <g fontFamily="var(--font-mono)" fontSize={7.5} fill="var(--muted)">
          <path d={`M${120 - half} 158H${120 + half}M${120 - half} 154v8M${120 + half} 154v8`} {...dim} />
          <text x={120} y={170} textAnchor="middle">
            {size.length}
          </text>
          <path d={`M${106 - half} ${top}V142M${102 - half} ${top}h8M${102 - half} 142h8`} {...dim} />
          <text x={100 - half} y={(top + 142) / 2} textAnchor="end" dominantBaseline="middle">
            {size.height}
          </text>
        </g>
      ) : null}
    </svg>
  );
}
