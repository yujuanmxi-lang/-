import {Easing, interpolate} from 'remotion';

export const traffic = {
  cars: 100,
  fixedMinutes: 45,
  minutesPerCar: 0.4,
  shortcutMinutes: 0,
};

export const perRoute = traffic.cars / 2;
export const flowMinutes = perRoute * traffic.minutesPerCar;
export const originalMinutes = traffic.fixedMinutes + flowMinutes;
export const shortcutTripMinutes =
  2 * traffic.cars * traffic.minutesPerCar + traffic.shortcutMinutes;
export const delayMinutes = shortcutTripMinutes - originalMinutes;

export const frames = {
  lightShortcut: 16,
  timerJump: 29,
  before: 90,
  fixed: 155,
  flow: 216,
  sum: 283,
  singleCar: 360,
  carLeaves: 362,
  carAtShortcut: 388,
  carAfterShortcut: 409,
  carHome: 435,
};

export type Tone = 'flow' | 'fixed' | 'shortcut' | 'delay';
export type Caption = readonly (readonly (string | {text: string; tone: Tone})[])[];

type Beat = {
  from: number;
  caption: Caption;
};

const beats: readonly Beat[] = [
  {
    from: 0,
    caption: [
      ['你家门口多了一条捷径，'],
      ['为什么回家反而'],
      ['慢了 ', {text: `${delayMinutes} 分钟`, tone: 'delay'}, '？'],
    ],
  },
  {
    from: frames.before,
    caption: [
      ['修路前，', {text: `${traffic.cars} 辆车`, tone: 'flow'}, '出发。'],
      ['上下两条路，各走 ', {text: `${perRoute} 辆`, tone: 'flow'}, '。'],
    ],
  },
  {
    from: frames.fixed,
    caption: [
      ['每条路线都有一段'],
      ['固定要走 ', {text: `${traffic.fixedMinutes} 分钟`, tone: 'fixed'}, '。'],
    ],
  },
  {
    from: frames.flow,
    caption: [
      ['另一段路有 ', {text: `${perRoute} 辆车`, tone: 'flow'}, '时，'],
      ['要 ', {text: `${flowMinutes} 分钟`, tone: 'flow'}, '。'],
    ],
  },
  {
    from: frames.sum,
    caption: [
      ['所以两条路线'],
      ['走一趟都是 ', {text: `${originalMinutes} 分钟`, tone: 'shortcut'}, '。'],
    ],
  },
  {
    from: frames.singleCar,
    caption: [
      ['现在，一辆车走', {text: '捷径', tone: 'shortcut'}, '，'],
      ['把分属两条路线的'],
      [{text: '两段快路', tone: 'shortcut'}, '连起来。'],
    ],
  },
];

export const beatAt = (frame: number) =>
  beats.findLast((beat) => frame >= beat.from) ?? beats[0];

export const captionCharacters = beats.flatMap(({caption}) =>
  caption.flatMap((line) => line.map((part) => (typeof part === 'string' ? part : part.text))),
).join('');

export const ramp = (frame: number, start: number, end: number) =>
  interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

export const reveal = (frame: number, start: number, end: number) =>
  Easing.out(Easing.cubic)(ramp(frame, start, end));
