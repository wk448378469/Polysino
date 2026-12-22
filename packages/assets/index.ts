import type { AssetModule, Localized } from '@polysino/core';
import * as ordosHeaddress from './adornment/ordos-headdress/index.ts';
import * as xianrenzhu from './dwellings/xianrenzhu/index.ts';
import * as roeDeerHat from './adornment/roe-deer-hat/index.ts';
import * as ger from './dwellings/ger/index.ts';
import * as birchBarkVessel from './household/birch-bark-vessel/index.ts';
import * as tulga from './household/tulga/index.ts';
import * as sihu from './instruments/sihu/index.ts';
import * as morinKhuur from './instruments/morin-khuur/index.ts';
import * as tovshuur from './instruments/tovshuur/index.ts';
import * as ovoo from './ritual/ovoo/index.ts';
import * as sulde from './ritual/sulde/index.ts';
import * as mongolianKnife from './tools/mongolian-knife/index.ts';
import * as urga from './tools/urga/index.ts';
import * as birchBarkCanoe from './vehicles/birch-bark-canoe/index.ts';
import * as oren from './architecture/oren/index.ts';
import * as leleCart from './vehicles/lele-cart/index.ts';
import * as daurHockey from './games/daur-hockey/index.ts';
import * as daurHouse from './dwellings/daur-house/index.ts';
import * as mukulian from './instruments/mukulian/index.ts';
import * as evenkiCradle from './household/evenki-cradle/index.ts';
import * as evenkiReindeerSaddle from './tools/evenki-reindeer-saddle/index.ts';
import * as evenkiSunflower from './adornment/evenki-sunflower/index.ts';
import * as hezhenFishSpear from './tools/hezhen-fish-spear/index.ts';
import * as hezhenSled from './vehicles/hezhen-sled/index.ts';
import * as hezhenStorehouse from './architecture/hezhen-storehouse/index.ts';
import * as gayageum from './instruments/gayageum/index.ts';
import * as janggu from './instruments/janggu/index.ts';
import * as sangmo from './adornment/sangmo/index.ts';
import * as tibetanPrayerWheel from './ritual/tibetan-prayer-wheel/index.ts';
import * as tibetanTeaChurn from './household/tibetan-tea-churn/index.ts';
import * as tibetanLute from './instruments/tibetan-lute/index.ts';
import * as rawap from './instruments/rawap/index.ts';
import * as dap from './instruments/dap/index.ts';
import * as yengisarKnife from './tools/yengisar-knife/index.ts';
import * as lusheng from './instruments/lusheng/index.ts';
import * as miaoSilverHorns from './adornment/miao-silver-horns/index.ts';
import * as miaoStiltHouse from './dwellings/miao-stilt-house/index.ts';
import * as dongDrumTower from './architecture/dong-drum-tower/index.ts';
import * as dongWindRainBridge from './architecture/dong-wind-rain-bridge/index.ts';
import * as dongPipa from './instruments/dong-pipa/index.ts';
import * as zhuangBronzeDrum from './instruments/zhuang-bronze-drum/index.ts';
import * as miaoSilverBracelet from './adornment/miao-silver-bracelet/index.ts';
import * as miaoSilverCollar from './adornment/miao-silver-collar/index.ts';
import * as tibetanWoodenBowl from './vessels/tibetan-wooden-bowl/index.ts';
import * as yengisarPotteryJar from './vessels/yengisar-pottery-jar/index.ts';
import * as yiLacquerDish from './vessels/yi-lacquer-dish/index.ts';
import * as milkTeaPot from './vessels/milk-tea-pot/index.ts';
import * as hulusi from './instruments/hulusi/index.ts';
import * as elephantDrum from './instruments/dai-elephant-drum/index.ts';
import * as jingxiBall from './adornment/jingxi-ball/index.ts';
import * as haniMushroomHouse from './dwellings/hani-mushroom-house/index.ts';
import * as baiTieDyeCloth from './household/bai-tie-dye-cloth/index.ts';
import * as yiFourString from './instruments/yi-four-string/index.ts';
import * as dombra from './instruments/dombra/index.ts';
import * as kazakhKobyz from './instruments/kazakh-kobyz/index.ts';
import * as uyghurDutar from './instruments/uyghur-dutar/index.ts';
import * as uyghurSatar from './instruments/uyghur-satar/index.ts';
import * as uyghurTanbur from './instruments/uyghur-tanbur/index.ts';
import * as uyghurAijieke from './instruments/uyghur-aijieke/index.ts';
import * as uyghurQalun from './instruments/uyghur-qalun/index.ts';
import * as uyghurKhushtar from './instruments/uyghur-khushtar/index.ts';
import * as hezhenFishSkinCoat from './clothing/hezhen-fish-skin-coat/index.ts';
import * as sheBambooHat from './clothing/she-bamboo-hat/index.ts';
import * as liTubeSkirt from './clothing/li-tube-skirt/index.ts';
import * as mongolianDeel from './clothing/mongolian-deel/index.ts';
import * as uyghurDoppa from './clothing/uyghur-doppa/index.ts';
import * as uyghurFlowerFelt from './household/uyghur-flower-felt/index.ts';
import * as uyghurAtlasSilk from './household/uyghur-atlas-silk/index.ts';
import * as uyghurAywanHouse from './dwellings/uyghur-aywan-house/index.ts';
import * as kazakhSyrmakFelt from './household/kazakh-syrmak-felt/index.ts';

/** Every published asset. Add new assets here (keep ids unique). */
export const assets: readonly AssetModule[] = [
  morinKhuur,
  tovshuur,
  sihu,
  ger,
  tulga,
  milkTeaPot,
  mongolianKnife,
  urga,
  ordosHeaddress,
  leleCart,
  ovoo,
  sulde,
  xianrenzhu,
  birchBarkCanoe,
  oren,
  birchBarkVessel,
  roeDeerHat,
  daurHouse,
  daurHockey,
  mukulian,
  evenkiReindeerSaddle,
  evenkiCradle,
  evenkiSunflower,
  hezhenSled,
  hezhenFishSpear,
  hezhenStorehouse,
  janggu,
  gayageum,
  sangmo,
  tibetanPrayerWheel,
  tibetanTeaChurn,
  tibetanLute,
  rawap,
  dap,
  yengisarKnife,
  lusheng,
  miaoSilverHorns,
  miaoStiltHouse,
  dongDrumTower,
  dongWindRainBridge,
  dongPipa,
  zhuangBronzeDrum,
  miaoSilverCollar,
  miaoSilverBracelet,
  hulusi,
  elephantDrum,
  jingxiBall,
  haniMushroomHouse,
  baiTieDyeCloth,
  yiFourString,
  dombra,
  kazakhKobyz,
  uyghurDutar,
  uyghurSatar,
  uyghurTanbur,
  uyghurAijieke,
  uyghurQalun,
  uyghurKhushtar,
  hezhenFishSkinCoat,
  mongolianDeel,
  uyghurDoppa,
  uyghurFlowerFelt,
  uyghurAtlasSilk,
  uyghurAywanHouse,
  kazakhSyrmakFelt,
  yiLacquerDish,
  yengisarPotteryJar,
  tibetanWoodenBowl,
  sheBambooHat,
  liTubeSkirt,
] as unknown as AssetModule[];

/**
 * Display names for the ids used in `meta.ethnicGroups`. Every id an asset uses
 * must be listed here (a test enforces it). The viewer matches all group tags.
 */
export const ethnicGroups: Readonly<Record<string, Localized>> = {
  mongol: { zh: '蒙古族', en: 'Mongol' },
  oroqen: { zh: '鄂伦春族', en: 'Oroqen' },
  daur: { zh: '达斡尔族', en: 'Daur' },
  evenki: { zh: '鄂温克族', en: 'Evenki' },
  hezhen: { zh: '赫哲族', en: 'Hezhen' },
  korean: { zh: '朝鲜族', en: 'Korean' },
  tibetan: { zh: '藏族', en: 'Tibetan' },
  uyghur: { zh: '维吾尔族', en: 'Uyghur' },
  miao: { zh: '苗族', en: 'Miao' },
  dong: { zh: '侗族', en: 'Dong' },
  zhuang: { zh: '壮族', en: 'Zhuang' },
  dai: { zh: '傣族', en: 'Dai' },
  deang: { zh: '德昂族', en: 'De’ang' },
  achang: { zh: '阿昌族', en: 'Achang' },
  hani: { zh: '哈尼族', en: 'Hani' },
  bai: { zh: '白族', en: 'Bai' },
  yi: { zh: '彝族', en: 'Yi' },
  kazakh: { zh: '哈萨克族', en: 'Kazakh' },
  she: { zh: '畲族', en: 'She' },
  li: { zh: '黎族', en: 'Li' },
};

export function getAsset(id: string): AssetModule | undefined {
  return assets.find((a) => a.meta.id === id);
}
