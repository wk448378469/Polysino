import landscape from './landscape.svg?url';
import mark from './mark.svg?url';

export interface PosterText {
  title: string;
  translation: string;
  people: string;
  site: string;
}

export const POSTER = { width: 1440, height: 1800, stage: 1340 };

export const SERIF = "'Noto Serif SC', 'Songti SC', 'STSong', serif";
export const SANS = "'DM Sans', system-ui, 'PingFang SC', 'Microsoft YaHei', sans-serif";

export async function load(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

/** Largest size at which the text still fits on one line. */
export function fit(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, size: number, width: number) {
  do ctx.font = font(size);
  while (ctx.measureText(text).width > width && (size -= 2) > 20);
}

/** A portrait picture of the current view with the object's name, ready to post. */
export async function drawPoster(canvas: HTMLCanvasElement, text: PosterText, view: (use: (img: HTMLCanvasElement) => void) => void) {
  const { width: w, height: h, stage } = POSTER;
  const [backdrop, logo] = await Promise.all([load(landscape), load(mark),
    document.fonts.load(`600 100px 'Noto Serif SC'`, text.title), document.fonts.load(`600 40px 'DM Sans'`)]);
  const ctx = canvas.getContext('2d')!;
  canvas.width = w;
  canvas.height = h;
  ctx.fillStyle = '#fcfdfb';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(backdrop, 0, 0, w, stage);
  // The object stands in front of the ridges on a soft pool of light, as on the page.
  const glow = ctx.createRadialGradient(w / 2, stage * .52, 0, w / 2, stage * .52, w * .5);
  glow.addColorStop(0, 'rgba(255,255,250,.82)');
  glow.addColorStop(.5, 'rgba(238,245,241,.5)');
  glow.addColorStop(1, 'rgba(228,240,235,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, stage);
  view(img => ctx.drawImage(img, 0, 0, w, stage));

  const x = 96, room = w - 2 * x;
  ctx.fillStyle = '#a75f45';
  ctx.fillRect(x, stage + 58, 64, 5);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#193638';
  const chinese = /\p{Script=Han}/u.test(text.title);
  fit(ctx, text.title, size => chinese ? `600 ${size}px ${SERIF}` : `650 ${size}px ${SANS}`, 104, room);
  ctx.fillText(text.title, x, stage + 178);
  ctx.fillStyle = '#5f716e';
  fit(ctx, text.translation, size => chinese ? `500 ${size}px ${SANS}` : `600 ${size}px ${SERIF}`, 44, room);
  ctx.fillText(text.translation, x, stage + 246);
  ctx.fillStyle = '#22635e';
  fit(ctx, text.people, size => `600 ${size}px ${SANS}`, 34, room);
  ctx.fillText(text.people, x, stage + 304);

  ctx.fillStyle = '#d4e0dc';
  ctx.fillRect(x, h - 118, room, 2);
  ctx.drawImage(logo, x, h - 88, 46, 46);
  ctx.fillStyle = '#193638';
  ctx.font = `750 40px ${SANS}`;
  ctx.fillText('Polysino', x + 62, h - 51);
  ctx.fillStyle = '#5f716e';
  ctx.font = `500 28px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText(text.site, w - x, h - 54);
  ctx.textAlign = 'left';
}
