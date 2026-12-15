import {loadFont as loadBungee} from '@remotion/google-fonts/Bungee';
import {loadFont as loadSilkscreen} from '@remotion/google-fonts/Silkscreen';

const bungee = loadBungee('normal', {
  weights: ['400'],
  subsets: ['latin'],
});

const silkscreen = loadSilkscreen('normal', {
  weights: ['400', '700'],
  subsets: ['latin'],
});

export const DISPLAY_FONT = `${bungee.fontFamily}, Impact, "Arial Black", sans-serif`;
export const PIXEL_FONT = `${silkscreen.fontFamily}, "Courier New", monospace`;
