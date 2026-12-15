import { loadFont as loadSilkscreen } from '@remotion/google-fonts/Silkscreen';
import { loadFont as loadChakraPetch } from '@remotion/google-fonts/ChakraPetch';

const silkscreen = loadSilkscreen('normal', {
  weights: ['400', '700'],
  subsets: ['latin'],
});

const chakraPetch = loadChakraPetch('normal', {
  weights: ['600', '700'],
  subsets: ['latin'],
});

export const PIXEL_FONT = `${silkscreen.fontFamily}, "Courier New", monospace`;
export const UI_FONT = `${chakraPetch.fontFamily}, "Arial Narrow", sans-serif`;
