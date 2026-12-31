import { ethnicGroups, getAsset } from '@polysino/assets';
import { shortName } from './catalog.ts';
import landscape from './landscape.svg?url';
import mark from './mark.svg?url';
import { fit, load, SANS, SERIF } from './poster.ts';
import { createStudio } from './studio.ts';

const W = 1200, H = 630, STAGE = 690;

const holder = document.createElement('div');
holder.style.cssText = `position: fixed; left: 0; top: 0; width: ${STAGE}px; height: ${H}px; visibility: hidden`;
document.body.append(holder);
const studio = createStudio(holder, () => {});
const canvas = document.createElement('canvas');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d')!;
const [backdrop, logo] = await Promise.all([load(landscape), load(mark)]);

/** Break a name into lines that fit, at the largest size that needs no more than three. */
function wrap(text: string, width: number) {
  for (let size = 64; ; size -= 2) {
    ctx.font = `650 ${size}px ${SANS}`;
    const lines: string[] = [];
    for (const word of text.split(' ')) {
      const joined = lines.length ? lines.at(-1) + ' ' + word : word;
      if (lines.length && ctx.measureText(joined).width <= width) lines[lines.length - 1] = joined;
      else lines.push(word);
    }
    if (size <= 30 || (lines.length <= 3 && lines.every(line => ctx.measureText(line).width <= width))) return { size, lines };
  }
}

/**
 * The picture shown when a link to the object is posted: both names beside the
 * object. All text is in the bundled fonts, because build servers have no others.
 */
async function drawCard(id: string) {
  const asset = getAsset(id)!;
  const en = shortName(asset.meta.name.en), zh = shortName(asset.meta.name.zh);
  await Promise.all([document.fonts.load("650 60px 'DM Sans'", en), document.fonts.load("600 60px 'Noto Serif SC'", zh)]);
  ctx.fillStyle = '#fcfdfb';
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(backdrop, 0, 0, W, H);
  const veil = ctx.createLinearGradient(STAGE - 60, 0, W, 0);
  veil.addColorStop(0, 'rgba(252,253,251,0)');
  veil.addColorStop(.3, 'rgba(252,253,251,.8)');
  veil.addColorStop(1, 'rgba(252,253,251,.94)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, W, H);
  studio.show(id, asset.createAsset(), true);
  studio.snapshot(STAGE, H, view => ctx.drawImage(view, 0, 0, STAGE, H));

  const x = STAGE + 30, room = W - x - 56;
  ctx.textBaseline = 'alphabetic';
  const { size, lines } = wrap(en, room);
  let y = 262 - (lines.length - 1) * size * .55;
  ctx.fillStyle = '#a75f45';
  ctx.fillRect(x, y - size - 34, 48, 4);
  ctx.fillStyle = '#193638';
  for (const line of lines) {
    ctx.fillText(line, x, y);
    y += size * 1.1;
  }
  y += 72 - size * 1.1;
  fit(ctx, zh, s => `600 ${s}px ${SERIF}`, 44, room);
  ctx.fillStyle = '#314c4b';
  ctx.fillText(zh, x, y);
  const peoples = asset.meta.ethnicGroups.map(g => ethnicGroups[g]!.en).join(' · ');
  fit(ctx, peoples, s => `600 ${s}px ${SANS}`, 28, room);
  ctx.fillStyle = '#22635e';
  ctx.fillText(peoples, x, y + 54);

  ctx.drawImage(logo, x, H - 104, 40, 40);
  ctx.fillStyle = '#193638';
  ctx.font = `750 34px ${SANS}`;
  ctx.fillText('Polysino', x + 54, H - 73);
  return canvas.toDataURL('image/jpeg', .86);
}

declare global {
  interface Window { drawCard: typeof drawCard }
}
window.drawCard = drawCard;
