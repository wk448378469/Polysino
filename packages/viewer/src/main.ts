import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import {
  countTriangles,
  mergeAsset,
  resolveParams,
  toZoneMaterials,
  type AnyParamValues,
  type AssetModule,
  type ParamDef,
} from '@polysino/core';
import { assets, ethnicGroups } from '@polysino/assets';

type Lang = 'zh' | 'en';
const UI: Record<string, Record<Lang, string>> = {
  tagline: { zh: '中国各民族器物的参数化低多边形模型', en: 'Parametric low-poly models of China’s ethnic heritage' },
  title: { zh: 'Polysino · 中国各民族器物的低多边形 3D 模型', en: 'Polysino · Low-poly 3D models of China’s ethnic heritage' },
  license: { zh: '代码 MIT，模型 CC BY 4.0', en: 'Code MIT, models CC BY 4.0' },
  assets: { zh: '资产', en: 'Assets' },
  presets: { zh: '预设', en: 'Presets' },
  params: { zh: '参数', en: 'Parameters' },
  export: { zh: '导出', en: 'Export' },
  merge: { zh: '合并为单个网格（1 次 draw call）', en: 'Merge into one mesh (1 draw call)' },
  exportGlb: { zh: 'GLB（顶点色）', en: 'GLB (vertex colors)' },
  exportZones: { zh: 'GLB（分区材质，给 Unity/Unreal）', en: 'GLB (zone materials, for Unity/Unreal)' },
  triangles: { zh: '三角面', en: 'triangles' },
  parts: { zh: '部件', en: 'parts' },
  drawCalls: { zh: 'draw call', en: 'draw calls' },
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

// A saved choice wins; otherwise Chinese browsers get Chinese, everyone else English.
const savedLang = store.get('polysino.lang');
let lang: Lang =
  savedLang === 'zh' || savedLang === 'en' ? savedLang : navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
let current: AssetModule = assets[0]!;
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
scene.background = new THREE.Color('#e8dfd0');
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
  const dist = span * 2.2;
  ground.scale.setScalar(Math.max(1, Math.max(size.x, size.z) * 0.9));
  controls.target.copy(center);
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

function build(reframe = false) {
  if (model) {
    scene.remove(model);
    model.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
  }
  const group = current.createAsset(values);
  model = merged.checked ? mergeAsset(group) : group;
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

// --- UI ----------------------------------------------------------------------
/** Meters in a readable unit: small objects in cm, sub-centimeter gaps in mm. */
function formatValue(v: number, def: ParamDef & { type: 'range' }): string {
  const step = def.step ?? (def.max - def.min) / 100;
  const [k, unit] = def.unit !== 'm' ? [1, def.unit ?? ''] : def.max < 0.01 ? [1000, 'mm'] : def.max <= 0.5 ? [100, 'cm'] : [1, 'm'];
  const digits = Math.min(2, Math.max(0, Math.ceil(-Math.log10(step * k) - 1e-9)));
  return `${(v * k).toFixed(digits)}${unit ? ` ${unit}` : ''}`;
}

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
  const a = current;
  const m = a.meta;
  title.textContent = m.name[lang];
  const nat = document.createElement('p');
  nat.className = 'native';
  nat.textContent = m.nativeName ?? '';
  nat.hidden = !m.nativeName;
  // Traditional Mongolian runs vertically; other scripts stay horizontal.
  nat.classList.toggle('vertical', /[\u1800-\u18af]/.test(m.nativeName ?? ''));
  info.append(nat, title, note(m.summary[lang], ''));
  if (m.etiquette) {
    info.append(note(m.etiquette[lang], m.sacred ? 'note sacred' : 'note'));
  }

  const presets = $('#presets');
  presets.innerHTML = '';
  for (const [name, preset] of Object.entries(a.presets)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = a.presetLabels[name]![lang];
    btn.addEventListener('click', () => {
      values = { ...resolveParams(a.params, preset) };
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
  const list = $('#asset-list');
  list.innerHTML = '';
  // Group by each asset's first ethnic group, in registry order.
  const groups = new Map<string, AssetModule[]>();
  for (const a of assets) {
    const g = a.meta.ethnicGroups[0] ?? '';
    groups.set(g, [...(groups.get(g) ?? []), a]);
  }
  for (const [g, items] of groups) {
    const head = document.createElement('li');
    head.className = 'group';
    head.textContent = ethnicGroups[g]?.[lang] ?? g;
    list.append(head);
    for (const a of items) {
      list.append(listButton(a.meta.name[lang], a.meta.name[lang === 'zh' ? 'en' : 'zh'], a === current, () => select(a)));
    }
  }
}

function renderText() {
  document.documentElement.lang = lang;
  document.title = UI.title![lang];
  $('#lang').textContent = lang === 'zh' ? 'EN' : '中文';
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    el.textContent = UI[el.dataset.i18n!]?.[lang] ?? '';
  });
  renderLibrary();
  renderPanel();
}

function select(a: AssetModule) {
  current = a;
  values = { ...resolveParams(a.params) };
  if (location.hash !== `#${a.meta.id}`) history.replaceState(null, '', `#${a.meta.id}`);
  renderText();
  build(true);
}

$('#lang').addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  store.set('polysino.lang', lang);
  renderText();
  build();
});

// --- export ------------------------------------------------------------------
async function exportGlb(zones: boolean) {
  const group = current.createAsset(values);
  const root = zones ? toZoneMaterials(group) : merged.checked ? mergeAsset(group) : group;
  const data = (await new GLTFExporter().parseAsync(root, { binary: true })) as ArrayBuffer;
  const url = URL.createObjectURL(new Blob([data], { type: 'model/gltf-binary' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${current.meta.id}${zones ? '-zones' : ''}.glb`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$('#export-glb').addEventListener('click', () => exportGlb(false));
$('#export-zones').addEventListener('click', () => exportGlb(true));

const fromHash = () => assets.find((a) => `#${a.meta.id}` === location.hash);
window.addEventListener('hashchange', () => {
  const a = fromHash();
  if (a && a !== current) select(a);
});
select(fromHash() ?? current);
