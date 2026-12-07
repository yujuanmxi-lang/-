import type {CSSProperties} from 'react';

export const video = {
  id: 'BraessParadoxPilot',
  width: 1080,
  height: 1920,
  fps: 30,
  seconds: 15,
};

export const palette = {
  background: '#0B151B',
  panel: '#112229',
  ink: '#F2F7F3',
  muted: '#A7BCC0',
  line: '#36535B',
  flow: '#73E7DA',
  fixed: '#BDC8D6',
  shortcut: '#D8FA78',
  delay: '#FFAD91',
};

export const typography = {
  family: '"Geist Variable", "Noto Sans SC Variable", sans-serif',
  cjk: 'Noto Sans SC Variable',
  numbers: 'Geist Variable',
  subtitle: {
    size: 69,
    weight: 710,
    lineHeight: 1.24,
    letterSpacing: '-0.03em',
  },
};

export const layout = {
  inset: 74,
  map: {left: 68, top: 619, width: 944, height: 700},
  subtitleTop: 1402,
};

export const themeVariables = {
  '--background': palette.background,
  '--panel': palette.panel,
  '--ink': palette.ink,
  '--muted': palette.muted,
  '--line': palette.line,
  '--flow': palette.flow,
  '--fixed': palette.fixed,
  '--shortcut': palette.shortcut,
  '--delay': palette.delay,
  '--font-family': typography.family,
} as CSSProperties;
