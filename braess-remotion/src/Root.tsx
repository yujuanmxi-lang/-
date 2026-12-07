import {Composition} from 'remotion';
import {BraessPilot} from './BraessPilot';
import {video} from './theme';

export const Root = () => (
  <Composition
    id={video.id}
    component={BraessPilot}
    width={video.width}
    height={video.height}
    fps={video.fps}
    durationInFrames={video.seconds * video.fps}
  />
);
