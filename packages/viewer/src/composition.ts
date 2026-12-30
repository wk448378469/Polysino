import { Box3, Mesh, Object3D, PerspectiveCamera, Raycaster, Vector2, Vector3 } from 'three';

// Azimuth and elevation in degrees. Face details need a shallower angle than
// roofs, horizontal instruments and open containers.
const angles: Record<string, [number, number]> = {
  'she-bamboo-hat': [-19, 14], 'li-tube-skirt': [20, 22],
  'tibetan-wooden-bowl': [19, 30], 'yengisar-pottery-jar': [-16, 24],
  'yi-lacquer-dish': [11, 18], 'dong-drum-tower': [32, 13], 'dong-wind-rain-bridge': [-32, 16],
  'miao-stilt-house': [35, 20], ger: [32, 21], 'daur-house': [-29, 19],
  'morin-khuur': [26, 9], 'miao-silver-horns': [16, 9], 'ordos-headdress': [18, 11],
  'lele-cart': [62, 24], 'hezhen-sled': [58, 23], 'evenki-cradle': [48, 32], 'milk-tea-pot': [69, 17],
  'birch-bark-canoe': [32, 26], gayageum: [28, 36], dap: [28, 15],
  'dai-elephant-drum': [28, 19], 'ximeng-drum': [25, 22], 'zhuang-bronze-drum': [26, 24], 'miao-silver-collar': [19, 12], 'miao-silver-bracelet': [28, 38], 'tibetan-tea-churn': [26, 18],
  'hani-mushroom-house': [34, 24], 'bai-tie-dye-cloth': [18, 12], 'yi-four-string': [24, 14], 'mongolian-deel': [-19, 14],
  'jing-monochord': [28, 20], 'yugur-head-plaques': [16, 6], 'jing-festival-hat': [18, -4], 'wa-wooden-drum': [34, 38], 'wa-silver-box': [20, 30], 'hani-cowrie-belt': [12, 48], 'buyei-applique-band': [10, 58], 'yao-tasselled-comb': [8, 62], 'qiang-watchtower': [32, 12], 'tujia-brocade': [-14, 6],
  'tao-plank-boat': [26, 20], 'tajik-eagle-flute': [24, 38], 'kyrgyz-felt-hat': [30, 14], 'jingpo-festival-pillars': [20, 7],
  'lahu-gourd-sheng': [24, 12], 'maonan-flower-hat': [-18, 8], 'baoan-knife': [18, 6], 'lisu-crossbow': [30, 40],
  'manchu-platform-shoes': [46, 20], 'yugur-tassel-hat': [22, 14], 'hui-ewer': [18, 14], 'hui-hanging-jar': [22, 14], 'jino-sun-drum': [28, 14],
  'tu-wheel-swing': [28, 16], 'tu-nadun-mask': [18, 5], 'maonan-wood-mask': [20, 6], 'deang-water-drum': [34, 14], 'blang-bee-drum': [-20, 20], 'tujia-reed-pipe': [24, 36], 'dai-bamboo-house': [27, 14], 'li-boat-house': [34, 18],
  'blang-ding': [24, 10], 'pumi-goat-lute': [24, 9], 'pumi-striped-sash': [-32, 16], 'kyrgyz-komuz': [-24, 10], 'uyghur-satar': [27, 11], 'uyghur-khushtar': [31, 13], 'uyghur-qalun': [30, 19], 'dombra': [28, 11], 'nu-dabiya': [26, 10], 'nu-bamboo-cup': [24, 28], 'bai-coin-drum': [131, 23], 'lisu-waist-fiddle': [26, 14], 'naxi-hand-drum': [28, 42], 'jingpo-horn-oboe': [32, 26], 'achang-husa-knife': [34, 15], 'derung-bamboo-bag': [26, 26], 'qiang-flute': [28, 34],
  'manchu-octagonal-drum': [44, 19], 'sapayi': [24, 16], 'gelao-bamboo-ball': [24, 20], 'mulao-coal-pot': [26, 18], 'mulao-tie-dye-cloth': [16, 10],
  'medog-stone-pot': [28, 26], 'paiwan-linked-cup': [24, 34], 'tatar-embroidered-cap': [26, 22], 'tatar-pouch-cap': [-42, 14], 'naxi-star-cape': [18, 7],
  'shui-baby-carrier': [18, 8], 'derung-blanket': [24, 12], 'dongxiang-felt-bow': [28, 24], 'xibe-xili-mama': [14, 6], 'xibe-bow': [24, 16], 'lahu-bamboo-basket': [25, 24], 'jino-pointed-hood': [35, 10], 'she-phoenix-crown': [22, 8],
  'buyei-slab-house': [32, 20], 'salar-wattle-house': [30, 15], 'salar-mouth-harp': [24, 34], 'russian-log-house': [32, 16], 'medog-rattan-bridge': [28, 20],
  tulga: [32, 32], ovoo: [34, 20], 'jingxi-ball': [22, 8], hulusi: [16, 9], 'hezhen-fish-skin-coat': [22, 12], 'uyghur-doppa': [28, 24], 'uyghur-flower-felt': [30, 48], 'uyghur-atlas-silk': [22, 14], 'uyghur-aywan-house': [34, 28], 'kazakh-syrmak-felt': [28, 48],
};

export function viewDirection(id: string, size: Vector3) {
  const tall = size.y > 1.6 * Math.max(size.x, size.z);
  const [yaw, tilt] = angles[id] ?? (tall ? [23, 10] : [32, 21]);
  return new Vector3().setFromSphericalCoords(1, (90 - tilt) * Math.PI / 180, yaw * Math.PI / 180);
}

// Pick the visible surface in normalized device coordinates. Keep the same
// viewing angle as we move the orbit centre to the selected detail.
export function detailView(object: Object3D, camera: PerspectiveCamera, x: number, y: number, fitDistance: number) {
  camera.updateMatrixWorld();
  object.updateMatrixWorld();
  const ray = new Raycaster();
  ray.setFromCamera(new Vector2(x, y), camera);
  const hit = ray.intersectObject(object)[0];
  if (!hit) return;
  const back = camera.getWorldDirection(new Vector3()).negate();
  const distance = Math.min(fitDistance / 3, hit.distance / 2);
  return { target: hit.point, position: hit.point.clone().addScaledVector(back, distance) };
}

// Fit the projected silhouette, not a bounding sphere. Each vertex at depth z
// consumes z*tan(fov/2) more room on either side of the central plane.
export function composition(object: Object3D, camera: PerspectiveCamera, direction: Vector3, fill: number) {
  const right = new Vector3().crossVectors(camera.up, direction).normalize();
  const up = new Vector3().crossVectors(direction, right);
  const v = new Vector3();
  const ty = Math.tan(camera.fov * Math.PI / 360) * fill;
  const tx = ty * camera.aspect;
  let left = Infinity, bottom = Infinity, top = -Infinity, end = -Infinity;
  object.updateMatrixWorld();
  object.traverse(o => {
    if (!(o instanceof Mesh)) return;
    const positions = o.geometry.getAttribute('position');
    for (let i = 0; i < positions.count; i++) {
      v.fromBufferAttribute(positions, i).applyMatrix4(o.matrixWorld);
      const x = v.dot(right), y = v.dot(up), z = v.dot(direction);
      left = Math.min(left, x - z * tx);
      end = Math.max(end, x + z * tx);
      bottom = Math.min(bottom, y - z * ty);
      top = Math.max(top, y + z * ty);
    }
  });
  const target = new Box3().setFromObject(object).getCenter(new Vector3());
  const depth = target.dot(direction);
  target.copy(direction).multiplyScalar(depth)
    .addScaledVector(right, (left + end) / 2).addScaledVector(up, (bottom + top) / 2);
  return { target, distance: Math.max((end - left) / tx, (top - bottom) / ty) / 2 - depth };
}
