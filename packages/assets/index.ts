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
import * as ximengDrum from './instruments/ximeng-drum/index.ts';
import * as zhuangBronzeDrum from './instruments/zhuang-bronze-drum/index.ts';
import * as miaoSilverBracelet from './adornment/miao-silver-bracelet/index.ts';
import * as miaoSilverCollar from './adornment/miao-silver-collar/index.ts';
import * as tibetanWoodenBowl from './vessels/tibetan-wooden-bowl/index.ts';
import * as yengisarPotteryJar from './vessels/yengisar-pottery-jar/index.ts';
import * as yiLacquerDish from './vessels/yi-lacquer-dish/index.ts';
import * as milkTeaPot from './vessels/milk-tea-pot/index.ts';
import * as hulusi from './instruments/hulusi/index.ts';
import * as deangWaterDrum from './instruments/deang-water-drum/index.ts';
import * as elephantDrum from './instruments/dai-elephant-drum/index.ts';
import * as jingxiBall from './adornment/jingxi-ball/index.ts';
import * as haniMushroomHouse from './dwellings/hani-mushroom-house/index.ts';
import * as haniCowrieBelt from './adornment/hani-cowrie-belt/index.ts';
import * as baiCoinDrum from './instruments/bai-coin-drum/index.ts';
import * as baiTieDyeCloth from './household/bai-tie-dye-cloth/index.ts';
import * as yiFourString from './instruments/yi-four-string/index.ts';
import * as kyrgyzKomuz from './instruments/kyrgyz-komuz/index.ts';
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
import * as shePhoenixCrown from './clothing/she-phoenix-crown/index.ts';
import * as liTubeSkirt from './clothing/li-tube-skirt/index.ts';
import * as mongolianDeel from './clothing/mongolian-deel/index.ts';
import * as uyghurDoppa from './clothing/uyghur-doppa/index.ts';
import * as uyghurFlowerFelt from './household/uyghur-flower-felt/index.ts';
import * as uyghurAtlasSilk from './household/uyghur-atlas-silk/index.ts';
import * as uyghurAywanHouse from './dwellings/uyghur-aywan-house/index.ts';
import * as kazakhSyrmakFelt from './household/kazakh-syrmak-felt/index.ts';
import * as jingMonochord from './instruments/jing-monochord/index.ts';
import * as waWoodenDrum from './instruments/wa-wooden-drum/index.ts';
import * as qiangWatchtower from './architecture/qiang-watchtower/index.ts';
import * as tujiaBrocade from './household/tujia-brocade/index.ts';
import * as tujiaReedPipe from './instruments/tujia-reed-pipe/index.ts';
import * as yaoLongDrum from './instruments/yao-long-drum/index.ts';
import * as yaoTasselledComb from './adornment/yao-tasselled-comb/index.ts';
import * as taoPlankBoat from './vehicles/tao-plank-boat/index.ts';
import * as tajikEagleFlute from './instruments/tajik-eagle-flute/index.ts';
import * as kyrgyzFeltHat from './clothing/kyrgyz-felt-hat/index.ts';
import * as jingpoFestivalPillars from './ritual/jingpo-festival-pillars/index.ts';
import * as lahuGourdSheng from './instruments/lahu-gourd-sheng/index.ts';
import * as lahuBambooBasket from './household/lahu-bamboo-basket/index.ts';
import * as maonanFlowerHat from './clothing/maonan-flower-hat/index.ts';
import * as baoanKnife from './tools/baoan-knife/index.ts';
import * as lisuCrossbow from './tools/lisu-crossbow/index.ts';
import * as manchuPlatformShoes from './clothing/manchu-platform-shoes/index.ts';
import * as yugurTasselHat from './clothing/yugur-tassel-hat/index.ts';
import * as yugurHeadPlaques from './adornment/yugur-head-plaques/index.ts';
import * as huiEwer from './household/hui-ewer/index.ts';
import * as huiHangingJar from './household/hui-hanging-jar/index.ts';
import * as jinoSunDrum from './instruments/jino-sun-drum/index.ts';
import * as jingFestivalHat from './clothing/jing-festival-hat/index.ts';
import * as jinoPointedHood from './clothing/jino-pointed-hood/index.ts';
import * as tuWheelSwing from './games/tu-wheel-swing/index.ts';
import * as maonanWoodMask from './ritual/maonan-wood-mask/index.ts';
import * as tuNadunMask from './ritual/tu-nadun-mask/index.ts';
import * as daiBambooHouse from './dwellings/dai-bamboo-house/index.ts';
import * as liBoatHouse from './dwellings/li-boat-house/index.ts';
import * as blangDing from './instruments/blang-ding/index.ts';
import * as blangBeeDrum from './instruments/blang-bee-drum/index.ts';
import * as pumiGoatLute from './instruments/pumi-goat-lute/index.ts';
import * as pumiStripedSash from './adornment/pumi-striped-sash/index.ts';
import * as lisuWaistFiddle from './instruments/lisu-waist-fiddle/index.ts';
import * as naxiHandDrum from './instruments/naxi-hand-drum/index.ts';
import * as jingpoHornOboe from './instruments/jingpo-horn-oboe/index.ts';
import * as achangHusaKnife from './tools/achang-husa-knife/index.ts';
import * as derungBambooBag from './household/derung-bamboo-bag/index.ts';
import * as nuBambooCup from './vessels/nu-bamboo-cup/index.ts';
import * as waSilverBox from './vessels/wa-silver-box/index.ts';
import * as nuDabiya from './instruments/nu-dabiya/index.ts';
import * as qiangFlute from './instruments/qiang-flute/index.ts';
import * as manchuOctagonalDrum from './instruments/manchu-octagonal-drum/index.ts';
import * as sapayi from './instruments/sapayi/index.ts';
import * as gelaoBambooBall from './games/gelao-bamboo-ball/index.ts';
import * as mulaoTieDyeCloth from './household/mulao-tie-dye-cloth/index.ts';
import * as mulaoCoalPot from './vessels/mulao-coal-pot/index.ts';
import * as medogStonePot from './vessels/medog-stone-pot/index.ts';
import * as paiwanLinkedCup from './vessels/paiwan-linked-cup/index.ts';
import * as tatarEmbroideredCap from './clothing/tatar-embroidered-cap/index.ts';
import * as tatarPouchCap from './clothing/tatar-pouch-cap/index.ts';
import * as naxiStarCape from './clothing/naxi-star-cape/index.ts';
import * as shuiBabyCarrier from './household/shui-baby-carrier/index.ts';
import * as derungBlanket from './household/derung-blanket/index.ts';
import * as dongxiangFeltBow from './tools/dongxiang-felt-bow/index.ts';
import * as xibeXiliMama from './ritual/xibe-xili-mama/index.ts';
import * as xibeBow from './tools/xibe-bow/index.ts';
import * as buyeiSlabHouse from './dwellings/buyei-slab-house/index.ts';
import * as buyeiAppliqueBand from './adornment/buyei-applique-band/index.ts';
import * as salarWattleHouse from './dwellings/salar-wattle-house/index.ts';
import * as salarMouthHarp from './instruments/salar-mouth-harp/index.ts';
import * as russianLogHouse from './dwellings/russian-log-house/index.ts';
import * as medogRattanBridge from './architecture/medog-rattan-bridge/index.ts';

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
  ximengDrum,
  miaoSilverCollar,
  miaoSilverBracelet,
  hulusi,
  deangWaterDrum,
  elephantDrum,
  jingxiBall,
  haniMushroomHouse,
  haniCowrieBelt,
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
  shePhoenixCrown,
  liTubeSkirt,
  jingMonochord,
  jingFestivalHat,
  waWoodenDrum,
  qiangWatchtower,
  tujiaBrocade,
  tujiaReedPipe,
  yaoLongDrum,
  yaoTasselledComb,
  taoPlankBoat,
  tajikEagleFlute,
  kyrgyzFeltHat,
  jingpoFestivalPillars,
  lahuGourdSheng,
  lahuBambooBasket,
  maonanFlowerHat,
  baoanKnife,
  lisuCrossbow,
  manchuPlatformShoes,
  yugurTasselHat,
  yugurHeadPlaques,
  huiEwer,
  huiHangingJar,
  jinoSunDrum,
  jinoPointedHood,
  tuWheelSwing,
  tuNadunMask,
  maonanWoodMask,
  daiBambooHouse,
  liBoatHouse,
  blangDing,
  blangBeeDrum,
  pumiGoatLute,
  pumiStripedSash,
  nuDabiya,
  nuBambooCup,
  waSilverBox,
  baiCoinDrum,
  lisuWaistFiddle,
  naxiHandDrum,
  jingpoHornOboe,
  achangHusaKnife,
  derungBambooBag,
  kyrgyzKomuz,
  qiangFlute,
  manchuOctagonalDrum,
  sapayi,
  gelaoBambooBall,
  mulaoCoalPot,
  mulaoTieDyeCloth,
  medogStonePot,
  paiwanLinkedCup,
  tatarEmbroideredCap,
  tatarPouchCap,
  naxiStarCape,
  shuiBabyCarrier,
  derungBlanket,
  dongxiangFeltBow,
  xibeXiliMama,
  xibeBow,
  buyeiSlabHouse,
  buyeiAppliqueBand,
  salarWattleHouse,
  salarMouthHarp,
  russianLogHouse,
  medogRattanBridge,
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
  jing: { zh: '京族', en: 'Jing' },
  wa: { zh: '佤族', en: 'Wa' },
  qiang: { zh: '羌族', en: 'Qiang' },
  tujia: { zh: '土家族', en: 'Tujia' },
  yao: { zh: '瑶族', en: 'Yao' },
  gaoshan: { zh: '高山族', en: 'Gaoshan' },
  tajik: { zh: '塔吉克族', en: 'Tajik' },
  kyrgyz: { zh: '柯尔克孜族', en: 'Kyrgyz' },
  jingpo: { zh: '景颇族', en: 'Jingpo' },
  lahu: { zh: '拉祜族', en: 'Lahu' },
  maonan: { zh: '毛南族', en: 'Maonan' },
  bonan: { zh: '保安族', en: 'Bonan' },
  lisu: { zh: '傈僳族', en: 'Lisu' },
  manchu: { zh: '满族', en: 'Manchu' },
  yugur: { zh: '裕固族', en: 'Yugur' },
  hui: { zh: '回族', en: 'Hui' },
  jino: { zh: '基诺族', en: 'Jino' },
  tu: { zh: '土族', en: 'Tu' },
  buyei: { zh: '布依族', en: 'Buyei' },
  shui: { zh: '水族', en: 'Shui' },
  gelao: { zh: '仡佬族', en: 'Gelao' },
  mulao: { zh: '仫佬族', en: 'Mulao' },
  naxi: { zh: '纳西族', en: 'Naxi' },
  blang: { zh: '布朗族', en: 'Blang' },
  pumi: { zh: '普米族', en: 'Pumi' },
  nu: { zh: '怒族', en: 'Nu' },
  derung: { zh: '独龙族', en: 'Derung' },
  dongxiang: { zh: '东乡族', en: 'Dongxiang' },
  salar: { zh: '撒拉族', en: 'Salar' },
  xibe: { zh: '锡伯族', en: 'Xibe' },
  tatar: { zh: '塔塔尔族', en: 'Tatar' },
  uzbek: { zh: '乌孜别克族', en: 'Uzbek' },
  russian: { zh: '俄罗斯族', en: 'Russian' },
  monpa: { zh: '门巴族', en: 'Monpa' },
  lhoba: { zh: '珞巴族', en: 'Lhoba' },
};

export function getAsset(id: string): AssetModule | undefined {
  return assets.find((a) => a.meta.id === id);
}
