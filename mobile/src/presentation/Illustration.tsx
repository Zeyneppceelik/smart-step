import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { sections, type Section } from './icons';
import { tones } from './theme';

const INK = '#1D1B38';

function Face({ x, y }: { x: number; y: number }) {
  return (
    <G>
      <Circle cx={x - 10} cy={y} r={2.6} fill={INK} />
      <Circle cx={x + 10} cy={y} r={2.6} fill={INK} />
      <Path
        d={`M${x - 5} ${y + 5} Q${x} ${y + 11} ${x + 5} ${y + 5}`}
        stroke={INK}
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={x - 17} cy={y + 6} r={3.4} fill="#FF9DB0" opacity={0.7} />
      <Circle cx={x + 17} cy={y + 6} r={3.4} fill="#FF9DB0" opacity={0.7} />
    </G>
  );
}

const drawings = {
  tasks: (main: string) => (
    <G>
      <Rect x={44} y={28} width={72} height={86} rx={14} fill={main} />
      <Rect x={51} y={37} width={58} height={70} rx={9} fill="#FFFFFF" />
      <Rect x={64} y={21} width={32} height={15} rx={7} fill="#FFC24B" />
      <Face x={80} y={58} />
      <Path d="M59 84l4 4 7-8" stroke="#22B573" strokeWidth={3.4} strokeLinecap="round" fill="none" />
      <Rect x={76} y={82} width={25} height={4.5} rx={2.2} fill="#CFE0FF" />
      <Rect x={59} y={95} width={42} height={4.5} rx={2.2} fill="#CFE0FF" />
    </G>
  ),
  items: (main: string) => (
    <G>
      <Path d="M65 36v-6a15 15 0 0 1 30 0v6" stroke={main} strokeWidth={6} fill="none" />
      <Rect x={37} y={66} width={14} height={34} rx={7} fill="#FFC24B" />
      <Rect x={109} y={66} width={14} height={34} rx={7} fill="#FFC24B" />
      <Rect x={45} y={33} width={70} height={81} rx={24} fill="#2BB9C6" />
      <Face x={80} y={58} />
      <Rect x={55} y={80} width={50} height={26} rx={9} fill={main} />
      <Rect x={74} y={84} width={12} height={5} rx={2.5} fill="#FFC24B" />
    </G>
  ),
  routines: () => (
    <G>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <Rect
          key={angle}
          x={76}
          y={19}
          width={8}
          height={17}
          rx={4}
          fill="#FFB020"
          transform={`rotate(${angle} 80 70)`}
        />
      ))}
      <Circle cx={80} cy={70} r={30} fill="#FFCF5C" />
      <Face x={80} y={67} />
      <Ellipse cx={47} cy={105} rx={19} ry={11} fill="#FFFFFF" />
      <Ellipse cx={64} cy={101} rx={17} ry={14} fill="#FFFFFF" />
      <Ellipse cx={82} cy={106} rx={17} ry={10} fill="#FFFFFF" />
    </G>
  ),
  products: (main: string) => (
    <G>
      <Path d="M54 50l11-19h30l11 19z" fill="#F58A3C" />
      <Rect x={63} y={21} width={34} height={12} rx={4} fill={main} />
      <Rect x={54} y={50} width={52} height={64} rx={8} fill="#FFFFFF" />
      <Path d="M54 91q13-9 26 0t26 0v15a8 8 0 0 1-8 8H62a8 8 0 0 1-8-8z" fill="#F58A3C" />
      <Face x={80} y={69} />
      <Circle cx={119} cy={101} r={13} fill="#E5484D" />
      <Path d="M119 89q1-8 8-9" stroke="#22B573" strokeWidth={4} strokeLinecap="round" fill="none" />
    </G>
  ),
};

export function Illustration({ section }: { section: Exclude<Section, 'today'> }) {
  const tone = tones[sections[section].tone];
  return (
    <Svg width={144} height={117} viewBox="0 0 160 130" aria-hidden>
      <Ellipse cx={80} cy={72} rx={74} ry={54} fill={tone.soft} />
      <Ellipse cx={80} cy={117} rx={46} ry={6} fill={tone.main} opacity={0.14} />
      <Circle cx={19} cy={32} r={5} fill="#FFC24B" />
      <Circle cx={143} cy={42} r={4} fill="#7446F2" opacity={0.55} />
      <Circle cx={133} cy={20} r={3} fill="#22B573" opacity={0.7} />
      {drawings[section](tone.main)}
    </Svg>
  );
}
