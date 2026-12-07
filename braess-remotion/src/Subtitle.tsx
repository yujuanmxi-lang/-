import {layout, palette, typography} from './theme';
import type {Caption} from './timeline';

export const Subtitle = ({caption, rule = palette.flow}: {
  caption: Caption;
  rule?: string;
}) => (
  <div
    className="subtitle"
    style={{
      left: layout.inset,
      right: layout.inset,
      top: layout.subtitleTop,
      fontSize: typography.subtitle.size,
      fontWeight: typography.subtitle.weight,
      lineHeight: typography.subtitle.lineHeight,
      letterSpacing: typography.subtitle.letterSpacing,
    }}
  >
    <div className="subtitle-rule" style={{background: rule}} />
    {caption.map((line, lineIndex) => (
      <div key={lineIndex} className="subtitle-line">
        {line.map((part, partIndex) =>
          typeof part === 'string'
            ? part
            : <span key={partIndex} style={{color: palette[part.tone]}}>{part.text}</span>,
        )}
      </div>
    ))}
  </div>
);
