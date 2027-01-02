import { countTriangles, decodeLink, decodeParams, encodeLink, mergeAsset, resolveParams, toZoneMaterials, type AnyParamValues, type ParamDef } from '@polysino/core';
import { ethnicGroups } from '@polysino/assets/groups.ts';
import { categories, matches, type Listing } from '@polysino/assets/search.ts';
import { shortName } from './catalog.ts';
import { icon } from './icons.ts';
import { collection, load } from './objects.ts';
import { pageTitle } from './pages.ts';
import { drawPoster, POSTER } from './poster.ts';
import { createStudio, previewQueue } from './studio.ts';
import { UI } from './ui.ts';

type Lang = 'zh' | 'en';
const store = {
  get: (k: string) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage unavailable: settings just won't persist */
    }
  },
};

// Chosen by the short script in index.html, before the first paint.
let lang: Lang = document.documentElement.dataset.lang === 'zh' ? 'zh' : 'en';
const $ = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel)!;
const t = (key: string) => UI[key]![lang];
const merged = $<HTMLInputElement>('#merge');
const stage = $('#stage');
const shelf = $('#shelf');
const editor = $('#editor');
const library = $<HTMLDialogElement>('#library');
const search = $<HTMLInputElement>('#search');
const groupFilter = $<HTMLSelectElement>('#groups');
const categoryFilter = $<HTMLSelectElement>('#categories');
// The site may live in a subfolder: this script is always one folder below its
// root. (Spelled so that the bundler does not take the folder for an asset.)
const root = new URL('../', String(import.meta.url)).href;
/** The object and the settings (still as text) named in the address bar, unless it is the home page. */
function linked() {
  const address = location.href.startsWith(root) ? location.href.slice(root.length) : location.hash;
  for (const text of [address, address.replace(/#.*/s, '')]) {
    const { id, query } = decodeLink(text);
    const item = collection.find(a => a.meta.id === id);
    if (item) return { item, query };
  }
  return undefined;
}
const pageOf = (a: Listing) => root + encodeLink(a.meta.id, {}, {}, lang);
const currentPage = () => root + encodeLink(current.meta.id, current.params, values, lang);
// The address changes from here on: pin the icon, whose path is relative to it.
const favicon = $<HTMLLinkElement>('link[rel=icon]');
favicon.href = String(favicon.href);
const start = linked();
/** The visitor's latest choice. Its code may still be on the way, while `current` is on show. */
let picked = start?.item ?? collection[0]!;
let current = await load(picked).catch((error: unknown) => {
  stage.textContent = t('notLoaded');
  throw error;
});
let values: AnyParamValues = {};
const repo = 'https://github.com/wk448378469/Polysino/';
let studio: ReturnType<typeof createStudio> | undefined;
const thumbnail = previewQueue(load);
const tiles = new Map<Listing, HTMLAnchorElement>();
const catalog = new Map<Listing, HTMLAnchorElement>();
let focused = false;
try {
  studio = createStudio(stage, () => rotate(false));
} catch (error) {
  console.warn('3D preview unavailable', error);
  $('#tools').hidden = $('.gesture').hidden = true;
}

function rotate(active: boolean) {
  studio?.rotate(active);
  $('#rotate').setAttribute('aria-pressed', String(active));
}
function focusView(active: boolean) {
  if (active) edit(false);
  focused = active;
  document.body.classList.toggle('focused', active);
  const button = $('#focus');
  button.setAttribute('aria-pressed', String(active));
  button.dataset.label = active ? 'leave' : 'focus';
  labelButton(button);
  icon(button, active ? 'shrink' : 'expand');
}
$('#rotate').onclick = () => rotate($('#rotate').getAttribute('aria-pressed') !== 'true');
$('#focus').onclick = () => focusView(!focused);
$('#reset').onclick = () => { rotate(false); studio?.reset(); };

// Keep the address bar in step with the object on show, so it can be shared as
// it stands. Browsers limit how often a page may do this: wait for a pause.
let writing = 0;
function writeLink(delay = 300) {
  clearTimeout(writing);
  const write = () => {
    const page = currentPage();
    if (location.href === page) return;
    history.replaceState(null, '', page);
    // Phones share the canonical address instead of the one in the address bar.
    $<HTMLLinkElement>('link[rel=canonical]').href = page;
  };
  if (delay) writing = window.setTimeout(write, delay);
  else write();
}

// The introductions of all objects are one long text, so they come after the
// first object. The page already holds the one that belongs to it.
const intro = $('#intro');
let labels: typeof import('./labels.ts') | undefined;
let written = intro.textContent !== '' && !start?.query && document.documentElement.lang === lang;
function renderIntro() {
  if (labels) intro.textContent = labels.introduction(current, lang, values);
  intro.style.visibility = labels || written ? '' : 'hidden';
  written = false;
}
import('./labels.ts').then(module => { labels = module; renderIntro(); })
  .catch(() => { /* The story holds the full text. */ });

let visited = Boolean(start);
function build(reset = false) {
  // The home page keeps its address until the visitor picks or changes something.
  if (visited) writeLink(reset ? 0 : 300);
  visited = true;
  const group = current.createAsset(values);
  const parts = group.children.length;
  const model = merged.checked ? mergeAsset(group) : group;
  studio?.show(current.meta.id, model, reset);
  renderIntro();
  $('#model-meta').textContent = [
    parts + ' ' + t('parts'), countTriangles(model) + ' ' + t('triangles'),
  ].join(' · ');
  $('#stats').textContent = [
    shortName(current.meta.name[lang]), countTriangles(model) + ' ' + t('triangles'),
    parts + ' ' + t('parts'), (merged.checked ? 1 : parts) + ' ' + t('drawCalls'),
  ].join(' · ');
}
merged.onchange = () => build();

/** Meters in a readable unit: small objects in cm, sub-centimeter gaps in mm. */
function formatValue(v: number, def: ParamDef & { type: 'range' }): string {
  const step = def.step ?? (def.max - def.min) / 100;
  const [k, unit] = def.unit !== 'm' ? [1, def.unit ?? ''] : def.max < 0.01 ? [1000, 'mm'] : def.max <= 0.5 ? [100, 'cm'] : [1, 'm'];
  const digits = Math.min(2, Math.max(0, Math.ceil(-Math.log10(step * k) - 1e-9)));
  return `${(v * k).toFixed(digits)}${unit ? ` ${unit}` : ''}`;
}

function field(key: string, def: ParamDef): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'field ' + def.type;
  const label = document.createElement('label');
  label.htmlFor = `p-${key}`;
  label.textContent = def.label[lang];
  const hint = document.createElement('div');
  hint.className = 'hint';
  hint.id = 'hint-' + key;
  hint.textContent = def.describe[lang];
  const set = (v: string | number | boolean) => {
    values[key] = v;
    updatePresets();
    build();
  };
  let input: HTMLInputElement | HTMLSelectElement;
  if (def.type === 'choice') {
    const select = document.createElement('select');
    for (const o of def.options) select.add(new Option(def.optionLabels?.[o]?.[lang] ?? o, o));
    select.value = String(values[key]);
    select.setAttribute('aria-describedby', hint.id);
    select.addEventListener('change', () => set(select.value));
    input = select;
  } else {
    const el = document.createElement('input');
    el.setAttribute('aria-describedby', hint.id);
    if (def.type === 'toggle') {
      el.type = 'checkbox';
      el.id = `p-${key}`;
      el.checked = Boolean(values[key]);
      el.addEventListener('change', () => set(el.checked));
      label.prepend(el);
      label.style.justifyContent = 'flex-start';
      wrap.append(label, hint);
      return wrap;
    }
    if (def.type === 'range') {
      el.type = 'range';
      el.min = String(def.min);
      el.max = String(def.max);
      el.step = String(def.step ?? (def.max - def.min) / 100);
      el.value = String(values[key]);
      const out = document.createElement('output');
      const show = () => (out.textContent = formatValue(Number(el.value), def));
      show();
      label.append(out);
      el.addEventListener('input', () => {
        show();
        set(Number(el.value));
      });
    } else {
      el.type = 'color';
      el.value = String(values[key]);
      el.addEventListener('input', () => set(el.value));
    }
    input = el;
  }
  input.id = `p-${key}`;
  wrap.append(label, hint, input);
  return wrap;
}

function edit(active: boolean) {
  editor.hidden = !active;
  $('#caption').hidden = active;
  document.body.classList.toggle('editing', active);
  $('#customize').setAttribute('aria-expanded', String(active));
  if (active) {
    $('.fields').scrollTop = 0;
    $('#done').focus();
  }
}
$('#customize').onclick = () => edit(true);
$('#done').onclick = () => { edit(false); $('#customize').focus(); };
function applyPreset(preset: Partial<AnyParamValues> = {}) {
  values = { ...resolveParams(current.params, preset) };
  renderFields();
  build();
}
$('#defaults').onclick = () => applyPreset();
$('#params').onsubmit = e => e.preventDefault();
function renderFields() {
  const entries = Object.entries(current.params);
  entries.sort((a, b) => Number(a[1].type === 'color') - Number(b[1].type === 'color'));
  $('#params').replaceChildren(...entries.map(([key, def]) => field(key, def)));
  updatePresets();
}
function updatePresets() {
  for (const button of Array.from($('#presets').children)) {
    const p = current.presets[(button as HTMLElement).dataset.name!]!;
    const resolved = resolveParams(current.params, p);
    button.setAttribute('aria-pressed', String(Object.keys(values).every(k => resolved[k] === values[k])));
  }
}
function renderEditor() {
  $('#edit-title').textContent = shortName(current.meta.name[lang]);
  $('#presets').replaceChildren(...Object.entries(current.presets).map(([name, preset]) => {
    const button = document.createElement('button');
    button.dataset.name = name;
    button.textContent = current.presetLabels[name]![lang];
    button.onclick = () => applyPreset(preset);
    return button;
  }));
  renderFields();
}

function labelButton(el: HTMLElement) {
  el.title = t(el.dataset.label!);
  el.setAttribute('aria-label', el.title);
}
function renderCaption() {
  const m = current.meta;
  const title = shortName(m.name[lang]);
  const other = lang === 'zh' ? 'en' : 'zh';
  $('h1').textContent = title;
  $('h1').style.setProperty('--title-chars', String(title.length));
  $('h1').classList.toggle('long', title.length > (lang === 'zh' ? 5 : 15));
  document.title = pageTitle(current, lang);
  $('#people').textContent = m.ethnicGroups.map(g => ethnicGroups[g]![lang]).join(lang === 'zh' ? '、' : ', ');
  $('#category').textContent = categories[m.category][lang];
  $('#translation').textContent = m.name[other];
  $('#translation').lang = other;
  $('#export-note').hidden = !m.sacred;
  $('#export-note').textContent = m.sacred ? m.etiquette![lang] : '';
  stage.setAttribute('aria-label', studio ? title + ' · ' + t('gesture') : t('noWebgl'));
  if (!studio) stage.textContent = t('noWebgl');
}
function renderStory() {
  const m = current.meta;
  $('#story-title').textContent = m.name[lang];
  const native = $('#native');
  native.textContent = m.nativeName ?? '';
  native.hidden = !m.nativeName;
  native.classList.toggle('vertical', /[᠀-᢯]/.test(m.nativeName ?? ''));
  $('#summary').textContent = m.summary[lang];
  $('#etiquette').textContent = m.etiquette?.[lang] ?? '';
  $('#etiquette').hidden = !m.etiquette;
  $('#citations').replaceChildren();
  $('#source').hidden = false;
  const path = m.category + '/' + m.id;
  $<HTMLAnchorElement>('#source').href = repo + 'blob/main/packages/assets/' + path + '/culture.md';
  $<HTMLAnchorElement>('#correct').href = repo + 'issues/new?' + new URLSearchParams({
    template: 'correction.yml', title: shortName(m.name.zh) + ' · ' + shortName(m.name.en), object: m.id,
  });
  const figure = $('figure');
  figure.dataset.asset = path;
  figure.hidden = true;
  $('.reading').scrollTop = 0;
  import('./references.ts').then(r => r.renderReference(path, figure, lang === 'zh'))
    .catch(() => { /* The direct link to the notes is always available. */ });
}

function makeTile(a: Listing, inLibrary: boolean) {
  const tile = document.createElement('a');
  tile.className = 'tile';
  tile.draggable = false;
  const img = document.createElement('img');
  img.alt = '';
  if (studio) thumbnail(img, a);
  else img.hidden = true;
  tile.append(img, document.createElement('span'));
  if (inLibrary) tile.append(document.createElement('small'));
  tile.onclick = e => {
    // Let the browser open a new tab or window when asked to.
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (inLibrary) library.close();
    if (a !== picked) void select(a);
  };
  return tile;
}
function filter() {
  let count = 0;
  for (const [a, tile] of catalog) {
    tile.hidden = !matches(a, search.value, groupFilter.value, categoryFilter.value);
    if (!tile.hidden) count++;
  }
  $('#catalog').scrollTop = 0;
  $('#matches').textContent = count ? total(count) : t('empty');
  for (const item of Array.from($('#category-tabs').children)) {
    const button = item as HTMLButtonElement;
    button.setAttribute('aria-pressed', String(button.dataset.category === categoryFilter.value));
  }
  $('#clear').hidden = !search.value && !groupFilter.value && !categoryFilter.value;
}
function total(count: number) {
  return lang === 'zh' ? count + ' 件' : count + (count === 1 ? ' object' : ' objects');
}
function options(select: HTMLSelectElement, keys: string[], label: (id: string) => string) {
  const saved = select.value;
  select.replaceChildren(new Option(t(select.id), ''), ...keys.map(k => new Option(label(k), k)));
  select.value = saved;
}
function renderCategoryTabs(kinds: string[]) {
  const tabs = $('#category-tabs');
  tabs.replaceChildren(...['', ...kinds].map(category => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.category = category;
    button.setAttribute('aria-controls', 'catalog');
    button.textContent = category ? categories[category as keyof typeof categories][lang] : t('categories');
    button.onclick = () => {
      categoryFilter.value = category;
      filter();
    };
    return button;
  }));
}
// Keep whole tiles in view, including when a language change or an editor
// closing changes the width of the strip.
function sizeShelf() {
  if (!shelf.clientWidth) return;
  const phone = window.innerWidth <= 730 || window.innerHeight >= window.innerWidth;
  const tileWidth = lang === 'zh' ? (phone ? 90 : 132) : (phone ? 130 : 164);
  shelf.style.setProperty('--visible', String(Math.max(1, Math.round(shelf.clientWidth / tileWidth))));
  tiles.get(picked)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });
}
function renderLibrary() {
  search.placeholder = t('search');
  options(groupFilter, Object.keys(ethnicGroups), k => ethnicGroups[k]![lang]);
  const kinds = [...new Set(collection.map(a => a.meta.category))];
  options(categoryFilter, kinds, k => categories[k as typeof kinds[number]][lang]);
  renderCategoryTabs(kinds);
  $('#browse small').textContent = total(collection.length);
  for (const a of collection) {
    for (const tile of [tiles.get(a)!, catalog.get(a)!]) {
      tile.querySelector('span')!.textContent = shortName(a.meta.name[lang]);
      tile.title = a.meta.name[lang];
      tile.href = pageOf(a);
      tile.setAttribute('aria-label', tile.title);
    }
    catalog.get(a)!.querySelector('small')!.textContent = a.meta.ethnicGroups.map(g => ethnicGroups[g]![lang]).join(' · ');
  }
  filter();
  sizeShelf();
}
search.oninput = groupFilter.onchange = categoryFilter.onchange = filter;
$('#clear').onclick = () => {
  search.value = groupFilter.value = categoryFilter.value = '';
  filter();
  search.focus();
};

function renderText() {
  document.documentElement.lang = document.documentElement.dataset.lang = lang;
  $('#lang span').textContent = lang === 'zh' ? 'EN' : '中文';
  $('#lang').title = lang === 'zh' ? 'English' : '切换为中文';
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n!));
  document.querySelectorAll<HTMLElement>('[data-label]').forEach(labelButton);
  renderLibrary();
}
async function select(a: Listing, query = '') {
  picked = a;
  rotate(false);
  for (const map of [tiles, catalog]) {
    for (const [item, tile] of map) tile.setAttribute('aria-current', String(item === a));
  }
  tiles.get(a)!.scrollIntoView({ inline: 'center', block: 'nearest' });
  let asset;
  try {
    asset = await load(a);
  } catch {
    // The site has been updated since this page was opened, or the connection
    // is gone. The object's own page sorts out the first and reports the second.
    if (a === picked) location.assign(pageOf(a) + (query && '?' + query));
    return;
  }
  // Another object may have been picked in the meantime.
  if (a === picked) show(asset, query);
}
function show(asset: typeof current, query = '') {
  current = asset;
  values = { ...resolveParams(asset.params, decodeParams(asset.params, query)) };
  renderCaption();
  renderEditor();
  $('.fields').scrollTop = 0;
  build(true);
}
function step(direction: number) {
  void select(collection[(collection.indexOf(picked) + direction + collection.length) % collection.length]!);
}
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
$('#lang').onclick = () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  store.set('polysino.lang', lang);
  renderText();
  renderCaption();
  renderEditor();
  build();
};
window.addEventListener('hashchange', () => {
  const link = linked();
  if (!link || (link.item.meta.id === current.meta.id
    && encodeLink(current.meta.id, current.params, decodeParams(current.params, link.query), lang) === encodeLink(current.meta.id, current.params, values, lang))) return writeLink(0);
  document.querySelector<HTMLDialogElement>('dialog[open]')?.close();
  void select(link.item, link.query);
});
window.addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === 'Escape') {
    if (focused) focusView(false);
    else if (!editor.hidden) $('#done').click();
  }
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    step(e.key === 'ArrowRight' ? 1 : -1);
    if (shelf.contains(document.activeElement)) tiles.get(picked)!.focus();
  }
});

function saveFile(data: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function exportGlb(zones: boolean) {
  const asset = current;
  const group = asset.createAsset(values);
  const root = zones ? toZoneMaterials(group) : merged.checked ? mergeAsset(group) : group;
  const buttons = [$<HTMLButtonElement>('#export-glb'), $<HTMLButtonElement>('#export-zones')];
  buttons.forEach(b => b.disabled = true);
  $('#status').textContent = t('working');
  try {
    const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
    const data = await new GLTFExporter().parseAsync(root, { binary: true }) as ArrayBuffer;
    saveFile(new Blob([data], { type: 'model/gltf-binary' }), asset.meta.id + (zones ? '-zones' : '') + '.glb');
    $('#status').textContent = '';
  } catch {
    $('#status').textContent = t('failed');
  } finally {
    buttons.forEach(b => b.disabled = false);
  }
}
// The picture is drawn when the dialog opens, so that saving or sending it is
// immediate (phones only allow a share sheet straight after a tap).
let picture: File | undefined;
async function renderShare() {
  writeLink(0);
  const m = current.meta;
  const canvas = $<HTMLCanvasElement>('#poster');
  const save = $<HTMLButtonElement>('#save-image');
  const send = $('#send-image');
  picture = undefined;
  $<HTMLInputElement>('#share-link').value = location.href;
  $('#share-status').textContent = '';
  canvas.hidden = save.hidden = !studio;
  send.hidden = save.disabled = true;
  canvas.setAttribute('aria-label', m.name[lang]);
  if (!studio) return;
  await drawPoster(canvas, {
    title: shortName(m.name[lang]), translation: m.name[lang === 'zh' ? 'en' : 'zh'],
    people: $('#people').textContent!, site: location.host + location.pathname.replace(/\/$/, ''),
  }, use => studio!.snapshot(POSTER.width, POSTER.stage, use));
  const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/png'));
  if (!blob || m !== current.meta) return;
  picture = new File([blob], m.id + '-polysino.png', { type: 'image/png' });
  save.disabled = false;
  send.hidden = !matchMedia('(pointer: coarse)').matches || !navigator.canShare?.({ files: [picture] });
}
$('#copy-link').onclick = async () => {
  const input = $<HTMLInputElement>('#share-link');
  input.select();
  try {
    await navigator.clipboard.writeText(input.value);
    $('#share-status').textContent = t('copied');
  } catch {
    $('#share-status').textContent = t('copyFailed');
  }
};
$('#save-image').onclick = () => { if (picture) saveFile(picture, picture.name); };
$('#send-image').onclick = () => {
  // Closing the share sheet without sending is not an error.
  navigator.share({ files: [picture!], title: document.title, url: location.href }).catch(() => {});
};
$('#export-glb').onclick = () => exportGlb(false);
$('#export-zones').onclick = () => exportGlb(true);
document.querySelectorAll<HTMLElement>('[data-icon]').forEach(el => icon(el, el.dataset.icon!));
document.querySelectorAll<HTMLElement>('[data-modal]').forEach(el => el.onclick = () => {
  const dialog = $<HTMLDialogElement>('#' + el.dataset.modal);
  if (dialog.id === 'story') renderStory();
  dialog.showModal();
  if (dialog.id === 'share') void renderShare();
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector<HTMLButtonElement>('[data-close]')!.onclick = () => dialog.close();
  dialog.onclick = e => {
    const rect = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) dialog.close();
  };
});
for (const a of collection) {
  tiles.set(a, makeTile(a, false));
  catalog.set(a, makeTile(a, true));
}
shelf.append(...tiles.values());
new ResizeObserver(sizeShelf).observe(shelf);
$('#catalog').append(...catalog.values());
renderText();
tiles.get(picked)!.setAttribute('aria-current', 'true');
catalog.get(picked)!.setAttribute('aria-current', 'true');
show(current, start?.query);
