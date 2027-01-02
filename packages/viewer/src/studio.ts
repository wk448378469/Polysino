import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeAsset, type AssetModule } from '@polysino/core';
import type { Listing } from '@polysino/assets/search.ts';
import { composition, detailView, viewDirection } from './composition.ts';

function lighting(scene: THREE.Scene) {
  const sky = new THREE.HemisphereLight('#fffaf0', '#b9c4c1', 1.7);
  const key = new THREE.DirectionalLight('#fff0d6', 2.15);
  const rim = new THREE.DirectionalLight('#c8e9ef', 1.2);
  key.position.set(-3, 6, 4);
  rim.position.set(2, 3, -4);
  scene.add(sky, key, key.target, rim);
  return key;
}

function materialProfile(zone: string) {
  const name = zone.toLowerCase();
  if (name.startsWith('glaze')) return { roughness: .32, metalness: .04 };
  if (name === 'polished_silver') return { roughness: .46, metalness: .48 };
  if (/(silver|metal|iron|bronze|brass|copper)/.test(name)) return { roughness: 0.34, metalness: 0.72 };
  if (/(skin|leather|fur|cloth|felt|hide|bark)/.test(name)) return { roughness: 0.92, metalness: 0 };
  if (/(strings|shadow)/.test(name)) return { roughness: 0.58, metalness: 0.12 };
  return { roughness: 0.76, metalness: 0.02 };
}

function styleModelMaterials(root: THREE.Object3D) {
  const originals = new Set<THREE.Material>();
  const byZone = new Map<string, THREE.MeshStandardMaterial>();
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !(object.material instanceof THREE.MeshStandardMaterial)) return;
    const source = object.material;
    originals.add(source);
    const zone = String(object.userData.zone ?? 'default');
    let material = byZone.get(zone);
    if (!material) {
      material = source.clone();
      Object.assign(material, materialProfile(zone));
      byZone.set(zone, material);
    }
    object.material = material;
  });
  originals.forEach((material) => material.dispose());
}

export function disposeModel(object: THREE.Object3D) {
  const materials = new Set<THREE.Material>();
  object.traverse(o => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      materials.add(o.material);
    }
  });
  materials.forEach(material => material.dispose());
}

export function createStudio(stage: HTMLElement, onStop: () => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(29);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.zoomToCursor = true;
  controls.dampingFactor = .11;
  controls.autoRotateSpeed = .7;
  stage.append(renderer.domElement);

  const key = lighting(scene);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
    new THREE.ShadowMaterial({ color: '#233f49', opacity: .18, depthWrite: false }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Soft contact directly under the object. Both shadow layers stay in the viewer.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const spread = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  spread.addColorStop(0, 'rgba(0,0,0,.38)');
  spread.addColorStop(.5, 'rgba(0,0,0,.17)');
  spread.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = spread;
  ctx.fillRect(0, 0, 128, 128);
  const contact = new THREE.Mesh(ground.geometry,
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), color: '#1d3741', transparent: true, depthWrite: false }));
  contact.rotation.copy(ground.rotation);
  scene.add(contact);

  // Large footprints can extend past the transparent canvas. Feather only
  // the shadows near its edges, keeping the actual model crisp at any zoom.
  const resolution = new THREE.Vector2();
  for (const material of [contact.material, ground.material]) {
    material.onBeforeCompile = shader => {
      shader.uniforms.viewportSize = { value: resolution };
      shader.fragmentShader = 'uniform vec2 viewportSize;\n' + shader.fragmentShader.replace(
        '#include <premultiplied_alpha_fragment>',
        `vec2 edge = abs(gl_FragCoord.xy / viewportSize * 2.0 - 1.0);
         gl_FragColor.a *= 1.0 - smoothstep(0.76, 1.0, max(edge.x, edge.y));
         #include <premultiplied_alpha_fragment>`,
      );
    };
  }

  let object: THREE.Object3D;
  let assetId: string;
  let fitDistance = 0;
  const size = new THREE.Vector3();
  let pending = false;
  const clock = new THREE.Timer();
  clock.connect(document);
  function requestRender() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(time => {
      pending = false;
      if (!object) return;
      clock.update(time);
      controls.update(Math.min(clock.getDelta(), .05));
      stage.classList.toggle('zoomed', controls.getDistance() < fitDistance * .86);
      renderer.render(scene, camera);
      if (controls.autoRotate) requestRender();
    });
  }
  controls.addEventListener('change', requestRender);
  controls.addEventListener('start', onStop);
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true;
    requestRender();
  });

  function frame(reset = false, resizing = false) {
    if (!object) return;
    const zoom = reset || !fitDistance ? 1 : controls.getDistance() / fitDistance;
    const dir = reset ? viewDirection(assetId, size) : camera.position.clone().sub(controls.target).normalize();
    const fit = composition(object, camera, dir, .82);
    fitDistance = fit.distance;
    controls.minDistance = fitDistance * .18;
    controls.maxDistance = fitDistance * 4;
    if (!resizing || reset || zoom >= .95) controls.target.copy(fit.target);
    camera.position.copy(controls.target).addScaledVector(dir, fitDistance * zoom);
    camera.near = fitDistance * .002;
    camera.far = fitDistance * 30;
    camera.updateProjectionMatrix();
    controls.update();
    requestRender();
  }
  function inspect(clientX: number, clientY: number) {
    if (!object) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const detail = detailView(object, camera, 2 * (clientX - rect.left) / rect.width - 1,
      1 - 2 * (clientY - rect.top) / rect.height, fitDistance);
    onStop();
    if (!detail) return frame(true);
    controls.target.copy(detail.target);
    camera.position.copy(detail.position);
    controls.update();
    requestRender();
  }

  // Recognise two short taps without turning a drag or a pinch into a zoom.
  let start: PointerEvent | undefined, lastTap: PointerEvent | undefined;
  const clearTap = () => { start = lastTap = undefined; };
  const canvas3d = renderer.domElement;
  canvas3d.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return clearTap();
    start = e;
  });
  canvas3d.addEventListener('pointermove', e => {
    if (start && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 7) clearTap();
  });
  canvas3d.addEventListener('pointercancel', clearTap);
  canvas3d.addEventListener('pointerup', e => {
    const gap = (p: PointerEvent) => Math.hypot(e.clientX - p.clientX, e.clientY - p.clientY);
    if (!start || e.pointerId !== start.pointerId || e.timeStamp - start.timeStamp > 350 || gap(start) > 7) return clearTap();
    start = undefined;
    if (lastTap && e.timeStamp - lastTap.timeStamp < 350 && gap(lastTap) < 22) {
      clearTap();
      inspect(e.clientX, e.clientY);
    } else lastTap = e;
  });

  function resize() {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(resolution);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    frame(false, true);
  }
  resize();
  new ResizeObserver(resize).observe(stage);

  function show(id: string, model: THREE.Object3D, reset: boolean) {
    clearTap();
    if (object) {
      scene.remove(object);
      disposeModel(object);
    }
    object = model;
    assetId = id;
    styleModelMaterials(object);
    object.traverse(o => { o.castShadow = true; o.receiveShadow = true; });
    scene.add(object);
    const bounds = new THREE.Box3().setFromObject(object);
    const previous = size.clone();
    bounds.getSize(size);
    const span = Math.max(size.x, size.y, size.z);
    const center = bounds.getCenter(new THREE.Vector3());
    ground.scale.setScalar(span * 6);
    ground.position.y = -span * .001;
    contact.scale.set(Math.max(size.x, span * .2) * 1.32, Math.max(size.z, span * .18) * 1.32, 1);
    contact.position.y = -span * .0005;
    key.position.set(-1.1, 2.5, 1.4).multiplyScalar(span).add(center);
    key.target.position.copy(center);
    const s = span * .95;
    Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: span, far: span * 5 });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = span * .0016;
    renderer.shadowMap.needsUpdate = true;
    if (reset || !previous.equals(size)) frame(reset);
    else requestRender();
  }

  /**
   * Render the current view once at another size and hand over the canvas.
   * The chosen angle is kept. The whole object is fitted into the new frame,
   * unless the visitor has moved in on a detail.
   */
  function snapshot(width: number, height: number, use: (canvas: HTMLCanvasElement) => void) {
    if (!object) return;
    const ratio = renderer.getPixelRatio();
    const position = camera.position.clone();
    const zoom = controls.getDistance() / fitDistance;
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.getDrawingBufferSize(resolution);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (zoom >= .86) {
      const dir = position.clone().sub(controls.target).normalize();
      const fit = composition(object, camera, dir, .86);
      camera.position.copy(fit.target).addScaledVector(dir, fit.distance);
      camera.lookAt(fit.target);
    }
    renderer.render(scene, camera);
    use(renderer.domElement);
    // Back to the live view within the same task, so the page never flickers.
    renderer.setPixelRatio(ratio);
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    renderer.getDrawingBufferSize(resolution);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    camera.updateProjectionMatrix();
    camera.position.copy(position);
    camera.lookAt(controls.target);
    renderer.render(scene, camera);
  }

  return {
    show,
    snapshot,
    reset: () => frame(true),
    rotate(active: boolean) { controls.autoRotate = active; requestRender(); },
  };
}

// One small shared renderer for the visible shelf and catalog tiles. No
// per-item WebGL contexts or stale checked-in thumbnails.
const previews = new Map<string, string>();
let thumbnailRenderer: THREE.WebGLRenderer | undefined;
function thumbnail(asset: AssetModule) {
  const id = asset.meta.id;
  const cached = previews.get(id);
  if (cached) return cached;
  if (!thumbnailRenderer) {
    thumbnailRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    thumbnailRenderer.setSize(240, 176, false);
    thumbnailRenderer.outputColorSpace = THREE.SRGBColorSpace;
    thumbnailRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    thumbnailRenderer.toneMappingExposure = 1.06;
  }
  const scene = new THREE.Scene();
  lighting(scene);
  const model = mergeAsset(asset.createAsset());
  scene.add(model);
  const camera = new THREE.PerspectiveCamera(29, 240 / 176, .0001, 1000);
  const dir = viewDirection(id, new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()));
  const fit = composition(model, camera, dir, .9);
  camera.position.copy(fit.target).addScaledVector(dir, fit.distance);
  camera.lookAt(fit.target);
  thumbnailRenderer.render(scene, camera);
  const url = thumbnailRenderer.domElement.toDataURL();
  previews.set(id, url);
  disposeModel(model);
  return url;
}

export function previewQueue<T extends Listing>(load: (item: T) => Promise<AssetModule>) {
  const items = new Map<HTMLImageElement, T>();
  const visible = new Set<HTMLImageElement>();
  const queue = new Map<HTMLImageElement, AssetModule>();
  function draw() {
    const next = queue.entries().next().value;
    if (!next) return;
    const [img, asset] = next;
    queue.delete(img);
    if (img.isConnected) {
      img.src = thumbnail(asset);
      observer.unobserve(img);
      items.delete(img);
    }
    if (queue.size) requestAnimationFrame(draw);
  }
  async function request(img: HTMLImageElement) {
    try {
      const asset = await load(items.get(img)!);
      if (!visible.has(img)) return;
      if (!queue.size) requestAnimationFrame(draw);
      queue.set(img, asset);
    } catch { /* The name stays, and the next time the tile comes into view tries again. */ }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const img = entry.target as HTMLImageElement;
      if (entry.isIntersecting) {
        visible.add(img);
        void request(img);
      } else {
        visible.delete(img);
        queue.delete(img);
      }
    }
  });
  return (img: HTMLImageElement, item: T) => {
    img.dataset.preview = item.meta.id;
    items.set(img, item);
    observer.observe(img);
  };
}
