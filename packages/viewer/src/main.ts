import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import {
  SEASONS,
  SEASON_LABELS,
  countTriangles,
  mergeAsset,
  resolveParams,
  toZoneMaterials,
  type AnyParamValues,
  type AssetModule,
  type Kit,
  type ParamDef,
  type Season,
} from '@polysino/core';
import { assets } from '@polysino/assets';
import { buildKit, kits } from '@polysino/assets/kits';

type Lang = 'zh' | 'en';
const UI: Record<string, Record<Lang, string>> = {
  tagline: { zh: '中国各民族器物的参数化低多边形模型', en: 'Parametric low-poly models of China’s ethnic heritage' },
  globalSeason: { zh: '全局季节', en: 'Season' },
  scenes: { zh: '场景', en: 'Scenes' },
  assets: { zh: '资产', en: 'Assets' },
  presets: { zh: '配色方案', en: 'Presets' },
  params: { zh: '参数', en: 'Parameters' },
  export: { zh: '导出', en: 'Export' },
  merge: { zh: '合并为单个网格（1 次 draw call）', en: 'Merge into one mesh (1 draw call)' },
  exportGlb: { zh: 'GLB（顶点色）', en: 'GLB (vertex colors)' },
  exportZones: { zh: 'GLB（分区材质，给 Unity/Unreal）', en: 'GLB (zone materials, for Unity/Unreal)' },
  triangles: { zh: '三角面', en: 'triangles' },
  parts: { zh: '部件', en: 'parts' },
  drawCalls: { zh: 'draw call', en: 'draw calls' },
  sacred: { zh: '神圣之物', en: 'Sacred' },
};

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

let lang: Lang = store.get('polysino.lang') === 'en' ? 'en' : 'zh';
let season: Season = (SEASONS as readonly string[]).includes(store.get('polysino.season') ?? '')
  ? (store.get('polysino.season') as Season)
  : 'summer';
type Selection = { kind: 'asset'; asset: AssetModule } | { kind: 'kit'; kit: Kit };
let current: Selection = { kind: 'asset', asset: assets[0]! };
let values: AnyParamValues = {};
let model: THREE.Object3D | undefined;

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;

// --- scene -----------------------------------------------------------------
const stage = $('#stage');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
stage.append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 500);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const hemi = new THREE.HemisphereLight('#fff6e8', '#8a7a62', 1.6);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1d6', 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun, sun.target);
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(3, 48),
  new THREE.MeshStandardMaterial({ color: '#d9ccb4', roughness: 1 }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.002;
ground.receiveShadow = true;
scene.add(ground);

const SKY: Record<Season, string> = { spring: '#e4e8dc', summer: '#dfe8ee', autumn: '#ece2d0', winter: '#e6ebf0' };

function resize() {
  const { clientWidth: w, clientHeight: h } = stage;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);

function frame(target: THREE.Object3D) {
  const box = new THREE.Box3().setFromObject(target);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const span = Math.max(size.x, size.y, size.z);
  const dist = current.kind === 'kit' ? span * 0.75 : span * 2.2;
  ground.visible = current.kind === 'asset';
  ground.scale.setScalar(Math.max(1, Math.max(size.x, size.z) * 0.9));
  controls.target.copy(current.kind === 'kit' ? new THREE.Vector3(0, 1, 0) : center);
  camera.position.set(controls.target.x + dist * 0.55, controls.target.y + dist * 0.3, controls.target.z + dist * 0.85);
  sun.position.set(center.x + span * 0.4, span * 0.8, center.z + span * 0.6);
  sun.target.position.copy(center);
  const s = span * 0.7;
  sun.shadow.camera.left = sun.shadow.camera.bottom = -s;
  sun.shadow.camera.right = sun.shadow.camera.top = s;
  sun.shadow.camera.far = span * 3;
  sun.shadow.camera.updateProjectionMatrix();
}

renderer.setAnimationLoop(() => {
  controls.update();
  renderer.render(scene, camera);
});

// --- model -----------------------------------------------------------------
const merged = $<HTMLInputElement>('#merge');

function buildCurrent(): THREE.Group {
  return current.kind === 'kit' ? buildKit(current.kit, { season }) : current.asset.createAsset(values);
}

function build(reframe = false) {
  if (model) {
    scene.remove(model);
    model.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
  }
  scene.background = new THREE.Color(SKY[season]);
  const group = buildCurrent();
  model = merged.checked && current.kind === 'asset' ? mergeAsset(group) : group;
  model.traverse((o) => {
    o.castShadow = true;
    o.receiveShadow = true;
  });
  scene.add(model);
  if (reframe) frame(model);
  let meshes = 0;
  let parts = 0;
  model.traverse((o) => (o as THREE.Mesh).isMesh && meshes++);
  group.traverse((o) => (o as THREE.Mesh).isMesh && parts++);
  $('#stats').textContent =
    `${countTriangles(model)} ${UI.triangles![lang]} · ${parts} ${UI.parts![lang]} · ${meshes} ${UI.drawCalls![lang]}`;
}
merged.addEventListener('change', () => build());

function setSeason(s: Season, rebuild = true) {
  season = s;
  store.set('polysino.season', s);
  $<HTMLSelectElement>('#season').value = s;
  if (current.kind === 'asset' && 'season' in current.asset.params) {
    values.season = s;
    const sel = document.querySelector<HTMLSelectElement>('#p-season');
    if (sel) sel.value = s;
  }
  if (rebuild) build();
}

// --- UI ----------------------------------------------------------------------
function field(key: string, def: ParamDef): HTMLElement {
  const wrap = document.createElement('div');
  wrap.className = 'field';
  const label = document.createElement('label');
  label.htmlFor = `p-${key}`;
  label.textContent = def.label[lang];
  const hint = document.createElement('div');
  hint.className = 'hint';
  hint.textContent = def.describe[lang];
  const set = (v: string | number | boolean) => {
    values[key] = v;
    if (key === 'season') setSeason(v as Season, false);
    build();
  };
  let input: HTMLInputElement | HTMLSelectElement;
  if (def.type === 'choice') {
    const select = document.createElement('select');
    for (const o of def.options) select.add(new Option(def.optionLabels?.[o]?.[lang] ?? o, o));
    select.value = String(values[key]);
    select.addEventListener('change', () => set(select.value));
    input = select;
  } else {
    const el = document.createElement('input');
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
      const digits = Number.isInteger(def.step ?? 0.5) ? 0 : 2;
      const show = () => (out.textContent = `${Number(el.value).toFixed(digits)}${def.unit ?? ''}`);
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

function note(text: string, cls = 'note'): HTMLElement {
  const p = document.createElement('p');
  p.className = cls;
  p.textContent = text;
  return p;
}

function renderPanel() {
  const info = $('#asset-info');
  info.innerHTML = '';
  const title = document.createElement('p');
  title.className = 'title';
  const presetSection = $('#preset-section');
  const paramSection = $('#param-section');

  if (current.kind === 'kit') {
    const k = current.kit;
    title.textContent = k.name[lang];
    info.append(title, note(k.summary[lang], ''));
    if (k.notes) info.append(note(k.notes[lang]));
    presetSection.hidden = true;
    paramSection.hidden = true;
    return;
  }

  presetSection.hidden = false;
  paramSection.hidden = false;
  const a = current.asset;
  const m = a.meta;
  title.textContent = m.name[lang];
  const nat = document.createElement('p');
  nat.className = 'native';
  nat.textContent = [m.nativeName?.script, m.nativeName?.latin, m.nativeName?.cyrillic].filter(Boolean).join(' · ');
  info.append(title, nat, note(m.summary[lang], ''));
  if (m.etiquette) {
    info.append(note(`${m.sacred ? `${UI.sacred![lang]} · ` : ''}${m.etiquette[lang]}`, m.sacred ? 'note sacred' : 'note'));
  }

  const presets = $('#presets');
  presets.innerHTML = '';
  for (const [name, preset] of Object.entries(a.presets)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = name;
    btn.addEventListener('click', () => {
      values = { ...resolveParams(a.params, { ...preset, ...('season' in a.params ? { season } : {}) }) };
      renderPanel();
      build();
    });
    presets.append(btn);
  }

  const form = $('#params');
  form.innerHTML = '';
  const entries = Object.entries(a.params);
  for (const [key, def] of [...entries.filter(([, d]) => d.type !== 'color'), ...entries.filter(([, d]) => d.type === 'color')]) {
    form.append(field(key, def));
  }
}

function listButton(label: string, sub: string, active: boolean, onClick: () => void): HTMLLIElement {
  const li = document.createElement('li');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.setAttribute('aria-current', String(active));
  btn.textContent = label;
  const small = document.createElement('small');
  small.textContent = sub;
  btn.append(small);
  btn.addEventListener('click', onClick);
  li.append(btn);
  return li;
}

function renderLibrary() {
  const kitList = $('#kit-list');
  kitList.innerHTML = '';
  for (const k of kits) {
    const active = current.kind === 'kit' && current.kit === k;
    kitList.append(listButton(k.name[lang], `${k.placements.length} ${UI.assets![lang]}`, active, () => select({ kind: 'kit', kit: k })));
  }
  const list = $('#asset-list');
  list.innerHTML = '';
  for (const a of assets) {
    const active = current.kind === 'asset' && current.asset === a;
    list.append(listButton(a.meta.name[lang], a.meta.nativeName?.latin ?? a.meta.id, active, () => select({ kind: 'asset', asset: a })));
  }
  const seasonSelect = $<HTMLSelectElement>('#season');
  seasonSelect.innerHTML = '';
  for (const s of SEASONS) seasonSelect.add(new Option(SEASON_LABELS[s][lang], s));
  seasonSelect.value = season;
}

function renderText() {
  document.documentElement.lang = lang;
  $('#lang').textContent = lang === 'zh' ? 'EN' : '中文';
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = UI[el.dataset.i18n!]?.[lang] ?? '';
  });
  renderLibrary();
  renderPanel();
}

function select(sel: Selection) {
  current = sel;
  if (sel.kind === 'asset') {
    values = { ...resolveParams(sel.asset.params) };
    if ('season' in sel.asset.params) values.season = season;
  }
  const id = sel.kind === 'kit' ? `kit/${sel.kit.id}` : sel.asset.meta.id;
  if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
  renderText();
  build(true);
}

$('#lang').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  store.set('polysino.lang', lang);
  renderText();
  build();
});
$<HTMLSelectElement>('#season').addEventListener('change', (e) => setSeason((e.target as HTMLSelectElement).value as Season));

// --- export ------------------------------------------------------------------
async function exportGlb(zones: boolean) {
  const group = buildCurrent();
  const root = zones && current.kind === 'asset' ? toZoneMaterials(group) : merged.checked && current.kind === 'asset' ? mergeAsset(group) : group;
  const data = (await new GLTFExporter().parseAsync(root, { binary: true })) as ArrayBuffer;
  const url = URL.createObjectURL(new Blob([data], { type: 'model/gltf-binary' }));
  const a = document.createElement('a');
  a.href = url;
  const id = current.kind === 'kit' ? current.kit.id : current.asset.meta.id;
  a.download = `${id}-${season}${zones ? '-zones' : ''}.glb`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$('#export-glb').addEventListener('click', () => exportGlb(false));
$('#export-zones').addEventListener('click', () => exportGlb(true));

function fromHash(): Selection | undefined {
  const h = location.hash.slice(1);
  if (h.startsWith('kit/')) {
    const kit = kits.find((k) => k.id === h.slice(4));
    return kit && { kind: 'kit', kit };
  }
  const asset = assets.find((a) => a.meta.id === h);
  return asset && { kind: 'asset', asset };
}
window.addEventListener('hashchange', () => {
  const s = fromHash();
  if (s) select(s);
});
select(fromHash() ?? current);
