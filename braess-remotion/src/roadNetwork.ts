import {getLength, getPointAtLength, getTangentAtLength} from '@remotion/paths';
import type {Tone} from './timeline';

const road = (d: string, tone: Tone) => ({d, tone, length: getLength(d)});

export const roads = {
  upperFlow: road('M 107 350 L 294 180 Q 322 155 359 155 H 472', 'flow'),
  upperFixed: road('M 472 155 H 585 Q 622 155 650 180 L 837 350', 'fixed'),
  lowerFixed: road('M 107 350 L 294 520 Q 322 545 359 545 H 472', 'fixed'),
  lowerFlow: road('M 472 545 H 585 Q 622 545 650 520 L 837 350', 'flow'),
  shortcut: road('M 472 155 V 545', 'shortcut'),
};

export type Road = (typeof roads)[keyof typeof roads];

export const upperRoute = [roads.upperFlow, roads.upperFixed];
export const lowerRoute = [roads.lowerFixed, roads.lowerFlow];
export const shortcutRoute = [roads.upperFlow, roads.shortcut, roads.lowerFlow];

export const pointOnRoad = (segment: Road, progress: number) => {
  const point = getPointAtLength(segment.d, segment.length * progress);

  if (!point) throw new Error(`Invalid road path: ${segment.d}`);

  return point;
};

export const arrowOnRoad = (segment: Road) => {
  const progress = 0.55;
  const point = pointOnRoad(segment, progress);
  const tangent = getTangentAtLength(segment.d, segment.length * progress);

  if (!tangent) throw new Error(`Invalid road tangent: ${segment.d}`);

  return {point, angle: (Math.atan2(tangent.y, tangent.x) * 180) / Math.PI};
};

export const pointOnRoute = (route: readonly Road[], progress: number) => {
  const length = route.reduce((sum, segment) => sum + segment.length, 0);
  let distance = length * progress;

  for (const segment of route) {
    if (distance <= segment.length) {
      return {point: pointOnRoad(segment, distance / segment.length), tone: segment.tone};
    }
    distance -= segment.length;
  }

  const last = route[route.length - 1];
  return {point: pointOnRoad(last, 1), tone: last.tone};
};
