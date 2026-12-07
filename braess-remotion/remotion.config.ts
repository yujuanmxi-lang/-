import {Config} from '@remotion/cli/config';

Config.setEntryPoint('./src/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(93);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setMuted(true);
