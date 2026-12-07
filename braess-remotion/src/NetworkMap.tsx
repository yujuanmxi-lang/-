import {useId} from 'react';
import {layout, palette} from './theme';
import {
  arrowOnRoad,
  lowerRoute,
  pointOnRoad,
  pointOnRoute,
  roads,
  shortcutRoute,
  upperRoute,
} from './roadNetwork';
import type {Road} from './roadNetwork';
import {
  flowMinutes,
  frames,
  perRoute,
  ramp,
  reveal,
  traffic,
} from './timeline';

const arrows = new Map(Object.values(roads).map((road) => [road, arrowOnRoad(road)]));

const RoadStroke = ({road, opacity}: {road: Road; opacity: number}) => {
  const {point, angle} = arrows.get(road)!;
  const color = palette[road.tone];

  return (
    <g opacity={opacity}>
      <path d={road.d} stroke={color} strokeOpacity={0.19} strokeWidth={30} />
      <path d={road.d} stroke="#14282E" strokeWidth={25} />
      <path d={road.d} stroke={color} strokeOpacity={0.8} strokeWidth={4} />
      <path
        d="M -7 -7 L 0 0 L -7 7"
        transform={`translate(${point.x} ${point.y}) rotate(${angle})`}
        stroke={color}
        strokeWidth={3.5}
      />
    </g>
  );
};

const ShortcutTrace = ({road, progress}: {road: Road; progress: number}) => (
  <g>
    <path
      d={road.d}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - progress}
      stroke={palette.shortcut}
      strokeWidth={34}
      opacity={0.13}
    />
    <path
      d={road.d}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - progress}
      stroke={palette.shortcut}
      strokeWidth={7}
    />
  </g>
);

const Terminal = ({x, home}: {x: number; home?: boolean}) => (
  <g transform={`translate(${x} 350)`}>
    <circle r={27} fill="#13272E" stroke={palette.ink} strokeWidth={2.6} />
    {home ? (
      <path d="M -11 -1 L 0 -11 L 11 -1 M -8 -3 V 10 H 8 V -3 M -2 10 V 3 H 2 V 10" stroke={palette.ink} strokeWidth={2.5} />
    ) : (
      <circle r={7.5} fill={palette.ink} />
    )}
    <rect x={-55} y={43} width={110} height={53} rx={22} fill="#14282E" stroke="#2F5058" />
    <text y={81} className="terminal-label">{home ? '家' : '起点'}</text>
  </g>
);

const Junction = ({y, active}: {y: number; active: boolean}) => (
  <circle
    cx={472}
    cy={y}
    r={10.5}
    fill={active ? palette.shortcut : '#152931'}
    stroke={active ? '#F1FFC3' : '#93B5B5'}
    strokeWidth={3}
  />
);

const RouteCount = ({top, label, count}: {top: boolean; label: string; count: boolean}) => {
  const y = top ? 85 : 615;
  const width = count ? 150 : 188;

  return (
    <g transform={`translate(472 ${y})`}>
      <path d={top ? 'M 0 31 V 55' : 'M 0 -31 V -55'} stroke="#5B787E" strokeWidth={2} />
      <rect x={-width / 2} y={-30} width={width} height={60} rx={30} fill="#1A333A" stroke="#375A60" strokeWidth={1.5} />
      <text y={12} className={count ? "route-count has-count" : "route-count"} fill={count ? palette.ink : palette.muted}>{label}</text>
    </g>
  );
};

const TimeTag = ({x, top, kind, opacity}: {
  x: number;
  top: boolean;
  kind: 'fixed' | 'flow';
  opacity: number;
}) => {
  const y = top ? 85 : 615;
  const color = palette[kind];
  const minutes = kind === 'fixed' ? traffic.fixedMinutes : flowMinutes;

  return (
    <g opacity={opacity} transform={`translate(${x} ${y})`}>
      <path d={top ? 'M 0 49 V 103' : 'M 0 -49 V -103'} stroke={color} strokeOpacity={0.35} strokeWidth={1.5} />
      <rect x={-105} y={-49} width={210} height={98} rx={16} fill="#14282E" stroke={color} strokeOpacity={0.45} />
      <text className="time-tag-kind" y={-11} fill={color}>
        {kind === 'fixed' ? '固定用时' : `${perRoute} 辆车时`}
      </text>
      <text className="time-tag-minutes" y={33} fill={palette.ink}>
        {minutes}<tspan className="time-tag-unit"> 分钟</tspan>
      </text>
    </g>
  );
};

const ShortcutLabel = ({opacity, active}: {opacity: number; active: boolean}) => (
  <g transform="translate(501 350)" opacity={opacity}>
    <path d="M -29 0 H 0" stroke={active ? palette.shortcut : palette.line} strokeWidth={2} />
    <rect x={0} y={-26} width={118} height={52} rx={26} fill={active ? '#283B25' : '#172A31'} stroke={active ? '#698140' : '#36535B'} />
    <text x={59} y={12} className="shortcut-label" fill={active ? palette.shortcut : palette.muted}>捷径</text>
  </g>
);

const splitOffsets = [0.07, 0.28, 0.48, 0.69, 0.87];
const shortcutOffsets = [0.03, 0.2, 0.29, 0.4, 0.53, 0.62, 0.71, 0.9];

const FlowDots = ({frame, route, offsets, pace, opacity}: {
  frame: number;
  route: readonly Road[];
  offsets: readonly number[];
  pace: number;
  opacity: number;
}) => (
  <g opacity={opacity}>
    {offsets.map((offset) => {
      const progress = (offset + frame * pace) % 1;
      const {point, tone} = pointOnRoute(route, progress);
      const endFade = Math.min(progress * 26, (1 - progress) * 26, 1);

      return (
        <g key={offset} transform={`translate(${point.x} ${point.y})`} opacity={endFade}>
          <circle r={10.8} fill={palette[tone]} opacity={0.16} />
          <circle r={6.4} fill={palette[tone]} stroke="#13272E" strokeWidth={1.2} />
        </g>
      );
    })}
  </g>
);

const HeroCar = ({frame}: {frame: number}) => {
  const upper = ramp(frame, frames.carLeaves, frames.carAtShortcut);
  const connector = ramp(frame, frames.carAtShortcut, frames.carAfterShortcut);
  const lower = ramp(frame, frames.carAfterShortcut, frames.carHome);
  const point = connector === 0
    ? pointOnRoad(roads.upperFlow, upper)
    : lower === 0
      ? pointOnRoad(roads.shortcut, connector)
      : pointOnRoad(roads.lowerFlow, lower);

  return (
    <>
      {upper > 0 && <ShortcutTrace road={roads.upperFlow} progress={upper} />}
      {connector > 0 && <ShortcutTrace road={roads.shortcut} progress={connector} />}
      {lower > 0 && <ShortcutTrace road={roads.lowerFlow} progress={lower} />}
      <g transform={`translate(${point.x} ${point.y})`}>
        <circle r={28} fill={palette.shortcut} opacity={0.16} />
        <circle r={19} stroke={palette.shortcut} strokeOpacity={0.7} strokeWidth={2.3} />
        <circle r={12.3} fill={palette.shortcut} stroke="#F2FFCF" strokeWidth={2.5} />
        <circle r={4.2} fill="#243527" />
      </g>
    </>
  );
};

const Guides = () => (
  <g fill="none" stroke="#72969A" strokeOpacity={0.38} strokeWidth={2} strokeLinecap="square">
    <path d="M 29 50 V 29 H 50 M 894 29 H 915 V 50 M 29 650 V 671 H 50 M 894 671 H 915 V 650" />
    <path d="M 31 350 H 54 M 890 350 H 913" />
  </g>
);

export const NetworkMap = ({frame}: {frame: number}) => {
  const gridId = useId();
  const opening = frame < frames.before;
  const singleCar = frame >= frames.singleCar;
  const before = !opening && !singleCar;
  const fixedFocus = before && frame >= frames.fixed && frame < frames.flow;
  const flowFocus = before && frame >= frames.flow && frame < frames.sum;
  const fixedVisible = before && frame >= frames.fixed;
  const flowVisible = before && frame >= frames.flow;
  const shortcutStart = singleCar ? frames.singleCar - 2 : frames.lightShortcut;
  const shortcutProgress = reveal(frame, shortcutStart, shortcutStart + 16);
  const shortcutVisible = singleCar || (opening && frame >= frames.lightShortcut);
  const trafficShift = opening ? ramp(frame, frames.timerJump, frames.timerJump + 12) : 0;

  const routeOpacity = (road: Road) => {
    if (singleCar) return road.tone === 'flow' ? 0.92 : 0.26;
    if (fixedFocus) return road.tone === 'fixed' ? 1 : 0.51;
    if (flowFocus) return road.tone === 'flow' ? 1 : 0.66;
    return 1;
  };

  return (
    <svg
      className="network"
      viewBox="0 0 944 700"
      style={layout.map}
      aria-label="上方与下方两条通勤路线的模拟路网"
    >
      <defs>
        <pattern id={gridId} width={38} height={38} patternUnits="userSpaceOnUse" x={16} y={8}>
          <path d="M 38 0 H 0 V 38" fill="none" stroke="#8FB7BA" strokeOpacity={0.135} strokeWidth={1} />
        </pattern>
      </defs>
      <rect x={1} y={1} width={942} height={698} rx={32} fill={`url(#${gridId})`} />
      <Guides />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {([...upperRoute, ...lowerRoute]).map((road) => (
          <RoadStroke key={road.d} road={road} opacity={routeOpacity(road)} />
        ))}
        {(opening || singleCar) && (
          <path
            d={roads.shortcut.d}
            stroke={shortcutVisible ? palette.shortcut : '#53787D'}
            strokeWidth={4}
            strokeDasharray="4 14"
            strokeOpacity={shortcutVisible ? 0.6 : 0.68}
          />
        )}
        {shortcutVisible && <ShortcutTrace road={roads.shortcut} progress={shortcutProgress} />}
        <Junction y={155} active={shortcutVisible} />
        <Junction y={545} active={shortcutProgress > 0.95 && shortcutVisible} />

        {!singleCar && (
          <>
            <FlowDots frame={frame} route={upperRoute} offsets={splitOffsets} pace={0.0070} opacity={0.94 * (1 - trafficShift)} />
            <FlowDots frame={frame} route={lowerRoute} offsets={splitOffsets} pace={0.0068} opacity={0.94 * (1 - trafficShift)} />
            {trafficShift > 0 && (
              <FlowDots frame={frame} route={shortcutRoute} offsets={shortcutOffsets} pace={0.00235} opacity={trafficShift} />
            )}
          </>
        )}
        {singleCar && <HeroCar frame={frame} />}
        <Terminal x={107} />
        <Terminal x={837} home />
        {singleCar && (frame < frames.carLeaves + 2 || frame >= frames.carHome) && (
          <circle
            cx={frame >= frames.carHome ? 837 : 107}
            cy={350}
            r={30}
            stroke={palette.shortcut}
            strokeWidth={4}
          />
        )}
        {(opening || singleCar) && <ShortcutLabel opacity={1} active={shortcutVisible} />}
      </g>
      {opening && (
        <>
          <RouteCount top label="上方路线" count={false} />
          <RouteCount top={false} label="下方路线" count={false} />
        </>
      )}
      {before && (
        <>
          <RouteCount top label={`${perRoute} 辆`} count />
          <RouteCount top={false} label={`${perRoute} 辆`} count />
        </>
      )}
      {fixedVisible && (
        <>
          <TimeTag x={665} top kind="fixed" opacity={(flowFocus ? 0.82 : 1) * (0.78 + 0.22 * reveal(frame, frames.fixed, frames.fixed + 7))} />
          <TimeTag x={279} top={false} kind="fixed" opacity={(flowFocus ? 0.82 : 1) * (0.78 + 0.22 * reveal(frame, frames.fixed, frames.fixed + 7))} />
        </>
      )}
      {flowVisible && (
        <>
          <TimeTag x={279} top kind="flow" opacity={0.78 + 0.22 * reveal(frame, frames.flow, frames.flow + 7)} />
          <TimeTag x={665} top={false} kind="flow" opacity={0.78 + 0.22 * reveal(frame, frames.flow, frames.flow + 7)} />
        </>
      )}
    </svg>
  );
};
