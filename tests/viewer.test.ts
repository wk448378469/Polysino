import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { Box3, Mesh, PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { assets, ethnicGroups, getAsset } from '@polysino/assets';
import { matches } from '@polysino/assets/search.ts';
import { arrange } from '../packages/viewer/src/catalog.ts';
import { composition, detailView, viewDirection } from '../packages/viewer/src/composition.ts';
import { introduction } from '../packages/viewer/src/labels.ts';
import { firstPhoto, sourceLinks } from '../packages/viewer/src/references.ts';

const collection = arrange(assets);

/** Height and width from the frame header of a JPEG file. */
function jpegSize(file: Buffer): [number, number] {
  for (let at = 2; at < file.length; at += 2 + file.readUInt16BE(at + 2)) {
    const marker = file[at + 1]!;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [file.readUInt16BE(at + 5), file.readUInt16BE(at + 7)];
  }
  throw new Error('no frame header');
}

describe('collection', () => {
  it('includes every model once and makes every ethnic tag discoverable', () => {
    expect(new Set(collection.map(a => a.meta.id)).size).toBe(assets.length);
    for (const [group, label] of Object.entries(ethnicGroups)) {
      const items = collection.filter(a => matches(a, '', group, ''));
      expect(items.length).toBeGreaterThan(0);
      for (const a of items) {
        expect(matches(a, label.zh, '', '')).toBe(true);
        expect(matches(a, label.en, '', '')).toBe(true);
      }
    }
    expect(matches(getAsset('lusheng')!, '芦笙', 'dong', 'instruments')).toBe(true);
    expect(matches(getAsset('hulusi')!, "De'ang 葫芦", 'achang', 'instruments')).toBe(true);
    expect(matches(getAsset('hulusi')!, 'Dai', 'dai', 'architecture')).toBe(false);
    expect(matches(getAsset('ger')!, '蒙古包', 'dong', '')).toBe(false);
  });

  it.each(['li', 'she', 'yi', 'dai', 'mongol'])('matches the exact English name of %s as a people', group => {
    const query = ethnicGroups[group]!.en.toUpperCase();
    expect(collection.filter(a => matches(a, query, '', ''))).toEqual(collection.filter(a => a.meta.ethnicGroups.includes(group)));
  });

  it('combines a people with material, location and category queries', () => {
    expect(matches(getAsset('li-tube-skirt')!, 'Li 海南', '', 'clothing')).toBe(true);
    expect(matches(getAsset('she-bamboo-hat')!, 'She 竹编', 'she', 'clothing')).toBe(true);
    expect(matches(getAsset('li-tube-skirt')!, 'She', 'li', '')).toBe(false);
    expect(matches(getAsset('morin-khuur')!, 'Mongolian', '', '')).toBe(true);
  });

  it.each([
    ['milk-tea-pot', { shape: 'kettle' }, '提梁', 'low, round kettle'],
    ['milk-tea-pot', { handle: 'chain' }, '一条长链', 'a long chain'],
    ['milk-tea-pot', { mouth: 'lid' }, '上细下粗', 'flat round lid'],
    ['milk-tea-pot', { mouth: 'collar' }, '筒形高领', 'upright collar'],
    ['milk-tea-pot', { spout: 'none' }, '没有嘴', 'no spout'],
    ['milk-tea-pot', { spout: 'straight' }, '直嘴', 'straight spout'],
    ['ovoo', { center: 'pole' }, '一根木杆', 'single pole'],
    ['ovoo', { tiers: 3 }, '一层层', 'tiers'],
    ['xianrenzhu', { cover: 'frame' }, '迁走', 'moved on'],
    ['morin-khuur', { headStyle: 'abstract' }, '几个平面', 'few flat cuts'],
    ['morin-khuur', { soundboard: 'scroll' }, '断成几段的卷草', 'broken scrolls'],
    ['morin-khuur', { soundboard: 'painted' }, '正中画着团寿', 'round longevity sign'],
    ['morin-khuur', { soundboard: 'skin' }, '绷一张皮', 'skin stretched'],
    ['kyrgyz-felt-hat', { facing: 'white' }, '露着白毡', 'brim stays white'],
    ['kyrgyz-felt-hat', { brim: 'down', motif: 'tall' }, '两个涡卷', 'Two scrolls'],
    ['miao-silver-horns', { style: 'phoenix' }, '顶端停着蝴蝶', 'butterflies at the tips'],
    ['miao-silver-horns', { style: 'phoenix', fan: false }, '取下四根银片', 'strips taken away'],
    ['miao-silver-horns', { crown: false }, '两根细针', 'two thin pins'],
    ['miao-silver-horns', { fan: false }, '两角之间空着', 'nothing set between'],
    ['sulde', { tip: 'trident' }, '火焰', 'flames'],
    ['birch-bark-canoe', { paddle: false }, '横撑', 'thwarts'],
    ['lele-cart', { type: 'covered' }, '毡篷', 'hood'],
    ['lele-cart', { type: 'water' }, '木桶', 'barrel'],
    ['ger', { felt: 'rolledUp' }, '夏天', 'summer'],
    ['ger', { flap: 'closed' }, '盖毡', 'felt is drawn'],
    ['daur-house', { bays: 'two' }, '七扇窗', 'seven windows'],
    ['jino-sun-drum', { stand: false }, '木楔支在地上', 'rests on the pegs'],
    ['dai-elephant-drum', { form: 'goblet' }, '高脚杯', 'like a goblet'],
    ['hulusi', { style: 'stage' }, '另装了一只吹嘴', 'separate mouthpiece'],
    ['hulusi', { pipes: 'one' }, '只留一根主管', 'Only the melody pipe'],
    ['hulusi', { pipes: 'two' }, '一支长副管', 'single long drone'],
    ['derung-bamboo-bag', { display: 'hung' }, '拉成一个尖角', 'pulls to a point'],
    ['derung-bamboo-bag', { stripes: false }, '不加染色篾片', 'No dyed splints'],
    ['tibetan-lute', { head: 'plain', ornament: false }, '素面琴头', 'plain head'],
    ['tibetan-lute', { ornament: false }, '去掉彩绘', 'Without painted trim'],
    ['achang-husa-knife', { silverColor: '#c49a4a' }, '黄铜色', 'brass tone'],
    ['achang-husa-knife', { style: 'enamel' }, '两串彩色绒球', 'strings of bright pompons'],
    ['achang-husa-knife', { style: 'enamel', display: 'beside' }, '景颇长刀出了鞘', 'long knife is drawn'],
    ['achang-husa-knife', { style: 'short' }, '盘着一条龙', 'a dragon winds'],
    ['achang-husa-knife', { style: 'short', display: 'beside' }, '短刀出了鞘', 'out of its sheath'],
    ['achang-husa-knife', { style: 'small' }, '小佩刀插在深色木鞘里', 'sits in a dark wooden sheath'],
    ['achang-husa-knife', { style: 'small', display: 'beside' }, '小佩刀的刀背笔直', 'has a straight back'],
    ['achang-husa-knife', { style: 'wooden' }, '只护住刀的一面', 'covers one side only'],
    ['achang-husa-knife', { style: 'wooden', display: 'beside' }, '燕尾', 'swallow’s tail'],
    ['achang-husa-knife', { display: 'beside' }, '刀已出鞘', 'Drawn from the sheath'],
    ['jingpo-horn-oboe', { bell: 'wood' }, '木头掏的', 'hollowed from wood'],
    ['jingpo-horn-oboe', { holes: 'five' }, '五个音孔', 'Five finger holes'],
    ['jingpo-horn-oboe', { rest: false }, '取下木托', 'Without the rest'],
    ['naxi-hand-drum', { painting: 'flower' }, '八瓣花', 'eight-petalled flower'],
    ['naxi-hand-drum', { painting: 'none' }, '没有彩绘', 'With no painting'],
    ['naxi-hand-drum', { handle: 'long' }, '两只手转动', 'takes two hands'],
    ['lisu-waist-fiddle', { holes: 'triangle' }, '排成三角', 'form a triangle'],
    ['lisu-waist-fiddle', { bow: false }, '拿开琴弓', 'With the bow set aside'],
    ['bai-coin-drum', { shape: 'octagon' }, '一共十六枚', 'sixteen in all'],
    ['bai-coin-drum', { stand: false }, '鼓平放着', 'The drum lies flat'],
    ['nu-bamboo-cup', { liquor: true }, '同心酒', 'one-heart wine'],
    ['rawap', { pegbox: 'straight' }, '平直伸出', 'runs straight on'],
    ['sihu', { size: 'bass' }, '说书艺人', 'storyteller'],
    ['sihu', { bow: false }, '一圈线绳', 'loop of cord'],
    ['manchu-platform-shoes', { upper: 'applique' }, '如意云头', 'cloud head'],
    ['tovshuur', { soundboard: 'skin' }, '四个圆音孔', 'four round sound holes'],
    ['tovshuur', { body: 'waisted' }, '一对尖肩', 'two pointed shoulders'],
    ['tovshuur', { body: 'pear' }, '没有定式', 'No two makers'],
    ['tulga', { style: 'openwork' }, '叶形的孔', 'leaf-shaped openings'],
    ['tulga', { cauldron: false }, '锅取下来了', 'pot lifted off'],
    ['birch-bark-vessel', { form: 'bowl' }, '一整块桦皮', 'One sheet of bark'],
    ['birch-bark-vessel', { form: 'box' }, '扁长的盒子', 'long, low box'],
    ['birch-bark-vessel', { form: 'basket' }, '篓底是方的', 'square at the foot'],
    ['birch-bark-vessel', { pattern: 'none' }, '不压花', 'Left plain'],
    ['birch-bark-vessel', { pattern: 'bands' }, '一圈回纹', 'key fret'],
    ['bai-tie-dye-cloth', { pattern: 'panel' }, '两只大蝴蝶', 'Two large butterflies'],
    ['bai-tie-dye-cloth', { pattern: 'rings' }, '互相套着的圆环', 'interlocking rings'],
    ['uyghur-qalun', { form: 'pins' }, '弯铁条琴码', 'bent iron bridge'],
    ['uyghur-khushtar', { decoration: 'inlaid' }, '黑白尖齿', 'Black and white teeth'],
    ['uyghur-doppa', { style: 'atlas' }, '艾德莱斯绸花帽', 'Atlas silk cap'],
    ['uyghur-doppa', { style: 'wreath' }, '花环花帽', 'Wreath cap'],
    ['uyghur-atlas-silk', { pattern: 'ringed' }, '黑圈白芯，大小相间', 'Ringed drops, large and small'],
    ['mongolian-knife', { chopsticks: false }, '插着一把刀', 'holds the knife'],
    ['mongolian-knife', { hanging: 'cord' }, '流苏', 'tassels'],
    ['mongolian-knife', { flintSteel: false }, '挂在腰间', 'at the waist'],
    ['roe-deer-hat', { antlerMaterial: 'fur' }, '毛皮卷成的', 'rolled from fur'],
    ['roe-deer-hat', { flaps: 'down' }, '帽耳放下来', 'flaps down'],
    ['xianrenzhu', { cover: 'roeHide' }, '狍皮', 'roe-deer hides'],
    ['blang-ding', { body: 'peach' }, '桃形琴箱上端收窄', 'The peach-shaped body narrows toward the neck and swells below'],
    ['blang-ding', { body: 'melon' }, '中腰收进去', 'narrow waist'],
    ['pumi-striped-sash', { cloth: 'plain' }, '本色粗布', 'soft undyed cloth'],
    ['pumi-striped-sash', { fringe: false }, '线穗掖了进去', 'fringe tucked away'],
    ['pumi-goat-lute', { head: 'flat' }, '旧式琴头是平的', 'The older head is flat and uncarved'],
    ['pumi-goat-lute', { body: 'round' }, '这把琴的琴箱是圆的', 'This one has a round body covered with sheepskin'],
    ['yao-long-drum', { form: 'small' }, '小长鼓没有绳索', 'The small drum has no cords'],
    ['yugur-tassel-hat', { crown: 'flat' }, '这是东部的样式', 'This is the eastern form'],
    ['nu-dabiya', { body: 'oval' }, '琴身是椭圆的，底边切平', 'This body is an oval cut flat at the base'],
    ['nu-dabiya', { body: 'trapezoid' }, '音箱两侧直直地张开', 'Straight sides give the body the shape of a wedge'],
    ['nu-dabiya', { holes: 'four' }, '面板上只有四个小圆孔', 'Four small round holes let the sound out of this board'],
    ['qiang-flute', { holes: 'five' }, '每支管上只有五个音孔', 'Each pipe has five holes'],
    ['manchu-octagonal-drum', { tassels: false }, '去掉长穗', 'Without tassels'],
    ['manchu-octagonal-drum', { jingles: 'three' }, '每个花形孔里串着三枚铜钹', 'Three brass cymbals share each opening for a denser shimmer'],
    ['sapayi', { kind: 'horn' }, '一支弯弯的羊角', 'A single curved horn carries the large iron rings'],
    ['gelao-bamboo-ball', { stick: true }, '旁边的青竹竿用来赶球', 'The green bamboo pole drives the ball'],
    ['mulao-coal-pot', { form: 'pan' }, '矮矮的罐身伸出一根空心横柄', 'A hollow handle projects from this low pan and can take a wooden grip'],
    ['mulao-coal-pot', { lid: false }, '揭开盖子', 'Lift off the lid and the dark interior is visible to the base'],
    ['mulao-coal-pot', { engraving: false }, '没有刻纹', 'Without engraving'],
    ['medog-stone-pot', { base: 'round' }, '圆圆的锅底往里收', 'The base curves inward to meet the flames'],
    ['medog-stone-pot', { lid: 'none' }, '掀开石盖', 'With the lid off'],
    ['medog-stone-pot', { surface: 'chiselled' }, '还没有磨平', 'coarse chisel marks'],
    ['medog-stone-pot', { hearth: false }, '离开灶石', 'Away from the hearth'],
    ['paiwan-linked-cup', { carving: 'plain' }, '没有蛇纹', 'Without the snake'],
    ['paiwan-linked-cup', { bar: 'twined' }, '两条蛇绞在一起', 'Two snakes twine'],
    ['paiwan-linked-cup', { bar: 'solid' }, '这根横梁是实心的', 'This bar is solid'],
    ['tatar-pouch-cap', { fringe: false }, '两边收成一道圆弧', 'curved sides that meet at the tip'],
    ['tatar-embroidered-cap', { scarf: true }, '白色长巾从帽后垂下', 'A white veil falls from the back of the cap'],
    ['tatar-embroidered-cap', { decoration: 'beads' }, '三颗聚成一簇', 'some in clusters of three'],
    ['tatar-embroidered-cap', { decoration: 'padded' }, '花瓣里填了棉花', 'Cotton stuffing lifts each petal above the velvet'],
    ['tatar-embroidered-cap', { style: 'men' }, '男帽比女帽矮', 'The men’s cap is lower'],
    ['naxi-star-cape', { sunMoon: false }, '黑呢上没有日月', 'The sun and moon are absent'],
    ['shui-baby-carrier', { form: 'medallion' }, '六片花瓣连成一圈', 'a ring of six petals'],
    ['shui-baby-carrier', { coins: false }, '没有钉小铜片', 'no copper discs'],
    ['shui-baby-carrier', { tail: false }, '收起尾片', 'Without the tail'],
    ['ximeng-drum', { elephants: true }, '三只小象', 'Three small elephants'],
    ['ximeng-drum', { frogs: 2 }, '小的趴在它背上', 'carries a small one'],
    ['ximeng-drum', { frogs: 1 }, '没有相叠', 'A single frog'],
    ['zhuang-bronze-drum', { riders: false }, '只有四只青蛙', 'only four frogs'],
    ['zhuang-bronze-drum', { form: 'low' }, '鼓沿没有青蛙', 'no frogs on its rim'],
    ['uyghur-aywan-house', { openRoof: true }, '屋顶揭开了', 'With the roof off'],
    ['hani-mushroom-house', { openRoof: true }, '屋顶揭开了', 'With the roof off'],
    ['hani-mushroom-house', { roof: 'two' }, '只在前后两面铺草', 'thatched only at front and back'],
    ['hani-mushroom-house', { roof: 'flat' }, '没有草顶', 'Without the thatch'],
    ['derung-blanket', { stripes: 'hemp' }, '露着本色的麻线', 'Undyed hemp shows'],
    ['derung-blanket', { tools: false }, '长毯对折搭在竹竿上', 'The long blanket folds over a bamboo pole'],
    ['derung-blanket', { fringe: false }, '毯边收得平整', 'The ends are finished straight'],
    ['dongxiang-felt-bow', { stage: 'rolling' }, '羊毛已经卷进竹帘', 'The wool is rolled inside the mat and tied with six ropes'],
    ['dongxiang-felt-bow', { rods: false }, '羊毛已经抽打过', 'The fleece has been beaten and spread on the mat'],
    ['xibe-xili-mama', { pouch: false }, '绳子已经请出来', 'The cord has been brought out and its pouch is absent'],
    ['yao-tasselled-comb', { display: 'upright' }, '梳齿插在软垫里', 'With the teeth set in a cushion'],
    ['yao-tasselled-comb', { dots: false }, '去掉圆点', 'Without the dots'],
    ['buyei-slab-house', { roof: 'diamond' }, '拼成一片菱形', 'overlap at an angle to form diamonds'],
    ['buyei-slab-house', { pen: false }, '两侧底层没有开门', 'The lower side walls have no pen doors'],
    ['buyei-slab-house', { bays: 'five' }, '五间一字排开', 'Five bays stand in a row with the hall at the centre'],
    ['salar-wattle-house', { daub: 'plastered' }, '草泥把篱笆严严实实盖住', 'Mud covers the wattle and leaves a smooth wall'],
    ['salar-wattle-house', { carving: false }, '檐下没有雕花板', 'Without carved boards'],
    ['salar-wattle-house', { bays: 'five' }, '五间并排', 'A gallery links five bays across the upper floor'],
    ['hui-ewer', { form: 'chased' }, '壶颈收细', 'The neck is narrow'],
    ['hui-ewer', { form: 'bail' }, '红陶做的矮壶', 'squat ewer of red clay'],
    ['hui-ewer', { lid: false }, '壶盖取下来', 'With the lid off'],
    ['lahu-gourd-sheng', { gourd: 'long' }, '这只葫芦的颈', 'This gourd has a long, slender neck'],
    ['lahu-gourd-sheng', { topGourd: true }, '亚腰小葫芦', 'waisted gourd'],
    ['mongolian-deel', { front: 'square' }, '直角折下', 'square corner'],
    ['hezhen-fish-skin-coat', { form: 'open' }, '正中对开', 'meet in the middle'],
    ['hezhen-fish-skin-coat', { form: 'faced' }, '六对绳扣', 'six pairs of cords'],
    ['jingpo-festival-pillars', { style: 'nongqiu' }, '黄色的弯喙', 'curved yellow beak'],
    ['lisu-crossbow', { basket: true }, '竹篾小篓', 'woven basket'],
    ['uyghur-dutar', { body: 'broad' }, '琴腹又长又宽', 'long and broad'],
    ['dombra', { body: 'leaf' }, '三个小音孔', 'three small sound holes'],
    ['yi-four-string', { board: 'carved' }, '满面雕花', 'Openwork carving'],
    ['wa-wooden-drum', { house: true }, '四面没有墙', 'without walls'],
    ['li-boat-house', { openRoof: true }, '茅草揭开了', 'grass gone'],
    ['kazakh-syrmak-felt', { pattern: 'horn' }, '一组大卷角', 'Large horns curl'],
    ['kazakh-syrmak-felt', { pattern: 'floral' }, '八瓣大花', 'eight petals'],
    ['kazakh-syrmak-felt', { pattern: 'diamond' }, '菱形套在一起', 'Diamonds sit inside'],
    ['she-phoenix-crown', { tassels: false }, '取下耳边的流苏', 'Without the tassels'],
    ['yugur-head-plaques', { tassels: false }, '取下红穗', 'Without the red tassels'],
    ['jing-festival-hat', { embroidery: false }, '收起绣花，只看折布', 'Without the embroidery'],
    ['jino-pointed-hood', { cuff: true }, '戴时常把帽沿朝外折起', 'The edge is often folded outward'],
    ['lahu-bamboo-basket', { form: 'bag' }, '扁扁的竹挎包', 'A flat bamboo shoulder bag'],
    ['xibe-bow', { bowCase: true }, '毡弓袋套住弓的中段', 'felt case covers the middle'],
    ['xibe-bow', { quiver: 'felt' }, '白毡箭袋', 'white felt quiver'],
    ['xibe-bow', { quiver: 'leather' }, '皮箭袋', 'leather quiver'],
    ['xibe-bow', { form: 'wood' }, '弯势平缓', 'curves gently'],
    ['tujia-reed-pipe', { pipes: 'double' }, '两支一样的小管', 'Two matching pipes'],
    ['blang-bee-drum', { finish: 'painted' }, '紫色绒球', 'Purple pompoms'],
    ['blang-bee-drum', { strap: false }, '解下背带', 'With the sash off'],
    ['deang-water-drum', { size: 'small' }, '小水鼓系着布背带', 'A cloth strap hangs'],
    ['deang-water-drum', { mud: false }, '还没抹黄泥', 'No clay has been spread'],
    ['wa-silver-box', { lid: 'bosses' }, '西双版纳傣族的槟榔盒', 'betel box of the Dai'],
    ['miao-stilt-house', { style: 'rongshui' }, '整块木板', 'Solid boards'],
    ['maonan-wood-mask', { role: 'fairy' }, '眉心点着红', 'red dot between her brows'],
    ['tu-nadun-mask', { role: 'ox' }, '代表农民', 'stands for the farmers'],
    ['tu-nadun-mask', { role: 'tiger' }, '虎脸通红', 'red forehead'],
    ['tu-nadun-mask', { role: 'monkey' }, '猴脸橙红', 'orange-red face'],
    ['hui-hanging-jar', { form: 'jar' }, '陶罐肚子大', 'The earthen jar has a big belly'],
    ['hui-hanging-jar', { stopper: false }, '木塞拔掉了', 'The plug is out'],
    ['hui-hanging-jar', { rope: false }, '没有吊绳', 'Without the rope'],
    ['salar-mouth-harp', { wire: 'straight' }, '铜丝刚装好', 'The wire has just been set'],
    ['russian-log-house', { shutters: 'closed' }, '窗板合上了', 'The shutters are closed for the night'],
    ['russian-log-house', { porch: false }, '没有门斗', 'Without a porch'],
    ['medog-rattan-bridge', { deck: 'slats' }, '桥底横铺着竹片', 'Bamboo slats give a flatter footing than cane'],
    ['qiang-watchtower', { ladder: false }, '二层', 'second level'],
    ['qiang-watchtower', { crown: 'flat' }, '一圈矮墙', 'A low parapet'],
    ['tajik-eagle-flute', { set: 'single' }, '一支', 'single flute'],
    ['tao-plank-boat', { painted: false }, '白船', 'plain white'],
    ['tujia-brocade', { pattern: 'diamonds' }, '菱纹', 'Nested diamonds'],
    ['tujia-brocade', { form: 'cover' }, '三幅窄布', 'three narrow panels'],
    ['baoan-knife', { handle: 'horn' }, '素净的黑牛角', 'plain black horn'],
    ['baoan-knife', { bands: 'seven' }, '七道箍挤在鞘口一侧', 'Seven bands crowd towards the mouth'],
    ['baoan-knife', { blade: 'curved' }, '刃口弯弯地收向刀尖', 'The edge curves up'],
    ['dai-bamboo-house', { deck: false }, '前廊', 'covered porch'],
    ['dong-drum-tower', { hearth: false }, '长鼓', 'drum'],
    ['ordos-headdress', { sleeve: 'silver' }, '各套一只银筒', 'silver tube'],
    ['she-bamboo-hat', { trim: 'none' }, '笠腔', 'hollow'],
    ['she-bamboo-hat', { trim: 'ties' }, '绸带', 'ribbons'],
    ['li-tube-skirt', { form: 'run' }, '三幅布', 'Three cloths'],
    ['li-tube-skirt', { form: 'long' }, '红色宽花带', 'broad red band'],
    ['li-tube-skirt', { figures: false }, '素色', 'plain'],
    ['li-tube-skirt', { drape: 0 }, '平铺', 'flat'],
    ['li-tube-skirt', { drape: 1 }, '裙口', 'open waist'],
    ['jingxi-ball', { sideTassels: false }, '底穗', 'single tassel'],
    ['yengisar-pottery-jar', { form: 'vase' }, '大花和卷草', 'large flowers and scrolls'],
    ['yengisar-pottery-jar', { lid: false }, '内壁', 'chamber'],
    ['yengisar-pottery-jar', { glazed: false }, '素陶', 'bare clay'],
    ['tibetan-wooden-bowl', { silver: 'covered' }, '一颗红珠', 'red bead'],
    ['tibetan-wooden-bowl', { silver: 'rim' }, '银边', 'silver'],
    ['tibetan-wooden-bowl', { silver: 'lined' }, '鎏金小钮', 'gilt boss'],
    ['tibetan-wooden-bowl', { grain: false }, '浅凹', 'recess'],
    ['miao-silver-bracelet', { weave: 'pierced' }, '镂空的卷草', 'Pierced scrolls'],
    ['miao-silver-bracelet', { weave: 'dragon' }, '两只龙头张着嘴', 'Two dragon heads gape'],
    ['miao-silver-bracelet', { weave: 'plain' }, '素面', 'smooth'],
    ['miao-silver-collar', { form: 'crescents' }, '月牙形的银片', 'Crescents of silver'],
    ['miao-silver-collar', { form: 'spirals' }, '十一个银丝盘成的圆花', 'eleven coils of silver wire'],
    ['miao-silver-collar', { coils: 1 }, '一根', 'single'],
    ['miao-silver-collar', { pendant: 'bell' }, '小铃', 'bell'],
    ['yi-lacquer-dish', { painted: false }, '黑漆', 'black'],
    ['yi-lacquer-dish', { foot: 'set' }, '八只高足小杯', 'Eight small footed cups'],
    ['yi-lacquer-dish', { foot: 'tray' }, '放酒具的托盘', 'tray for a wine set'],
  ] as const)('describes the displayed variation of %s in both languages', (id, values, zh, en) => {
    const asset = getAsset(id)!;
    expect(introduction(asset, 'zh', values)).toContain(zh);
    expect(introduction(asset, 'en', values)).toContain(en);
    expect(introduction(asset, 'zh', values)).not.toBe(introduction(asset, 'zh'));
  });

  it('pairs displayed reference photos with the credits in their own notes', () => {
    for (const { meta } of assets) {
      const folder = new URL('../packages/assets/' + meta.category + '/' + meta.id + '/', import.meta.url);
      const text = readFileSync(new URL('culture.md', folder), 'utf8');
      const files = existsSync(new URL('refs/', folder)) ? readdirSync(new URL('refs/', folder)).filter(n => n.endsWith('.jpg')).sort() : [];
      const credited = [...text.matchAll(/^\| `refs\/([^`]+)`/gm)].map(m => m[1]!).sort();
      expect(credited, meta.id).toEqual(files);
      if (!files.length) continue;
      const photo = firstPhoto(text);
      expect(photo, meta.id).toBeDefined();
      expect(existsSync(new URL(photo!.file, folder))).toBe(true);
      expect(photo!.author && photo!.license && photo!.href).toBeTruthy();
    }
  });

  it('keeps reference photos at 1280 px or less, so a story opens quickly on a phone', () => {
    for (const { meta } of assets) {
      const folder = new URL('../packages/assets/' + meta.category + '/' + meta.id + '/refs/', import.meta.url);
      for (const name of existsSync(folder) ? readdirSync(folder).filter(n => n.endsWith('.jpg')) : []) {
        expect(Math.max(...jpegSize(readFileSync(new URL(name, folder)))), meta.id + ' ' + name).toBeLessThanOrEqual(1280);
      }
    }
  });

  it('writes no Cyrillic in names, labels or culture notes', () => {
    for (const { meta, params, presetLabels } of assets) {
      const note = readFileSync(new URL('../packages/assets/' + meta.category + '/' + meta.id + '/culture.md', import.meta.url), 'utf8');
      expect(/\p{Script=Cyrillic}/u.test(JSON.stringify([meta, params, presetLabels]) + note), meta.id).toBe(false);
    }
  });

  it('leaves model versions to the code, so the notes cannot fall behind', () => {
    for (const { meta } of assets) {
      const note = readFileSync(new URL('../packages/assets/' + meta.category + '/' + meta.id + '/culture.md', import.meta.url), 'utf8');
      expect(/^> 状态：.*v\d+\.\d/m.test(note), meta.id).toBe(false);
    }
  });

  it('keeps a culture note for every published asset', () => {
    for (const { meta } of assets) {
      const folder = new URL('../packages/assets/' + meta.category + '/' + meta.id + '/', import.meta.url);
      expect(existsSync(new URL('culture.md', folder)), meta.id).toBe(true);
    }
  });

  it('extracts every external source link from culture notes', () => {
    for (const { meta } of assets) {
      const folder = new URL('../packages/assets/' + meta.category + '/' + meta.id + '/', import.meta.url);
      const text = readFileSync(new URL('culture.md', folder), 'utf8');
      const bibliography = ['来源', '复核来源'].map(heading =>
        text.split('## ' + heading)[1]?.split('\n## ')[0] ?? '').join('\n');
      const entries = [...bibliography.matchAll(/<(https?:\/\/[^>]+)>|\]\((https?:\/\/[^)]+)\)/g)];
      expect(entries.length, meta.id).toBe(bibliography.match(/https?:\/\//g)?.length);
      const urls = new Set(entries.map(match => match[1] ?? match[2]!));
      const links = sourceLinks(text);
      expect(links.length, meta.id).toBeGreaterThan(0);
      expect(new Set(links.map(l => l.href)), meta.id).toEqual(urls);
      expect(links.length, meta.id).toBe(urls.size);
      for (const { href } of links) {
        expect(['http:', 'https:'], meta.id).toContain(new URL(href).protocol);
        expect(bibliography.includes('<' + href + '>') || bibliography.includes('](' + href + ')'), href).toBe(true);
      }
      expect(links.every(link => link.title.length > 0), meta.id).toBe(true);
    }
  });

  it('keeps every published category represented in the collection', () => {
    const categories = new Set(collection.map(asset => asset.meta.category));
    expect(categories).toEqual(new Set(assets.map(asset => asset.meta.category)));
    expect(categories.has('clothing')).toBe(true);
    expect(categories.has('dwellings')).toBe(true);
    expect(categories.has('household')).toBe(true);
  });
});

describe('detail camera', () => {
  it('centres a visible surface at the picked point without changing the view angle', () => {
    const model = getAsset('li-tube-skirt')!.createAsset();
    const camera = new PerspectiveCamera(29, 1, .001, 10);
    camera.position.set(0, .16, 1);
    const detail = detailView(model, camera, .24, .34, 1)!;
    expect(detail.target.z).toBeGreaterThan(0);
    const picked = detail.target.clone().project(camera);
    expect(picked.x).toBeCloseTo(.24, 5);
    expect(picked.y).toBeCloseTo(.34, 5);
    expect(detail.position.distanceTo(detail.target)).toBeCloseTo(1 / 3, 5);
    camera.position.copy(detail.position);
    camera.updateMatrixWorld();
    const centered = detail.target.clone().project(camera);
    expect(Math.hypot(centered.x, centered.y)).toBeLessThan(1e-6);
    expect(detailView(model, camera, 0, 0, 1)!.position.distanceTo(detail.target)).toBeLessThan(.2);
  });

  it('returns no detail for the background or an opening', () => {
    const skirt = getAsset('li-tube-skirt')!.createAsset({ drape: 1 });
    const camera = new PerspectiveCamera(29, 1, .001, 10);
    camera.position.set(0, 1, 0);
    camera.lookAt(0, 0, 0);
    expect(detailView(skirt, camera, 0, 0, 1)).toBeUndefined();
    expect(detailView(skirt, camera, .98, .96, 1)).toBeUndefined();
  });
});

describe('initial camera', () => {
  // One small case per model, so a busy machine cannot time out the whole set.
  it.each(assets.flatMap(asset => [.65, 1.5, 3].map(aspect => [asset.meta.id, aspect, asset] as const)))('centers %s inside the frame at aspect %s', (_id, aspect, asset) => {
    const model = asset.createAsset();
    const size = new Box3().setFromObject(model).getSize(new Vector3());
    const dir = viewDirection(asset.meta.id, size);
    const camera = new PerspectiveCamera(29, aspect);
    const { target, distance } = composition(model, camera, dir, .82);
    camera.position.copy(target).addScaledVector(dir, distance);
    camera.near = distance * .002;
    camera.far = distance * 30;
    camera.updateProjectionMatrix();
    camera.lookAt(target);
    camera.updateMatrixWorld();
    const extent = new Box3();
    const point = new Vector3();
    model.traverse(node => {
      if (!(node instanceof Mesh)) return;
      const pos = node.geometry.getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        extent.expandByPoint(point.fromBufferAttribute(pos, i).applyMatrix4(node.matrixWorld).project(camera));
      }
    });
    const { min, max } = extent;
    expect(Math.max(-min.x, -min.y, max.x, max.y), asset.meta.id).toBeCloseTo(.82, 5);
    expect(Math.max(-min.z, max.z)).toBeLessThan(1);
  });
});

describe('garments and dwellings', () => {
  it('names the doppa panels and the beads of the pearl cap', () => {
    const asset = getAsset('uyghur-doppa')!;
    const badam = asset.createAsset();
    const pearl = asset.createAsset({ style: 'pearl' });
    const names = (root: Mesh['parent']) => {
      const out: string[] = [];
      root?.traverse(object => { if (object instanceof Mesh) out.push(object.name); });
      return out;
    };
    expect(names(badam)).toEqual(expect.arrayContaining(['panel_front', 'panel_back', 'panel_left', 'panel_right', 'embroidery_front', 'seam_ridges', 'lining']));
    expect(names(badam)).not.toContain('bead_flowers');
    expect(names(pearl)).toEqual(expect.arrayContaining(['bead_flowers', 'accent_thread', 'mouth_band']));
  });

  it('keeps the aywan house spatial parts separate', () => {
    const asset = getAsset('uyghur-aywan-house')!;
    const closed = asset.createAsset();
    const open = asset.createAsset({ grapeTrellis: false, openRoof: true });
    const names = (root: Mesh['parent']) => {
      const out: string[] = [];
      root?.traverse(object => { if (object instanceof Mesh) out.push(object.name); });
      return out;
    };
    expect(names(open)).toEqual(expect.arrayContaining(['outer_walls', 'inner_walls', 'hall_posts', 'platforms', 'skylight_lattice']));
    expect(names(open)).not.toContain('grape_trellis');
    expect(names(open)).not.toContain('flat_roof');
    expect(names(closed)).toEqual(expect.arrayContaining(['grape_trellis', 'flat_roof', 'skylight_roof', 'veranda_posts']));
  });
});
