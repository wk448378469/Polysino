import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { countTriangles, mergeAsset, resolveParams, toZoneMaterials, type AnyParamValues, type AssetModule, type ParamDef } from '@polysino/core';
import { assets } from '@polysino/assets';

type Lang = 'zh' | 'en';
const UI: Record<string, Record<Lang, string>> = {
  tagline: { zh: '中国各民族器物的参数化低多边形模型', en: 'Parametric low-poly models of China’s ethnic heritage' },
  presets: { zh: '配色方案', en: 'Presets' },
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
      /* storage unavailable: language just won't persist */
    }
  },
};
let lang: Lang = store.get('polysino.lang') === 'en' ? 'en' : 'zh';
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
const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

scene.add(new THREE.HemisphereLight('#fff6e8', '#8a7a62', 1.6));
const sun = new THREE.DirectionalLight('#fff1d6', 2.2);
sun.position.set(2, 4, 3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(3, 48),
  new THREE.MeshStandardMaterial({ color: '#d9ccb4', roughness: 1 }),
);
ground.rotation.x = -Math.PI / 2;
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
  const dist = Math.max(size.x, size.y, size.z) * 2.2;
  controls.target.copy(center);
  camera.position.set(center.x + dist * 0.55, center.y + dist * 0.25, center.z + dist * 0.85);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -dist;
  sun.shadow.camera.right = sun.shadow.camera.top = dist;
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
  model.traverse((o) => (o as THREE.Mesh).isMesh && meshes++);
  $('#stats').textContent =
    `${countTriangles(model)} ${UI.triangles![lang]} · ` +
    `${group.children.length} ${UI.parts![lang]} · ${meshes} ${UI.drawCalls![lang]}`;
}
merged.addEventListener('change', () => build());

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
  const set = (v: string | number | boolean, rebuild = true) => {
    values[key] = v;
    if (rebuild) build();
  };
  let input: HTMLInputElement | HTMLSelectElement;
  if (def.type === 'choice') {
    const select = document.createElement('select');
    for (const o of def.options) {
      const opt = new Option(def.optionLabels?.[o]?.[lang] ?? o, o);
      select.add(opt);
    }
    select.value = String(values[key]);
    select.addEventListener('change', () => set(select.value));
    input = select;
  } else {
    const el = document.createElement('input');
    if (def.type === 'toggle') {
      el.type = 'checkbox';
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
      const show = () => (out.textContent = `${Number(el.value).toFixed(2)}${def.unit ?? ''}`);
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

function renderPanel() {
  const m = current.meta;
  const info = $('#asset-info');
  const native = [m.nativeName?.script, m.nativeName?.latin, m.nativeName?.cyrillic].filter(Boolean).join(' · ');
  info.innerHTML = '';
  const title = document.createElement('p');
  title.className = 'title';
  title.textContent = m.name[lang];
  const nat = document.createElement('p');
  nat.className = 'native';
  nat.textContent = native;
  const sum = document.createElement('p');
  sum.textContent = m.summary[lang];
  info.append(title, nat, sum);

  const presets = $('#presets');
  presets.innerHTML = '';
  for (const [name, preset] of Object.entries(current.presets)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = name;
    btn.addEventListener('click', () => {
      values = { ...resolveParams(current.params, preset) };
      renderPanel();
      build();
    });
    presets.append(btn);
  }

  const form = $('#params');
  form.innerHTML = '';
  const entries = Object.entries(current.params);
  // Geometry params first, then color zones
  for (const [key, def] of [...entries.filter(([, d]) => d.type !== 'color'), ...entries.filter(([, d]) => d.type === 'color')]) {
    form.append(field(key, def));
  }
}

function renderLibrary() {
  const list = $('#asset-list');
  list.innerHTML = '';
  for (const a of assets) {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-current', String(a === current));
    btn.innerHTML = `${a.meta.name[lang]}<small></small>`;
    btn.querySelector('small')!.textContent = a.meta.nativeName?.latin ?? a.meta.id;
    btn.addEventListener('click', () => select(a));
    li.append(btn);
    list.append(li);
  }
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

function select(a: AssetModule) {
  current = a;
  values = { ...resolveParams(a.params) };
  history.replaceState(null, '', `#${a.meta.id}`);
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

select(assets.find((a) => `#${a.meta.id}` === location.hash) ?? current);
