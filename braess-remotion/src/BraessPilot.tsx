import {useEffect, useState} from 'react';
import {AbsoluteFill, useCurrentFrame, useDelayRender} from 'remotion';
import '@fontsource-variable/geist';
import '@fontsource-variable/noto-sans-sc';
import {NetworkMap} from './NetworkMap';
import {Subtitle} from './Subtitle';
import {layout, palette, themeVariables, typography} from './theme';
import {
  beatAt,
  captionCharacters,
  delayMinutes,
  flowMinutes,
  frames,
  originalMinutes,
  reveal,
  shortcutTripMinutes,
  traffic,
} from './timeline';
import './styles.css';

const chineseText = captionCharacters +
  '多修一条路为什么反而更堵模拟路网通勤用时修路以前车辆总数' +
  '每条路线用时捷径开通这辆车的路线分分钟辆上方路线下方路线快路起点家固定用时';

const usePilotFonts = () => {
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [handle] = useState(() => delayRender('载入试片字体'));

  useEffect(() => {
    const loadFonts = async () => {
      await Promise.all([
        document.fonts.load(`710 69px "${typography.cjk}"`, chineseText),
        document.fonts.load(`700 112px "${typography.numbers}"`, '0123456789+→='),
      ]);
      await document.fonts.ready;
      continueRender(handle);
    };

    loadFonts().catch(cancelRender);
  }, [handle, continueRender, cancelRender]);
};

const Masthead = () => (
  <div className="masthead" style={{left: layout.inset, right: layout.inset}}>
    <div className="route-mark" aria-hidden>
      <svg viewBox="0 0 48 48" width={39} height={39} fill="none">
        <path d="M 5 24 L 17 12 H 30 L 43 24 L 30 36 H 17 Z" stroke={palette.flow} strokeWidth={2.8} strokeLinejoin="round" />
        <path d="M 24 12 V 36" stroke={palette.shortcut} strokeWidth={2.8} strokeLinecap="round" />
        <circle cx={5} cy={24} r={3} fill={palette.flow} />
        <circle cx={43} cy={24} r={3} fill={palette.flow} />
      </svg>
    </div>
    <div className="simulation-tag">
      <span aria-hidden />
      模拟路网
    </div>
  </div>
);

const Timer = ({frame}: {frame: number}) => {
  const delayed = frame >= frames.timerJump;
  const settle = reveal(frame, frames.timerJump, frames.timerJump + 11);

  return (
    <div className="metric" aria-label={`通勤用时 ${delayed ? shortcutTripMinutes : originalMinutes} 分钟`}>
      <div className="metric-label">通勤用时</div>
      <div className="stat-line">
        <div
          className={`stat-number ${delayed ? 'is-delayed' : ''}`}
          style={{transform: delayed ? `translateY(${(1 - settle) * -5}px)` : undefined}}
        >
          {delayed ? shortcutTripMinutes : originalMinutes}
        </div>
        <div className="stat-unit">分钟</div>
        {delayed && (
          <div className="delta" style={{opacity: 0.7 + 0.3 * settle}}>
            +{delayMinutes} 分钟
          </div>
        )}
      </div>
    </div>
  );
};

const BeforeMetrics = ({frame}: {frame: number}) => {
  if (frame < frames.fixed) {
    return (
      <div className="metric">
        <div className="metric-label">车辆总数</div>
        <div className="stat-line">
          <div className="stat-number is-flow">{traffic.cars}</div>
          <div className="stat-unit">辆</div>
        </div>
      </div>
    );
  }

  return (
    <div className="metric">
      <div className="metric-label">每条路线用时</div>
      <div className="stat-line equation">
        <span className="stat-number is-fixed">{traffic.fixedMinutes}</span>
        {frame >= frames.flow && (
          <>
            <span className="operation">+</span>
            <span className="stat-number is-flow">{flowMinutes}</span>
          </>
        )}
        {frame >= frames.sum && (
          <>
            <span className="operation">=</span>
            <span className="stat-number is-shortcut">{originalMinutes}</span>
          </>
        )}
        <span className="stat-unit">分钟</span>
      </div>
    </div>
  );
};

const routeSteps = [
  {label: '上方快路', from: frames.singleCar},
  {label: '捷径', from: frames.carAtShortcut},
  {label: '下方快路', from: frames.carAfterShortcut},
];

const CarMetrics = ({frame}: {frame: number}) => (
  <div className="metric">
    <div className="metric-label">这辆车的路线</div>
    <div className="route-steps">
      {routeSteps.map(({label, from}, index) => (
        <div key={label} className="route-step-group">
          {index > 0 && <span className="step-arrow" aria-hidden>→</span>}
          <span className={`route-step ${frame >= from ? 'step-traced' : ''}`}>{label}</span>
        </div>
      ))}
    </div>
  </div>
);

export const BraessPilot = () => {
  const frame = useCurrentFrame();
  const opening = frame < frames.before;
  const singleCar = frame >= frames.singleCar;
  const {caption} = beatAt(frame);

  usePilotFonts();

  return (
    <AbsoluteFill className="pilot" style={themeVariables} lang="zh-CN">
      <Masthead />
      <header className="story-header" style={{left: layout.inset, right: layout.inset}}>
        {opening ? (
          <h1 className="story-title">
            <span>多修一条路，</span>
            <span>为什么反而<span className="is-delayed">更堵</span>？</span>
          </h1>
        ) : (
          <h1 className="story-title">{singleCar ? '捷径开通' : '修路以前'}</h1>
        )}
      </header>
      <div className="metrics-zone" style={{left: layout.inset, right: layout.inset}}>
        {opening ? <Timer frame={frame} /> : singleCar ? <CarMetrics frame={frame} /> : <BeforeMetrics frame={frame} />}
      </div>
      <NetworkMap frame={frame} />
      <Subtitle caption={caption} rule={singleCar ? palette.shortcut : palette.flow} />
    </AbsoluteFill>
  );
};
