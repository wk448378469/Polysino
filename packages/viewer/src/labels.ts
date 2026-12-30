import type { AnyParamValues, AssetCategory, AssetModule, Localized } from '@polysino/core';

export const categories: Record<AssetCategory, Localized> = {
  instruments: { zh: '乐器', en: 'Music' }, architecture: { zh: '建筑', en: 'Architecture' },
  dwellings: { zh: '居所', en: 'Homes' }, vehicles: { zh: '交通', en: 'Transport' },
  vessels: { zh: '饮食器具', en: 'Food and drink' }, ritual: { zh: '礼俗', en: 'Ritual' },
  tools: { zh: '工具', en: 'Tools' }, household: { zh: '生活器具', en: 'Household' },
  adornment: { zh: '饰品', en: 'Adornment' }, games: { zh: '游艺', en: 'Games' },
  clothing: { zh: '服饰', en: 'Clothing' },
};

export const UI: Record<string, Localized> = {
  tagline: { zh: '中国民族器物图鉴', en: 'Material cultures of China' },
  browse: { zh: '全部器物', en: 'Collection' },
  customize: { zh: '调整样式', en: 'Customize' },
  story: { zh: '器物故事', en: 'Read story' },
  source: { zh: '查看考据与来源', en: 'Notes and sources' },
  defaults: { zh: '恢复默认', en: 'Reset all' },
  done: { zh: '收起样式', en: 'Close settings' },
  close: { zh: '关闭', en: 'Close' },
  groups: { zh: '全部民族', en: 'All peoples' },
  categories: { zh: '全部类别', en: 'All categories' },
  search: { zh: '搜索器物、民族或类别', en: 'Search objects, peoples or categories' },
  clear: { zh: '清空筛选', en: 'Clear filters' },
  empty: { zh: '没有匹配的器物，请试试其他关键词。', en: 'No matches. Try another search.' },
  export: { zh: '导出模型', en: 'Export model' },
  merge: { zh: '顶点色版本合并为单个网格', en: 'Merge the vertex color version into one mesh' },
  exportGlb: { zh: '下载 GLB · 顶点色', en: 'Download GLB · Vertex colors' },
  exportZones: { zh: '下载 GLB · 分区材质（Unity / Unreal）', en: 'Download GLB · Materials for Unity / Unreal' },
  license: { zh: '模型授权 CC BY 4.0', en: 'Model license CC BY 4.0' },
  working: { zh: '正在生成文件…', en: 'Preparing your file…' },
  failed: { zh: '导出失败，请重试。', en: 'Export failed. Try again.' },
  triangles: { zh: '三角面', en: 'triangles' }, parts: { zh: '部件', en: 'parts' },
  drawCalls: { zh: '次绘制', en: 'draw calls' },
  gesture: { zh: '拖动旋转 · 双击看细节', en: 'Drag to rotate · Double-click for detail' },
  rotate: { zh: '自动旋转', en: 'Auto-rotate' }, reset: { zh: '重置视角', en: 'Reset view' },
  focus: { zh: '沉浸查看', en: 'Focus view' }, leave: { zh: '退出沉浸查看', en: 'Exit focus view' },
  next: { zh: '下一件', en: 'Next object' }, prev: { zh: '上一件', en: 'Previous object' },
  noWebgl: { zh: '当前浏览器无法显示 3D 模型。仍可浏览资料和下载模型。', en: '3D preview is unavailable. You can still browse stories and download models.' },
};

// Brief exhibition labels, drawn from each object's culture notes. The complete
// descriptions, native scripts and etiquette stay together in the reading view.
const labels: Record<string, Localized> = {
  ovoo: {
    zh: '石头是路过的人一块块添上去的。顶上立着旗杆，柳枝间系满蓝色哈达，经幡绳拉向四周。请顺时针绕行，不要攀爬或取走石头。',
    en: 'Passers-by have added these stones one at a time. Blue silk scarves crowd the branches on top. Walk around it clockwise, and never climb it or take a stone.',
  },
  tulga: {
    zh: '几道扁铁圈铆在四条铁腿外面，腿顶高出一截，正好把圆肚大锅卡住。圈里烧着干牛粪，锅里是热奶茶。',
    en: 'Flat hoops are riveted around four iron bars, whose tops stand clear to cradle the round-bellied pot. Dried dung burns inside, and the milk tea stays hot.',
  },
  'milk-tea-pot': {
    zh: '壶口朝前高高翘起，像一顶僧帽。一道道铜箍勒住细长的壶身，弯嘴从半腰伸出，倒的是热奶茶。',
    en: 'The collar sweeps up at the front like a monk’s cap. Copper hoops grip the slender body, and a curved spout rises from halfway up to pour hot milk tea.',
  },
  'blang-ding': {
    zh: '四根弦从琴尾越过琴马，一直绕到方琴头两侧的轴上。看面板中央那几个小孔，声音从空心琴箱里出来。',
    en: 'Four strings run from the tail, over the bridge and up to pegs in a square head. The small holes in the board open into a hollow body.',
  },
  'pumi-striped-sash': {
    zh: '暗红、橙黄、蓝、绿、淡紫，一条挨一条竖着排。看下沿：里面一圈露出窄窄一道边，条纹和外圈错开了，这是一层层缠上去留下的。',
    en: 'Dark red, orange, blue, green and light purple stand side by side. Look at the lower edge: a narrow step of the turn beneath shows there, its stripes out of line with the outer one.',
  },
  'pumi-goat-lute': {
    zh: '琴头是一只绵羊，大角在脸侧卷成一圈。琴箱蒙的也是羊皮，四周钉着泡钉。领舞的人背着它边跳边弹。',
    en: 'A carved ram tops the neck, its horns curling round beside the cheeks. Sheepskin is nailed over the box with a row of studs. The lead dancer plays it on the move.',
  },
  'nu-dabiya': {
    zh: '指板光溜溜的，一个品也没有。琴头向后折去，四根弦在弦枕上拐个弯，才绕上弦轴。面板上的小孔排成一个菱形。',
    en: 'The fingerboard is bare, without a single fret. The head tilts back, so each string bends over the nut before reaching its peg. Small holes form a diamond on the soundboard.',
  },
  'qiang-flute': {
    zh: '竹管削得方方正正，两支并起来也只有两厘米宽。音孔成对排着，一根手指同时按住两个。管尾特意留着粗粗的竹节。',
    en: 'The bamboo is shaved square, and the pair is only two centimetres wide. Each finger covers two holes at once. A thick node is left at the foot of each pipe.',
  },
  'manchu-octagonal-drum': {
    zh: '成对的铜钹从七个花形孔里探出半边，手一摇就响。朝下的那边没有开孔，留给两束长穗。',
    en: 'Pairs of brass cymbals stand half out of seven flower-shaped openings and ring at a shake. The lowest side has no opening. It holds the two tassels.',
  },
  'sapayi': {
    zh: '大铁环绕着两根木棒套了一整圈，只靠棒面上的小铁扣拦住。摇一下，大环打在木棒上，底下那串小环跟着响。',
    en: 'Each large ring goes right round both rods, kept in place by small staples. At a shake it strikes the wood, and the little rings below clash along with it.',
  },
  'gelao-bamboo-ball': {
    zh: '篾条一条压着一条，把球缠得密不透缝。里面藏着石子和铜钱，看不见，滚起来却听得到。',
    en: 'Bamboo strips pass over and under one another until the ball is closed. The pebbles and coins inside stay out of sight, but they rattle as it rolls.',
  },
  'mulao-tie-dye-cloth': {
    zh: '一道道斜线由两排白点夹着深线，那是折边缝过的痕迹。线排成菱形网，中间围着一个深色的圆，格子里开满小花。',
    en: 'Each slanting line is two rows of pale dots with a dark crease between, the trace of a sewn fold. The lines make a net of lozenges around a dark ring, with small flowers in every space.',
  },
  'mulao-coal-pot': {
    zh: '黑亮的表面是松烟熏出来的。颈下两道弦纹夹着一圈水波，是罐坯还软的时候随手划上去的。',
    en: 'Pine smoke gave the pot its dark shine. Below the neck a wave runs between two lines, scratched while the clay was still soft.',
  },
  'medog-stone-pot': {
    zh: '锅身直上直下，像一只石桶。两条矮矮的锅耳贴着锅壁，和它是同一块石头。揭开石盖往里看，内壁满是一道道竖着的凿痕。',
    en: 'The pot rises straight as a stone tub. Its two low lugs hug the wall and are part of the same block. Take off the lid and look in: the inside is lined with upright chisel marks.',
  },
  'derung-bamboo-bag': {
    zh: '底是长方的，往上慢慢收成圆口。两道深色断续纹绕着外壁，口沿用篾条缠得密密的。',
    en: 'The base is oblong and the walls draw in to a round mouth. Two broken dark stripes circle the outside, and the rim is closely lashed.',
  },
  'achang-husa-knife': {
    zh: '柄头像一只起棱的蒜头，顶上收成尖。红绳密密缠住银鞘，一侧垂下长穗。',
    en: 'The ribbed pommel is shaped like a head of garlic and rises to a point. Red cord is wound tightly round the silver sheath, with a long tassel at one side.',
  },
  'jingpo-horn-oboe': {
    zh: '牛角喇叭口顺着角的弯势张开，套在木管尾端。正面六个音孔，背面还藏着一个；头上是麦秆做的扁哨。',
    en: 'The ox-horn bell opens along the natural bend of the horn. Six finger holes run down the front, one more hides behind, and a flat straw reed sits at the top.',
  },
  'naxi-hand-drum': {
    zh: '两张羊皮在鼓腰缝合，鼓面画着海螺，是男子用的鼓。转动手柄，皮条上的鼓坠会甩起来敲响两面。',
    en: 'Two sheepskins are sewn together round the waist. The conch marks a man’s drum. Twist the handle and the pellets swing on their thongs to strike both heads.',
  },
  'lisu-waist-fiddle': {
    zh: '两根弦系在尾柱根部，越过琴码和面板上的九个小孔，各绕上一只弦轴。弯竹弓的马尾搭在两根弦上。',
    en: 'Two strings are tied to the tail post, cross the bridge and a diamond of nine small holes, and each runs to its own peg. The horsehair of the bent bamboo bow lies across both.',
  },
  'bai-coin-drum': {
    zh: '每条边的长孔里，铁钉穿着两枚铜钱。羊皮只绷一面，翻过鼓边，用一排小钉钉牢。',
    en: 'An iron nail threads two coins in the slot on every side. The goatskin covers one face only and folds over the edge, held by a row of tacks.',
  },
  'nu-bamboo-cup': {
    zh: '口沿下的藤辫箍住竹筒，两只耳上端密密缠紧，下端插进杯壁。两边都有耳，正好两个人一起端。',
    en: 'A rattan braid grips the bamboo below the rim. Each handle is tightly lashed above and let into the wall below. With one on either side, two people can lift it together.',
  },
  'wa-silver-box': {
    zh: '盒口和盒脚都向外撇，留出一圈光边。盖面由外到里是小方钉、花朵和断开的凸环，正中立着一只小钮。',
    en: 'Smooth rims flare out at lid and foot. From the edge inward, the lid carries small studs, flowers and a broken raised ring around a little knob.',
  },
  'hani-cowrie-belt': {
    zh: '贝壳一枚挨一枚斜着缝，排成两行，中间隔着一股布辫。布带两头编成绳，系在腰上。',
    en: 'The shells are sewn aslant, edge to edge, in two rows with a braid between them. Both ends of the strap are plaited into ties.',
  },
  'buyei-applique-band': {
    zh: '每朵团花八片叶子，两片一组换着颜色，外端裂成几个指尖。沿着叶子边缘，能看到一圈浅色细线。',
    en: 'Each flower has eight leaves, changing color pair by pair and splitting into fingers at the tip. A fine pale cord runs along every edge.',
  },
  'yao-tasselled-comb': {
    zh: '十八根细条并排扎成一把梳子，下端削尖就是梳齿。梳背上的圆圈和小花，都是用小圆点排出来的。',
    en: 'Eighteen slats are bound into one comb, and their pointed ends are the teeth. The rings and flowers on its back are all made of small dots.',
  },
  'paiwan-linked-cup': {
    zh: '杯子、横梁和握把出自同一块木头。梁上那串深色菱形是百步蛇的花纹，蛇身就是横梁，蛇头在两边的握把上。',
    en: 'Cups, bar and grips come from one piece of wood. The chain of dark diamonds marks a hundred-pacer snake. The bar is its body, and each grip is a head.',
  },
  'tatar-pouch-cap': {
    zh: '帽箍上开着一排白花，花外勾着橙线。绒布从头顶往后折，像一只口袋垂到颈后，兜边的流苏松松散开。',
    en: 'White flowers outlined in orange run along the band. The velvet folds over the head and hangs behind like a bag, with loose fringe along its edge.',
  },
  'tatar-embroidered-cap': {
    zh: '绣线勾出一朵朵三瓣花，两旁的卷草向外打着弯，绕着帽身重复六次。平平的帽顶留着素净的绒面。',
    en: 'Thread outlines a three-petalled flower with a scroll curling out on each side, six times round the cap. The flat crown is left as plain velvet.',
  },
  'naxi-star-cape': {
    zh: '七只小圆盘排成一行，丝线一圈圈盘出花来，中心垂下两根皮条。肩头那对大的是日和月。',
    en: 'Seven discs line up, ringed with silk thread, and two leather thongs hang from the middle of each. The large pair above stands for the sun and moon.',
  },
  'shui-baby-carrier': {
    zh: '白色的轮廓微微凸起，那是缠了丝线的马尾。大蝴蝶在上，一轮太阳在下，都盼着孩子平安长大。',
    en: 'The raised white outlines are horsetail wrapped in silk. A great butterfly above and a sun below both wish the child a safe life.',
  },
  'derung-blanket': {
    zh: '细密的彩条顺着经线从头通到尾，两幅窄布拼成一条宽毯。前面的竹箩和木刀，就是织它的家什。',
    en: 'Close, bright stripes follow the warp from end to end. Two narrow lengths make one wide blanket. The basket and wooden beater are part of the weaver’s kit.',
  },
  'dongxiang-felt-bow': {
    zh: '两米多长的大弓吊在羊毛上方，拨子一勾一放，弓弦就把结块的毛震松。竹帘待会儿要连毛一起卷起来。',
    en: 'A bow over 2 m long hangs above the fleece. Each pluck of the string shakes the clumps apart. The bamboo mat beneath will soon be rolled up with the wool inside.',
  },
  'she-phoenix-crown': {
    zh: '红布裹着竹胎，高高收成尖顶，正面翻开，露出深色的里胎。帽檐挂着两层珠串，转到背面，银片下还垂着三条长珠串。',
    en: 'Red cloth wraps a bamboo core and folds back in front to show it. Two rows of beads hang from the band. Turn it round to see the silver plate and three long strings of beads behind.',
  },
  'jino-pointed-hood': {
    zh: '一条约六十厘米长的条纹布，对折，缝住后边，就是一顶帽子。条纹从肩头绕过头顶，再落到另一边。',
    en: 'A strip of striped cloth about 60 cm long, folded in half and sewn up the back, makes the whole hood. The stripes run from one shoulder over the head to the other.',
  },
  'lahu-bamboo-basket': {
    zh: '黑篾和本色篾交错，菱形一层套一层，正好绕着篓子的四个角转过去。底是方的，口是圆的，靠四个角立着。',
    en: 'Black and plain splints form diamonds inside diamonds, and the pattern folds round each corner. The foot is square, the mouth is round, and the basket stands on its four corners.',
  },
  'xibe-bow': {
    zh: '弦在下，弓身在上。先看两头翘起的木梢，弦要压过梢根的小弦枕，才挂到梢尖。弓臂朝弦的一面是黑色牛角。',
    en: 'The string runs below and the bow arches above. At each end a wooden tip turns up, and the string crosses a small bridge before reaching it. Black horn faces the string.',
  },
  'xibe-xili-mama': {
    zh: '顺着绳子慢慢看：小弓是男孩，布条是女孩，摇篮是娶进门的媳妇。每遇到一块羊拐骨，就换了一辈人。',
    en: 'Read along the cord. A bow is a boy, a strip of cloth a girl and a cradle a bride. Every knucklebone begins another generation.',
  },
  'buyei-slab-house': {
    zh: '石板大小不一，一排压着一排，像鱼鳞盖住屋顶。屋脊上立着一排小石板，一块靠着一块，两头翘起。',
    en: 'Slabs of different widths overlap in rows like fish scales. Along the ridge small slabs stand leaning on one another, rising at both ends.',
  },
  'salar-wattle-house': {
    zh: '走近看二楼的墙，枝条一层压着一层。板梯从廊下斜着上去，正好通到雕花栏杆后面。',
    en: 'Look closely at the upper walls to see branches woven row over row. A plank stair rises under the gallery to the carved balustrade.',
  },
  'salar-mouth-harp': {
    zh: '整件乐器比拇指还短。黄铜丝卡在圆头，从两股红铜中间穿出来，拨的就是折起的那一头。',
    en: 'The whole instrument is shorter than a thumb. A brass wire is gripped at the round end and runs out between two copper arms. The upturned end is the part you pluck.',
  },
  'russian-log-house': {
    zh: '墙角的原木一层横、一层竖，互相咬住。再看那几扇窗，白框、蓝板，尖顶上还刻着花。',
    en: 'Logs cross and lock at every corner. Then look at the windows, with white frames, painted shutters and carved peaks.',
  },
  'medog-rattan-bridge': {
    zh: '藤圈撑起一条敞口的长网，脚下是藤，两边也是藤。全桥没有桥墩，重量都交给两岸。',
    en: 'Oval hoops hold open a long net of cane, underfoot and on both sides. There are no piers. The banks carry all the weight.',
  },
  'jing-festival-hat': {
    zh: '先看额前那个小尖，两片布边就在这里相接。往外是一圈圈布褶，金线绣的卷草向两边展开，外沿一排细线像光芒一样散开。',
    en: 'Start at the small peak over the brow, where two folds of cloth meet. Rings of pleats spread out from there. Gold scrolls curl to both sides, and fine rays run out to the rim.',
  },
  'jing-monochord': {
    zh: '整张琴只有一根弦，从琴尾斜着拉到一根细摇杆上。推动摇杆，弦忽松忽紧，音也跟着滑动。',
    en: 'One string climbs from the tail to a slender rod. Bend the rod and the pitch slides with the changing tension.',
  },
  'wa-wooden-drum': {
    zh: '从上方往下看，鼓身开着一道长槽，两头各剜一对小三角，像燕尾。木匠就从这道槽伸进工具，把整段树干掏空。',
    en: 'Look down to find the long slot in each drum, with a pair of small triangles cut at either end like a swallowtail. Carvers worked through it to hollow the entire log.',
  },
  'qiang-watchtower': {
    zh: '墙面往上慢慢收窄，窗缝小得只容一瞥。底层没有门，真正的入口在独木梯上头。碉顶后墙高出一截，角上立着白石。',
    en: 'The walls lean in as they rise and the windows are mere slits. There is no door at ground level. The way in is at the top of the log ladder. At the summit the back wall rises higher, and white stones stand on the corners.',
  },
  'tujia-brocade': {
    zh: '菱形里套着菱形，边上伸出一排排弯钩。织的时候花纹朝下，织工从背面数着纱线挑出图案。',
    en: 'Hooks sprout from diamonds set within diamonds. The weaver works from the back, counting threads to build a pattern that stays hidden below.',
  },
  'yao-long-drum': {
    zh: '白绳从一头直拉到另一头，两根一组穿过蓝色短管。把短管推一推，绳子收紧，鼓声也跟着变。',
    en: 'White cords run from end to end, paired through blue tubes. Slide a tube along and the cords tighten, which changes the sound of the drum.',
  },
  'tao-plank-boat': {
    zh: '船舷平平地走到头，忽然高高翘起，船头船尾一样高。三角纹沿着船边连成一圈，两端各画着一只船眼。',
    en: 'The gunwales run level, then sweep up to a tall bow and stern of equal height. Triangles chain along the edges, and an eye is painted at each end.',
  },
  'tajik-eagle-flute': {
    zh: '两支笛子长短相同，孔位也一样，传统上取自同一只鹰的双翅。骨头本来是乳白色，在房梁上熏过半年才变成古铜色。',
    en: 'These two flutes match in length and hole position. By tradition they come from the wings of one eagle. Half a year in the smoke of the house turned the white bone bronze.',
  },
  'kyrgyz-felt-hat': {
    zh: '四片白毡在帽顶会合，每片正中绣一朵卷草团花。帽檐向外翻起，露出整圈黑色的里子，两侧各开一个小口。',
    en: 'Four white panels meet at the peak, each with a scrolling medallion. The brim rolls up to show its black facing, with a small slit at either side.',
  },
  'jingpo-festival-pillars': {
    zh: '高牌上有太阳，矮牌上有月亮。顺着交缠的波纹往上看，那是祖先走过的路，也是舞队的路线。横牌像一只犀鸟，右边是弯下来的喙。',
    en: 'Suns top the tall boards and moons the lower pair. Follow the braided waves upward. They recall an ancestral journey and guide the dancers. The crosspiece is shaped like a hornbill, its beak curving down at the right.',
  },
  'lahu-gourd-sheng': {
    zh: '葫芦滚圆，短嘴斜着朝下，正好作吹口。五根竹管从葫芦里穿过，翻到底下看，能看见蜡封里的管口。',
    en: 'The short neck of the round gourd slants down to make a mouthpiece. Five bamboo pipes go right through. Tilt it to see their open ends in the wax underneath.',
  },
  'maonan-flower-hat': {
    zh: '最细密的花藏在帽沿底下。黑黄两色的菱形排成圈，戴帽的人一抬头，旁人才看得见。',
    en: 'The finest weaving hides beneath the brim. Rings of black and yellow diamonds appear only when the wearer looks up.',
  },
  'mongolian-knife': {
    zh: '细长的鞘里并排插着一把刀和一双筷子。旁边的皮夹装火石和火绒，底边那条弧形钢用来打火。',
    en: 'A knife and a pair of chopsticks share one slim sheath. The pouch beside them holds flint and tinder; its bowed steel edge strikes the spark.',
  },
  'baoan-knife': {
    zh: '黑牛角里夹着一层层金属，先是直线，到柄尾变成弧线，随着扇形一圈圈荡开。刀尖斜着一刀切出。',
    en: 'Metal layers cross the black horn in straight lines, then arch and ripple out into the fan-shaped butt. One slanting cut makes the point.',
  },
  'lisu-crossbow': {
    zh: '弓片横穿木托，麻弦搭在两端。扳机是骨头做的，整张弩找不到一件金属。',
    en: 'A wooden bow passes through the stock with a hemp string between its tips. The trigger is bone. There is no metal anywhere.',
  },
  'manchu-platform-shoes': {
    zh: '鞋底只在脚心下面着地。木底中间收腰，越往下越宽，着地的地方比鞋身还宽，像一只马蹄。',
    en: 'Only the block beneath the arch touches the ground. It draws in at the middle, then spreads wider than the shoe itself, like a horse’s hoof.',
  },
  'yugur-head-plaques': {
    zh: '从上往下看：山形顶的宽牌，两块方银牌，中间是白珠勾出的一滴两圆，下沿两排白贝扣。再往下，窄牌用银扣一节节连着，最后是一束绿穗。',
    en: 'Read it from the top: a broad plaque with a peaked head, two square silver plates, and between them a drop over two rounds in white beads. Two rows of shell buttons close the foot. Narrow pieces follow, linked by silver clasps, down to a green tassel.',
  },
  'yugur-tassel-hat': {
    zh: '红缨从帽顶四周垂下来，线缝里露出白色的帽身。帽檐前面平伸，后面翘起。戴上这顶帽子，说明她已经出嫁。',
    en: 'Red threads hang all round the crown and part to show the white beneath. The brim is level in front and turns up behind. The hat shows that its wearer is married.',
  },
  'hui-ewer': {
    zh: '壶身像一只鸡蛋，尖顶壶盖由一圈圈铜棱叠成。短弯嘴缓缓出水，冲洗时用的始终是干净的活水。',
    en: 'The body is shaped like an egg, under a pointed lid of stacked copper rings. The short curved spout pours a thin stream, so the water for washing is always running.',
  },
  'hui-hanging-jar': {
    zh: '洗大净时，水从筒底的短管流下来，用过的水不再回到罐里。两边的耳朵套着绳子，挂上铁钩就能悬在头顶。',
    en: 'For the full ablution, water runs from the short pipe near the foot and never returns to the jar. Rope nooses round the two ears hang it overhead from an iron hook.',
  },
  'jino-sun-drum': {
    zh: '两端各有一圈木楔，像太阳的光芒。鼓皮是带毛的黄牛皮，中间磨得发白。鼓身侧面开着方形音孔。',
    en: 'A ring of pegs surrounds each end like rays of the sun. The cowhide still has its hair, worn pale in the middle. Square sound holes open on the sides.',
  },
  'tu-wheel-swing': {
    zh: '车轴竖起来，两只车轮一上一下。上轮绑着长梯，梯子转起来，绳圈便向外飞去。',
    en: 'A cart axle stands on end with a wheel above and another below. As the ladder on top spins, its rope loops fly outward.',
  },
  'tujia-reed-pipe': {
    zh: '一小节细竹，上端封着竹节。节下那片浅色的薄条就是簧，尖端微微翘起，嘴含住它吹。往下是三个方孔。',
    en: 'A short joint of thin bamboo, closed at the top. The pale strip below the joint is the reed, its tip slightly raised; the player’s lips cover it. Three square holes follow.',
  },
  'blang-bee-drum': {
    zh: '鼓像一只立着的蜂桶，两头翻下带毛的牛皮。绳子上下斜拉，两两成对。红布背带从皮耳上垂下来，鼓棒搁在鼓面上。',
    en: 'The drum stands like a bee barrel, hairy cowhide folded over both ends. Rope zigzags between the hoops in pairs. A red sash trails from its hide loops, and the stick rests on top.',
  },
  'deang-water-drum': {
    zh: '大鼓卡在两副交叉的木架上，大头朝前，鼓面抹着黄泥。鼓身上面有个小圆孔，水就从那里灌进去。',
    en: 'The large drum rests in two pairs of crossed posts, its big end forward and yellow clay on the skin. Water goes in through the small round hole on top.',
  },
  'tu-nadun-mask': {
    zh: '杀虎将黑脸金眉，头上一对长角比脸还高。红鼻子下面是咧开的大嘴，两排牙都露在外面。',
    en: 'The Tiger Slayer has a black face, golden brows and a pair of horns taller than the face itself. Below the red nose, a wide grin bares both rows of teeth.',
  },
  'maonan-wood-mask': {
    zh: '万岁娘娘满脸笑纹，两只长耳朵垂到下巴。她头上的五张小圆脸都是孩子，帽顶还画着一圈花。',
    en: 'Smile lines cover the face of the Lady of Long Life, and her ears hang to her chin. The five small round faces on her crown are children, with a row of painted flowers above.',
  },
  'dai-bamboo-house': {
    zh: '一根根柱子把家托离湿地，楼下留给牲畜和农具。沿楼梯走上去，先到前廊，再到露天的晒台。门里就是火塘。',
    en: 'Posts lift the home above damp ground, leaving room below for animals and tools. The stairs lead to a shaded porch, then an open drying deck. The hearth is just inside the door.',
  },
  'li-boat-house': {
    zh: '草顶又低又宽，像一条翻过来的船。两头都开着门，从前门能一眼望到屋后，矮泥墙躲在草檐下面。',
    en: 'The thatched roof is low and wide, like an upturned boat. Doors at both ends line up, so you can see straight through, and the low mud walls sit back under the grass.',
  },
  'ordos-headdress': {
    zh: '一圈银箍压着珊瑚珠，额前的珠帘像鹰展开的翅膀，两鬓长串缀着银花和小铃。转到背面，珊瑚串成的后帘上窄下宽。',
    en: 'Coral beads edge the silver band, and a beaded curtain spreads over the brow like a hawk’s wings. Silver flowers and bells hang at the sides. Turn it around to see the stepped coral panel.',
  },
  'xianrenzhu': {
    zh: '桦树皮一片压着一片，雨水顺着往下淌。从门洞望进去，正中是火塘，对面是最尊贵的座位。',
    en: 'Sheets of birch bark overlap to shed the rain. Through the doorway you can see the hearth and, beyond it, the seat of honor.',
  },
  'birch-bark-canoe': {
    zh: '桦皮裹住松木骨架，接缝抹上松脂。船头船尾一样尖，轻得一个人就能扛着走。',
    en: 'Birch bark wraps a pine frame. Resin seals the seams. The canoe has matching pointed ends and is light enough for one person to carry.',
  },
  'birch-bark-vessel': {
    zh: '桦皮卷成高筒，接缝剪成锯齿，一左一右咬在一起。口沿下压一圈回纹，底边长出一排云卷。',
    en: 'The bark is rolled into a tall tube, its edges cut into teeth that lock together. A key fret circles the mouth, and clouds rise from the foot.',
  },
  oren: {
    zh: '仓房架在高处，独木梯平日放倒。猎人途中若断了粮，可以取用仓里的食物，日后再归还。',
    en: 'The ladder normally lies on the ground. A hunter who runs short of food may borrow supplies from the raised store and replace them later.',
  },
  'roe-deer-hat': {
    zh: '狍子的脸贴在帽顶，正好在猎人的额头上方。黑白皮片补出眼睛，一圈厚毛围在四周。',
    en: 'The deer’s face lies over the crown, just above the hunter’s own. Scraps of black and white hide fill the eyes, and thick fur wraps the edge.',
  },
  'daur-house': {
    zh: '从屋前转到山墙一侧，还能看见窗户。沿墙向上找，烟囱独自立在屋外。',
    en: 'Follow the windows around the corner to the gable end. The chimney rises alongside the wall, clear of the thatched roof.',
  },
  'daur-hockey': {
    zh: '达斡尔人称球棍为「贝阔」，球为「朴列」。有的球用木头制成，有的用毛，夜里还有划出一道亮光的火球。',
    en: 'Daur players use a curved wooden stick and balls made of wood or hair. In a night version of the game, a glowing ball traces lines of light.',
  },
  mukulian: {
    zh: '薄薄一片钢簧夹在小巧的琴架中。轻轻一拨，声音在口腔里回荡。过去，达斡尔妇女常借它寄托思念。',
    en: 'A slender reed sits inside the metal frame. Its quiet vibration resonates in the mouth. Daur women once played it to express longing.',
  },
  'evenki-cradle': {
    zh: '摇篮中间折起，头枕处绷一块绣花布。它可以悬在梁上轻轻摇荡，迁徙时又能由驯鹿驮走。',
    en: 'An embroidered cloth supports the head. This cradle could swing from a beam and travel on a reindeer when the family moved.',
  },
  'evenki-sunflower': {
    zh: '珠石一圈圈围着皮心，边缘的毛针向外散开，像照进林间的阳光。过去，出猎的人把它带在身边祈求平安。',
    en: 'Rings of beads surround a leather center. The fringe spreads like rays of sunlight. Hunters once carried this pendant for protection.',
  },
  'evenki-reindeer-saddle': {
    zh: '鞍桥前后各一，搭在两条皮垫上。近看鞍桥顶端，还能发现一小块嵌骨装饰。',
    en: 'Two arched supports rest on padded leather. Look along the top of an arch to find a small patch of bone inlay.',
  },
  'hezhen-sled': {
    zh: '座面顺着橇身铺柳条或木板，下面两根滑木的端头弯起。凑近看柳条，绳子一根上一根下地绕过去，把它们扎在一起。赫哲人冬日出行时，由领头狗带着狗队拉橇转弯。',
    en: 'Willow rods or planks run the length of the seat above two upturned runners. Look closely at the willow: cord passes over one rod and under the next to hold them together. On winter journeys, the lead dog guides the team through each turn.',
  },
  'hezhen-storehouse': {
    zh: '木杆上晾着鱼条，旁边的小仓房也由木柱托起。离开潮湿的地面，风就能从仓底穿过去。',
    en: 'Fish dry on a rack beside the little storehouse. Tall posts lift the floor away from damp ground and let air move underneath.',
  },
  janggu: {
    zh: '两面鼓皮，一高一低。细腰两侧绳索交错，沿绳移动小皮套，就能改变鼓皮的松紧。',
    en: 'One head has a high voice and the other a low one. Leather sleeves slide along the crossed cords to adjust the tension.',
  },
  gayageum: {
    zh: '一根弦配一座「人」字形的雁柱。沿着琴面望过去，十二座雁柱斜斜排开，像空中飞过的雁阵。',
    en: 'Each string rests on its own little bridge. On the traditional twelve-string instrument, the bridges form a diagonal like geese in flight.',
  },
  sangmo: {
    zh: '帽顶的小柱可以转动。舞者一甩头，系在柱上的长飘带便在身边画出一圈又一圈。',
    en: 'A tiny spindle turns on the crown. As the dancer moves their head, the long ribbon draws circles in the air.',
  },
  'tibetan-prayer-wheel': {
    zh: '金属筒内装着经卷，筒外的短链上系一枚坠子。手腕轻转，坠子带着经筒顺时针转动。',
    en: 'A scroll rests inside the cylinder. A small weight on a chain helps the drum turn clockwise with a gentle movement of the wrist.',
  },
  'tibetan-tea-churn': {
    zh: '茶汁、酥油和盐一同入桶。提起长柄再压下，让茶汤穿过底端圆板上的四个孔，反复抽打便成了酥油茶。',
    en: 'Tea, butter and salt go into the wooden churn. Each stroke sends the mixture through four holes in the wooden disc at the bottom of the handle.',
  },
  'tibetan-lute': {
    zh: '彩绘的琴杆越往下越宽，稳稳接住葫芦似的琴箱。琴头卷过来，末端垂着一只龙头。乐手把琴挎在肩上，边弹边跳。',
    en: 'The painted neck widens into a gourd-shaped body, and the head curls over to end in a dragon. Musicians sling it from the shoulder and dance as they play.',
  },
  rawap: {
    zh: '喀什热瓦普的琴杆根部伸出一对弯角。弹响一根主奏弦，旁边的几根弦也随之共鸣。',
    en: 'Two curved horns frame the neck of this Kashgar lute. When the player plucks the melody string, neighboring strings resonate in sympathy.',
  },
  dap: {
    zh: '翻到鼓背，就能看见藏在桑木框内的一圈小铁环。指尖落在鼓面上，鼓声里便混进沙沙的响声。',
    en: 'Turn the drum over to find the iron rings inside its mulberry frame. Their rustle joins each tap of the fingertips.',
  },
  lusheng: {
    zh: '两排竹管插进木笙斗，吹气、吸气都能发声。芦笙会上，大小芦笙一起响，吹奏的人也随乐声起舞。',
    en: 'Two rows of bamboo pipes sound on both the in-breath and the out-breath. At gatherings, musicians dance as they play instruments of many sizes.',
  },
  'miao-silver-horns': {
    zh: '银片锤成一对高高的弯角，两条龙朝着正中的宝珠游去。角和银扇都用细针架在满是银花的帽子上，一走动就轻轻颤动。',
    en: 'Two dragons swim down the hammered silver horns toward a pearl. Thin pins hold the horns and fan above a crown of silver flowers, so everything trembles with each step.',
  },
  'dong-pipa': {
    zh: '小小的木琴箱，连着细长无品的琴杆。宽宽的琴头向后弯去，弦就绕在中间的通槽里。大琵琶能为叙事长歌伴奏，小琵琶则常由唱歌的人自己弹。',
    en: 'A slim fretless neck rises from a shallow wooden body to a broad head that bends back, with the strings wound inside its open slot. Large lutes accompany long narrative songs. Singers often play the smaller ones themselves.',
  },
  'dong-drum-tower': {
    zh: '层层飞檐像一株杉树，立在侗寨中央。楼顶的鼓声一响，寨里人便聚到楼下的火塘边，议事、歇脚、唱歌。',
    en: 'The eaves rise like branches of a fir. A drum calls the village to the open hall below, where neighbors gather by the hearth to talk and sing.',
  },
  ger: {
    zh: '撑开网格状的哈那，架起椽杆，覆上毛毡，一座草原上的家就有了轮廓。夏天掀起围毡，风便从脚边吹进来。',
    en: 'Lattice walls unfold beneath a crown of roof poles. In summer, herders roll up the felt at the base to let the breeze through.',
  },
  'miao-stilt-house': {
    zh: '在雷公山一带，木楼顺着山势而建。后半坐在石基上，前半伸向坡外，由一排长木柱撑住。',
    en: 'In the Leigong Mountains, these homes follow the slope. Stone supports the uphill side and tall wooden posts carry the rooms over the hillside.',
  },
  'dong-wind-rain-bridge': {
    zh: '青石桥墩托起一条长廊，亭子沿河面一字排开。过河的人可以在檐下避雨，也可以坐一会儿再赶路。',
    en: 'Stone piers support a roofed walkway across the river. Travelers pause in its pavilions to rest or wait out the rain.',
  },
  sulde: {
    zh: '矛尖之下，公马鬃从金属圆盖里密密垂落，用皮条束住。黑苏力德象征战争与守护，每年大祭时要为它添缨。',
    en: 'Below the spear, stallion’s mane falls thickly from a metal cap, held by hide straps. The black banner stands for war and protection, and fresh hair is added at the great yearly rite.',
  },
  sihu: {
    zh: '四根长弦轴从背后穿过琴杆，弦绕在前面的细端。弓毛分成两股，一直夹在弦与弦之间，放下琴也不取出来。',
    en: 'Four long pegs run through the neck from behind, with the strings wound on their front tips. The bow’s two hanks of hair stay threaded between the strings even at rest.',
  },
  tovshuur: {
    zh: '琴箱肩窄底宽，像一只酸奶壶，音孔外画着一个轮子。两根弦，没有品，一弹起来，人们就跳起萨吾尔登。',
    en: 'The body narrows at the shoulder like a yogurt jar, with a wheel drawn around its sound hole. Two strings and no frets are enough to set people dancing.',
  },
  'morin-khuur': {
    zh: '马头弯着脖子，垂在琴杆顶上，颈后刻着一绺绺鬃毛。两只粗大的弦轴一左一右，各管一根马尾弦。',
    en: 'The carved horse arches its neck and hangs its head above the strings, with a mane cut in locks behind. Each of the two stout pegs tunes one horsehair string.',
  },
  hulusi: {
    zh: '葫芦柄上直接开了吹口。两边的副管削出一条竹片，贴着主管扎紧。正面六个按音孔，第七个藏在背面。',
    en: 'The gourd’s own stem is the mouthpiece. Each side pipe ends in a strip of bamboo tied against the melody pipe. Six finger holes face front, and the seventh hides behind.',
  },
  'she-bamboo-hat': {
    zh: '从笠尖往下看，深色折纹刚好围成一圈。把斗笠翻过来，能看见两条绸带从哪里系上竹圈。',
    en: 'Trace the dark zigzag around the peak. Turn the hat over to see where the two silk ties meet the bamboo hoop.',
  },
  'li-tube-skirt': {
    zh: '先找一找横纹和格纹之间的小人。顺着一双双弯曲的手臂绕到裙背，人纹在接缝处又连回了起点。',
    en: 'Find the figures between the stripes and checks. Follow their bent arms around the skirt to see where the pattern meets again.',
  },
  'jingxi-ball': {
    zh: '十二片绣瓣，十二个月的祝福。靖西的绣娘把布瓣一片片填实，叶尖对叶尖，缝出一颗圆球。',
    en: 'Twelve panels carry good wishes for the twelve months. Embroiderers in Jingxi fill each leaf of cloth and stitch the tips together.',
  },
  'ximeng-drum': {
    zh: '鼓面像屋檐一样伸出去，底下的鼓身细高。绕着鼓沿看，青蛙一只背着一只，都朝同一个方向走。鼓耳上端分成两叉，留出三角形的孔。',
    en: 'The face juts out like an eave over a slender body. Around the rim, frogs ride on one another and all head the same way. Each handle forks at the top and leaves a triangular hole.',
  },
  'zhuang-bronze-drum': {
    zh: '四只青蛙站在鼓沿，都朝着同一个方向。转到底下看，鼓里是空的。',
    en: 'Four frogs stand around the rim, all facing the same way round. Look from below and the drum is hollow.',
  },
  'miao-silver-bracelet': {
    zh: '从宽处的编纹顺着镯身看，两边的银丝逐渐收紧，一圈圈缠住背面那截光亮的银弧。',
    en: 'Follow the chevrons towards either end. The weave narrows into two coils that meet a smooth arc of silver at the back.',
  },
  'miao-silver-collar': {
    zh: '银线沿着前半圈互相旋绕，到了两侧，粗股收进密密的缠丝。转到颈后，可以看见两端相接的活扣。',
    en: 'The strands twist around each other at the front and disappear into closely wrapped wire on each side. Turn the collar to see where the two ends fasten.',
  },
  'dai-elephant-drum': {
    zh: '鼓腰细长，车出一圈圈棱，鼓尾像一只扁盘。舞者肩挎长鼓，膝盖随着鼓点一起一伏，模仿大象缓步行走。',
    en: 'Ridges circle the narrow waist above a flat, round foot. With the drum slung from one shoulder, dancers move to its beat in the measured steps of an elephant.',
  },
  'hani-mushroom-house': {
    zh: '厚厚的草顶像蘑菇伞，架在封了泥的屋顶上。前廊和耳房顶上是平的，谷子就摊在那里晒。',
    en: 'The thick thatch sits like a mushroom cap above a roof sealed with earth. The porch and side wing are flat on top, and grain is spread there to dry.',
  },
  'bai-tie-dye-cloth': {
    zh: '从中心那朵花往外看，花瓣一圈套着一圈。每片白花都是扎紧了没染上的布，周围泛着一层浅蓝。转到背面，花纹一样清楚。',
    en: 'Start at the flower in the middle and follow the petals outward, ring by ring. Each white shape is cloth that was bound too tight to take the dye, with a paler blue around it. Turn to the back and the pattern is just as clear.',
  },
  'yi-four-string': {
    zh: '转到侧面看龙头：张着嘴朝前，两只角往后翘。一排高高的品从短琴颈一直排到面板上，面板上还镂了四朵小花，那是音孔。换成小平头，琴就短了一截。',
    en: 'Look at the dragon from the side: mouth open, facing forward, horns swept back. The tall frets run from the short neck right on to the board, and the four small flowers cut through it are the sound holes. With a plain head the lute is noticeably shorter.',
  },
  'hezhen-fish-skin-coat': {
    zh: '衣身和袖子都是一条条鱼皮竖着拼起来的。长袍前面素净，花纹都在背后，转过去就能看到一朵朵深色的云，左右成对。腰间没有接缝，也不系带。换成短衣，领子会立起来，衣襟上多了鱼皮绳扣。',
    en: 'Body and sleeves are pieced from upright strips of fish skin. The robe is plain in front and saves its ornament for the back, so turn it around for the dark clouds laid out in mirrored rows. It has no waist seam and no belt. Switch to either jacket for a standing collar and knotted cords.',
  },
  'tibetan-wooden-bowl': {
    zh: '细细的木纹绕过低低的碗腹，一直收进碗心。翻过碗来，足底微微拱起，只有一圈窄边落在桌面上。',
    en: 'Fine burl grain curls across the shallow bowl. Turn it over to see how the base arches away from the table, leaving only a narrow ring in contact.',
  },
  'yengisar-pottery-jar': {
    zh: '一圈细长的菱格围住罐腹。顺着罐肩往上，细颈托起圆盖，盖顶收成一枚小小的尖钮。',
    en: 'Slender diamonds circle the belly. Above the rounded shoulder, a narrow neck supports a domed lid with a pointed knob.',
  },
  'yi-lacquer-dish': {
    zh: '盘里一圈圈小弧形叫指甲纹，黄漆勾边，黑漆作底，一直排到盘心的红点。口沿那圈锯齿红黄相间。',
    en: 'The small arcs ringing the inside are called the fingernail pattern. Yellow outlines them on black, down to a red spot at the centre. Red and yellow teeth run round the rim.',
  },
  'mongolian-deel': {
    zh: '从立领沿着纽扣往下看，衣襟向穿着者右侧斜去。转到背面，可以看到绸带怎样收住腰间的布料。',
    en: 'Follow the buttons from the collar to the wearer’s right. Turn the robe around to see how the sash gathers the fabric.',
  },
  'uyghur-doppa': {
    zh: '四道棱从四角升到帽顶，不戴时就沿着它们折平。从上往下看，每片帽坯上绣着一颗弯尾的巴旦木，一共四颗。换成串珠花帽，花叶都是一粒粒米珠钉出来的。',
    en: 'Four ridges climb from the corners to the crown, and the cap folds flat along them. From above you can count four curved almonds, one to a panel. Switch to the pearl cap and the leaves and blossoms are sewn bead by bead.',
  },
  'uyghur-flower-felt': {
    zh: '把染过色的羊毛铺成花样，再一遍遍擀压。四角的小花呼应着毡心的团花，细密的菱纹围成一圈。',
    en: 'Dyed wool is laid out in patterns and rolled repeatedly. Small blossoms echo the central flower, framed by a row of diamonds.',
  },
  'kyrgyz-komuz': {
    zh: '看琴杆：一个品也没有，音高全凭手指找。三个弦轴都插在琴头同一侧。再转到侧面，整把琴只有三厘米厚。',
    en: 'Look at the neck: not a single fret, so the fingers must find every note. All three pegs are on one side of the head. Turn it edge-on and the whole instrument is only three centimetres thick.',
  },
  'uyghur-qalun': {
    zh: '从上往下看，左边是一道弯弯的曲边，弦就从前到后越来越短。绕到左侧，能看到上下两排弦轴，一根弦一个。面板上那道弯弯的长琴码，底下挖成一个个小拱。数一数，默认是 32 根弦，两根一组。换成「铁钉轴」，弦绕在竖着的小铁钉上，一根弯铁条架在七个小木墩上，托住所有的弦。',
    en: 'Look from above: the left side curves, so the strings grow shorter from front to back. Go round to the left and you will find two rows of pegs, one for every string. The long curved bridge on the board is cut into small arches below. There are 32 by default, in pairs. Switch to iron pins and the strings wind on small upright pins, all carried by one bent iron strip on seven little feet.',
  },
  dombra: {
    zh: '换一换琴身：江布尔式是梨形，背面圆鼓；阿拜式圆肩平底，背面是平的。转到琴头背后，能看到两个弦轴的把手，弦绕在从正面露出来的那一头。',
    en: 'Switch the body: the Jambyl is a pear with a rounded back, the Abai has round shoulders, a straight foot and a flat back. Behind the head you will find the grips of the two pegs. The strings wind on the ends that come out in front.',
  },
  'uyghur-tanbur': {
    zh: '北疆式的琴杆上缠着 18 个品，再往下还有一排短品，直接粘在面板上。换成南疆式，这排短品没有了，面板上多了两个水滴形音孔。五根弦分成「二、一、二」三组。',
    en: 'The northern form has 18 frets tied round the neck and then a row of short ones glued to the board itself. Switch to the southern form and that row disappears, while two teardrop sound holes open in the board. The five strings are grouped two, one, two.',
  },
  'kazakh-kobyz': {
    zh: '往上半截里看，整块木头挖成了一个空碗，没有盖。皮只蒙在下半截，中间伸出一个尖角。转到背后，能看见两股马尾弦穿过琴头，绕在弦轴上。',
    en: 'Look into the upper half: the block is hollowed into a bowl and left uncovered. Skin covers only the lower half and rises to a point in the middle. From behind you can see the two horsehair strands pass through the head and reach the pegs.',
  },
  'uyghur-dutar': {
    zh: '转到侧面看，琴箱几乎和正面一样宽，像半个瓜。全琴只有两根弦、两个弦轴，一个朝前，一个朝左。把长度拉短，就是民间常见的小都塔尔。',
    en: 'Turn it sideways: the bowl is almost as deep as it is wide, like half a melon. There are only two strings and two pegs, one facing forward and one pointing left. Shorten it to get the small dutar more common at home.',
  },
  'uyghur-satar': {
    zh: '十三根弦里，弓只碰最右边的铜弦。看琴码：它斜着放，右端翘起来，把这根弦托得最高。左侧六根细弦走不到琴头，半路就钻进琴杆，系在下面的小弦轴上。',
    en: 'Of thirteen strings, the bow touches only the brass one at the right. Look at the bridge: it lies at a slant, and its raised end lifts that string highest. Six thin strings on the left never reach the head. They dive into the neck partway up and tie to the lower pegs.',
  },
  'uyghur-aijieke': {
    zh: '圆箱上深浅木条相间，深色的开着小圆孔，往里看能见到绷着的皮膜。底下那弯月牙是架在腿上用的。切到「哈密艾捷克」，琴箱变成细长的筒，弓毛从两根弦中间穿过，底下还藏着十根共鸣弦。',
    en: 'Light and dark staves alternate round the body. Look through the small holes in the dark ones to find the skin stretched inside. The crescent at the foot rests on the player’s thigh. Switch to the Hami form for a narrow tube, a bow threaded between two strings, and ten more strings hidden beneath.',
  },
  'uyghur-khushtar': {
    zh: '先看琴头，一只百灵鸟正仰着头。再看琴颈左边，七个小弦轴拉着七根细弦，它们从主弦底下穿过，不用弓碰也会响。琴腰两侧的凹窝，是给弓让路的。',
    en: 'Start at the top, where a skylark lifts its head. Seven small pegs on one side of the neck hold thin strings that pass beneath the main four and ring without being touched. The scoops at the waist make room for the bow.',
  },
  'uyghur-atlas-silk': {
    zh: '花纹在织之前就染好了：把经线扎紧，一遍遍下染缸，再上机织。颜色顺着丝线洇开，边缘便参差像羽毛。凑近看，每种颜色都只沿着经线走。',
    en: 'The pattern exists before the cloth does. Warp threads are tied, dyed again and again, then woven. Colour creeps along the silk and leaves feathery edges. Look closely: every colour follows the warp.',
  },
  'uyghur-aywan-house': {
    zh: '屋顶正中高出一截，四面都是花格窗，底下就是中厅。揭开屋顶，能看见厅里的四根柱子和角上的土炕。',
    en: 'The middle of the roof stands higher, with lattice windows on all four sides. Below it lies the hall. Lift the roof to see its four posts and the platforms in the corners.',
  },
  'kazakh-syrmak-felt': {
    zh: '两块方格一阴一阳：左边白地黑角，右边黑地白角。每格四对羊角朝着中心，外圈的角纹也和深色毡互相咬住。',
    en: 'The two panels trade colors: dark horns on white at the left, white horns on dark at the right. Four pairs of horns point to the center of each, and the hooked border locks into the dark felt.',
  },
};

// Keep the exhibit label in sync with the visible parts. The longer
// cultural note still describes the full family of forms.
const variations: Record<string, (p: AnyParamValues) => Localized | undefined> = {
  'miao-silver-horns': p => {
    if (p.style === 'phoenix') return p.fan === false ? {
      zh: '取下四根银片，平阔的两臂一眼就看清了。角端不收尖，各顶着一个带齿的圆轮。',
      en: 'With the four strips taken away, the broad arms stand out. They end bluntly, each under a toothed wheel.',
    } : {
      zh: '四根高银片竖在两角之间，片上落着凤鸟，顶端停着蝴蝶。角端平阔，各顶一个带齿的圆轮。',
      en: 'Four tall strips rise between the horns, with phoenixes on them and butterflies at the tips. Each blunt horn ends in a toothed wheel.',
    };
    if (p.crown === false) return {
      zh: '取下银帽，可以看到银角下沿的两根细针。平时它们就插在帽子上，把整副银角架起来。',
      en: 'Without the crown, the two thin pins under the horns come into view. They slot into the silver cap and carry the whole piece.',
    };
    if (p.fan === false) return {
      zh: '两角之间空着，更显得弯角又高又阔。角尖插着白鸡羽，随脚步轻轻摇曳。',
      en: 'With nothing set between them, the horns look taller and wider still. White chicken feathers sway at the tips with every step.',
    };
    return undefined;
  },
  'morin-khuur': p => {
    if (p.headStyle === 'abstract') return {
      zh: '几个平面就削出了弯颈、马脸和一对竖起的耳朵。两根马尾弦从系弦板出发，越过码子，绕到弦轴上。',
      en: 'A few flat cuts give the arched neck, the long face and the pricked ears. Two horsehair strings run from the tailpiece over the bridge to the pegs.',
    };
    if (p.soundboard === 'scroll') return {
      zh: '音孔不是弯钩，而是断成几段的卷草。面板四角也嵌着黑色卷草，外面围一道细线，这是内蒙古的琴常见的样子。',
      en: 'The sound holes are cut as broken scrolls, not hooks. Black scrolls fill the corners inside a fine line, a look common on Inner Mongolian fiddles.',
    };
    if (p.soundboard === 'painted') return {
      zh: '深色皮面正中画着团寿，四角爬满卷草，侧板上也有。两根弦越过码子，一直拉到琴箱下沿。',
      en: 'A round longevity sign sits in the middle of the dark skin, with scrolling vines in the corners and along the sides. Both strings cross the bridge and run down to the lower edge of the box.',
    };
    if (p.soundboard === 'skin') return {
      zh: '老式的琴在箱口绷一张皮，不开音孔。弯颈的马头下面，两只粗大的弦轴各管一根马尾弦。',
      en: 'Older fiddles have a skin stretched over the box and no sound holes. Below the arched horse’s head, each stout peg tunes one horsehair string.',
    };
    return undefined;
  },
  sulde: p => {
    if (p.tip === 'trident') return {
      zh: '三支叉尖做成火焰的样子，下面垂着浓密的公马鬃。苏力德是神圣之物，人们向它敬献哈达和奶食。',
      en: 'Three prongs end in flames above a thick fall of stallion’s mane. The banner is sacred, and people offer it silk scarves and dairy foods.',
    };
    return undefined;
  },
  'birch-bark-canoe': p => {
    if (p.paddle === false) return {
      zh: '空船里看得清骨架：顺条贴着桦皮，肋条一根根横压在上面，四根横撑拉住船帮，全用木钉固定。',
      en: 'The empty hull shows its frame. Long strips lie on the bark, ribs cross them, and four thwarts hold the sides, all fixed with wooden pegs.',
    };
    return undefined;
  },
  'lele-cart': p => {
    if (p.type === 'covered') return {
      zh: '车架上罩起拱形毡篷，前面开一扇小门。迁徙路上，老人孩子和贵重物品都在篷里。',
      en: 'An arched felt hood covers the frame, with a small door in front. On the move it shelters people and valuables.',
    };
    if (p.type === 'water') return {
      zh: '车架上横卧一只大木桶，上面有注水口，后面有出水嘴。草原上取水路远，全靠它拉水。',
      en: 'A large wooden barrel lies on the frame, filled from the top and drained at the back. It carries water home across the steppe.',
    };
    return undefined;
  },
  ger: p => {
    if (p.felt === 'rolledUp') return {
      zh: '夏天把围毡下沿卷起来，风从哈那的格子里穿过去，包里就凉快了。',
      en: 'In summer the lower felt is rolled up, and air flows in through the wooden lattice to keep the ger cool.',
    };
    if (p.flap === 'closed') return {
      zh: '夜里或下雨时，拉过方形盖毡盖住天窗，四角顺着屋顶垂下，包里就暖和了。',
      en: 'At night or in rain, a square felt is drawn over the crown, its corners lying on the roof to keep the warmth in.',
    };
    return undefined;
  },
  'daur-house': p => {
    if (p.bays === 'two') return {
      zh: '两间房也有七扇窗：西屋南墙三扇、西山墙两扇，门的两侧各一扇。烟囱只立在西边。',
      en: 'Even a two-room house has seven windows: three to the south, two in the west gable and one on each side of the door. A single chimney stands to the west.',
    };
    return undefined;
  },
  'tibetan-lute': p => {
    if (p.head === 'plain') return {
      zh: '素面琴头向后弯成半弧，两侧各有三根弦轴。顺着弦往下看，六根弦两两并排，越过琴码。',
      en: 'The plain head curves back in a half circle, with three pegs on either side. Follow the six strings down to the bridge in three pairs.',
    };
    if (p.ornament === false) return {
      zh: '去掉彩绘，能看清琴杆在音箱上方逐渐展宽。琴头向后弯，末端的龙头又向前卷回。',
      en: 'Without painted trim, the flare of the neck above the body stands out. The head bends back, then curls forward into a dragon.',
    };
  },
  rawap: p => {
    if (p.pegbox === 'straight') return {
      zh: '弦槽顺着琴杆平直伸出，T 形弦轴分在左右。琴杆根部的一对月牙弯角，弯向蒙皮的小音箱。',
      en: 'The peg box runs straight on from the neck, with T-shaped pegs on either side. At the other end, two crescent horns curve back toward the skin-covered bowl.',
    };
    return undefined;
  },
  sihu: p => {
    if (p.size === 'bass') return {
      zh: '说书艺人的大四胡，琴筒又粗又长，声音低沉。老式琴杆能拆成两截，方便骑马时带着走。',
      en: 'This big, deep-voiced fiddle belongs to the storyteller. The old kind has a neck that comes apart in two, to travel on horseback.',
    };
    if (p.bow === false) return {
      zh: '四根长弦轴从背后穿过琴杆，弦绕在前面的细端。琴杆中间的一圈线绳把四根弦拢向琴杆。',
      en: 'Four long pegs run through the neck from behind, with the strings wound on their front tips. A loop of cord halfway down draws the strings toward the neck.',
    };
    return undefined;
  },
  tovshuur: p => {
    if (p.soundboard === 'skin') return {
      zh: '琴箱口绷着一张山羊皮，正面不开孔。转到背后，可以看到底板上的四个圆音孔。',
      en: 'Goatskin is stretched over the front, with no opening in it. Turn the lute around to find four round sound holes in the back.',
    };
    if (p.body === 'waisted') return {
      zh: '圆圆的琴箱往上收出一道腰，到琴杆跟前又挑出一对尖肩。面板中间一个小圆孔，四道弧形的孔围着它。',
      en: 'The round body draws in to a waist, then flicks out into two pointed shoulders below the neck. Four curved slots surround a small round hole in the face.',
    };
    if (p.body !== undefined && p.body !== 'jar') return {
      zh: '托布秀尔的琴箱没有定式，各地各家做法不同。相同的是两根弦和一根没有品的细长琴杆。',
      en: 'No two makers shape the body quite alike. What they share is a pair of strings and a slender neck without frets.',
    };
    return undefined;
  },
  tulga: p => {
    if (p.style === 'openwork') return {
      zh: '筒身镂出一圈叶形的孔，火光从孔里透出来。腿顶向外卷，下面的火撑台接住落灰。',
      en: 'Firelight shows through a row of leaf-shaped openings. The arms curl outward at the top, and a footed tray below catches the ash.',
    };
    if (p.cauldron === false) return {
      zh: '锅取下来了，看得见铁腿比最上面一道圈还高出一截。祭火时，祭品就挂在这几根撑手上。',
      en: 'With the pot lifted off, the bars stand well clear of the top hoop. At the fire offering, the gifts are hung from these arms.',
    };
    return undefined;
  },
  'birch-bark-vessel': p => {
    if (p.form === 'bowl') return {
      zh: '一整块桦皮折起四角，不用拼底，盛汤也不漏。碗底还是方的，一圈薄木条把碗口绷成了圆形。',
      en: 'One sheet of bark is folded up at the corners, so there is no bottom seam to leak. The base stays square while a wooden hoop pulls the rim round.',
    };
    if (p.form === 'box') return {
      zh: '扁长的盒子，适合放针线和首饰。' + (p.lid === false ? '口里衬着一圈浅色桦皮，盖子就扣在它上面。' : '盖子比盒身宽出一点，两头用皮条系住。'),
      en: 'A long, low box for needles, thread and jewelry. ' + (p.lid === false ? 'The lid closes over a pale collar of bark inside the rim.' : 'Thongs at both ends hold down its slightly wider lid.'),
    };
    if (p.form === 'basket') return {
      zh: '篓底是方的，往上慢慢变圆。前面穿着一根长绳，采野果时提着走。',
      en: 'The basket starts square at the foot and grows round toward the mouth. A long cord in front serves to carry it home full of berries.',
    };
    if (p.pattern === 'none') return {
      zh: '桦皮卷成高筒，接缝剪成锯齿，一左一右咬在一起。器身不压花，树皮的颜色就是装饰。',
      en: 'The bark is rolled into a tall tube, its edges cut into teeth that lock together. Left plain, it shows only the color of the bark.',
    };
    if (p.pattern === 'bands') return {
      zh: '桦皮卷成高筒，接缝剪成锯齿，一左一右咬在一起。口沿下压着一圈回纹。',
      en: 'The bark is rolled into a tall tube, its edges cut into teeth that lock together. A key fret circles it just below the mouth.',
    };
    return undefined;
  },
  'mongolian-knife': p => p.hanging === 'cord' ? {
    zh: '丝绳穿过挂牌，' + (p.flintSteel === false ? '垂下刀鞘。' : '分别垂下刀鞘和火镰。') + '绳上打了结，穿着绿珠，一对长流苏落在鞘边。',
    en: 'Silk cord runs from the silver ' + (p.flintSteel === false ? 'mount to the sheath.' : 'mounts to the sheath and the fire steel.') + ' Below a knot and green beads, two long tassels fall beside the knife.',
  } : p.chopsticks === false && p.flintSteel !== false ? {
    zh: '细长的鞘里插着一把刀。旁边的皮夹装火石和火绒，底边那条弧形钢用来打火。',
    en: 'A slim sheath holds the knife. The pouch beside it carries flint and tinder; its bowed steel edge strikes the spark.',
  } : p.flintSteel === false ? {
    zh: '出门在外，刀总挂在腰间。吃肉时抽出来割，用完再插回鞘里。',
    en: 'On the road, the knife and its sheath travel at the waist. The blade comes out to carve meat, then slides back into place.',
  } : undefined,
  'roe-deer-hat': p => p.antlerMaterial === 'fur' && p.antlers !== false && p.flaps !== 'down' ? {
    zh: '头顶这两根短角是毛皮卷成的，软的，不是真狍角。蓬松的毛边翻上来，围住狍脸。',
    en: 'The two short horns on top are rolled from fur, soft to the touch, not real antlers. A deep ruff is turned up around the face.',
  } : p.flaps === 'down' ? {
    zh: '帽耳放下来，护住耳朵、两腮和后颈，只露出脸。' + (p.embroidery ? '额前那块黑皮上绣着一对云卷。' : ''),
    en: 'With the flaps down, only the face is left open to the cold.' + (p.embroidery ? ' A pair of cloud scrolls is stitched to the black hide above the brow.' : ''),
  } : undefined,
  xianrenzhu: p => {
    if (p.cover === 'frame') return {
      zh: '人已经迁走，围子也驮在马背上带走了。木杆留在原地，等下次回来，或者留给别的猎人。',
      en: 'The household has moved on with its coverings. The poles stay for its return, or for the next hunter who passes.',
    };
    if (p.cover === 'roeHide') return {
      zh: '几十张狍皮缝成厚实的围子，从头到脚裹住木杆。入冬以后，烟从顶上的口子冒出去。',
      en: 'Dozens of roe-deer hides are sewn into a thick winter cover. Smoke from the hearth leaves through the opening at the top.',
    };
  },
  ovoo: p => {
    if (p.center === 'pole') return {
      zh: '石堆顶上只立一根木杆，哈达一条条缠上去，几乎看不见木头。请顺时针绕行，不要取走石头。',
      en: 'Silk scarves wind up a single pole until the wood almost disappears. Walk around the cairn clockwise, and never take a stone.',
    };
    if (Number(p.tiers) > 1) return {
      zh: '石头一层层往上收，最上面才是圆锥形的石堆，旗杆和树枝就插在那里。请顺时针绕行，不要攀爬。',
      en: 'Stone tiers step inward to a small cone, where the pole and branches stand. Walk around it clockwise, and never climb it.',
    };
  },
  'milk-tea-pot': p => {
    if (p.shape === 'kettle') return {
      zh: '矮矮的圆壶身，顶上弯着一道提梁，拎起来就能倒茶。它和高身的东布壶不是同一种器物。',
      en: 'A handle arches over this low, round kettle. It is a different vessel from the tall banded jug.',
    };
    if (p.mouth === 'collar') return {
      zh: '壶身上细下粗，口上立着一截筒形高领，围住壶口的大半圈，靠把手的一侧敞开。看前沿那个小尖，倒茶就朝这边。',
      en: 'The body narrows upward to a tall upright collar that wraps most of the mouth and opens on the handle side. Look for the small peak at the front, the side you pour from.',
    };
    if (p.mouth === 'lid') return {
      zh: '壶身上细下粗，像一截圆锥，口上压着扁圆的盖子。许多这样的壶没有嘴，揭开盖直接倒。',
      en: 'The body narrows upward beneath a flat round lid. Many jugs like this have no spout and pour straight from the mouth.',
    };
    if (p.handle === 'chain') return {
      zh: '壶侧没有把手，一条长链从口箍垂到下腹，提起来就能走。壶口朝前高高翘起，对着链子的一侧最低。',
      en: 'Instead of a handle, a long chain hangs from the rim band to the lower body. The collar sweeps up in front and is lowest on the side of the chain.',
    };
    if (p.spout === 'none') return {
      zh: '这把壶没有嘴，奶茶就从高高翘起的壶口倒出来。把手在另一侧，正对着壶口的低处。',
      en: 'With no spout, the tea pours over the high side of the collar. The handle sits behind, where the rim is lowest.',
    };
    if (p.spout === 'straight') return {
      zh: '直嘴从壶身中段斜伸向上，与僧帽口的高处朝向同一侧。另一侧的把手用两枚铜座固定。',
      en: 'The straight spout rises toward the high side of the collar. Two mounts hold the handle on the opposite side.',
    };
  },
  'blang-ding': p => {
    if (p.body === 'peach') return {
      zh: '桃形琴箱上端收窄，下端圆阔，像一颗倒挂的果子。四根弦仍从琴尾直通方琴头。',
      en: 'The peach-shaped body narrows toward the neck and swells below. Four strings still run from the tail to the square head.',
    };
    if (p.body === 'melon') return {
      zh: '琴箱上下两瓣差不多宽，中腰收进去。一簇小音孔正好开在腰上，通进挖空的木腔。',
      en: 'Two lobes of nearly equal width meet at a narrow waist. A cluster of small holes at the waist opens into the hollowed wood.',
    };
  },
  'pumi-striped-sash': p => {
    if (p.cloth === 'plain') return {
      zh: '这条是本色粗布，料子软，缠在腰上起了一道道横褶。',
      en: 'This sash is soft undyed cloth, and winding it round the waist has left creases all the way round.',
    };
    if (p.fringe === false) return {
      zh: '带头的线穗掖了进去，条纹看得更完整。',
      en: 'With the fringe tucked away, the stripes can be followed all the way round.',
    };
    return undefined;
  },
  'pumi-goat-lute': p => {
    if (p.head === 'flat') return {
      zh: '旧式琴头是平的，没有雕刻。琴箱仍蒙着羊皮，四根弦沿着细长的琴颈一路向上。',
      en: 'The older head is flat and uncarved. Sheepskin still covers the body, with four strings along the slender neck.',
    };
    if (p.body === 'round') return {
      zh: '这把琴的琴箱是圆的，蒙着羊皮。顺着长琴颈往上，琴头是一只卷角的绵羊。',
      en: 'This one has a round body covered with sheepskin. Follow the long neck up to the ram at the top.',
    };
  },
  'nu-dabiya': p => {
    if (p.body === 'oval') return {
      zh: '琴身是椭圆的，底边切平。方方的琴头比琴杆宽出一截，四根弦轴从两边插进去。',
      en: 'This body is an oval cut flat at the base. The square head is wider than the neck, with two pegs entering from each side.',
    };
    if (p.body === 'trapezoid') return {
      zh: '音箱两侧直直地张开，像一块上窄下宽的木楔。指板上没有品，手指凭位置找音。',
      en: 'Straight sides give the body the shape of a wedge. With no frets, the player finds each note by position.',
    };
    if (p.holes === 'four') return {
      zh: '面板上只有四个小圆孔，声音从这里传出。指板没有品，琴头向后折去。',
      en: 'Four small round holes let the sound out of this board. The fingerboard has no frets and the head tilts back.',
    };
  },
  'qiang-flute': p => {
    if (p.holes === 'five') return {
      zh: '每支管上只有五个音孔，是较早的样子。两管的孔对得很齐，一指按住一对。',
      en: 'Each pipe has five holes, an earlier arrangement. They match across the pair, so one finger covers two.',
    };
  },
  'manchu-octagonal-drum': p => {
    if (p.tassels === false) return {
      zh: '去掉长穗，更容易看清拼成八边的木框。七个花形孔里都串着铜钹。',
      en: 'Without tassels, the eight joined boards are easier to see. Brass cymbals sit in seven flower-shaped openings.',
    };
    if (p.jingles === 'three') return {
      zh: '每个花形孔里串着三枚铜钹，摇起来更加细密。底边两束长穗跟着摆动。',
      en: 'Three brass cymbals share each opening for a denser shimmer. The two long tassels swing below.',
    };
  },
  'sapayi': p => {
    if (p.kind === 'horn') return {
      zh: '一支弯弯的羊角，套着两只大铁环。环子撞到的地方包了铁皮，免得把角打坏。木棒是后来常见的做法。',
      en: 'A single curved horn carries the large iron rings. Sheet iron guards it where they strike. Wooden rods later became common.',
    };
  },
  'gelao-bamboo-ball': p => {
    if (p.stick === true) return {
      zh: '旁边的青竹竿用来赶球，一头削得露出白木。球里装着石子和铜钱，滚到哪里，响到哪里。',
      en: 'The green bamboo pole drives the ball, and its end is pared to the pale wood. Pebbles and coins inside make it rattle wherever it rolls.',
    };
  },
  'mulao-coal-pot': p => {
    if (p.form === 'pan') return {
      zh: '矮矮的罐身伸出一根空心横柄，插上木把就能端着炒菜。前沿还有个小小的倒口。',
      en: 'A hollow handle projects from this low pan and can take a wooden grip. A small pouring lip interrupts the rim.',
    };
    if (p.lid === false) return {
      zh: '揭开盖子，能一直看到罐底。内壁同样乌黑，口沿只有薄薄一圈。',
      en: 'Lift off the lid and the dark interior is visible to the base. The rim is only a thin edge.',
    };
    if (p.engraving === false) return {
      zh: '没有刻纹，整只罐子乌黑光亮。釉色来自松枝的浓烟，不靠上彩。',
      en: 'Without engraving, the pot is one glossy black form. The colour comes from pine smoke, not paint.',
    };
  },
  'medog-stone-pot': p => {
    if (p.surface === 'chiselled') return {
      zh: '外壁也留着一道道粗凿痕，还没有磨平。',
      en: 'The outside still carries its coarse chisel marks and has not been rubbed smooth.',
    };
    if (p.lid === 'none') return {
      zh: '掀开石盖，内壁一圈竖纹都是凿子留下的。',
      en: 'With the lid off, the upright chisel marks show all round the inside.',
    };
    if (p.base === 'round') return {
      zh: '圆圆的锅底往里收，更贴近火苗。锅耳从石壁上直接凿出来，没有接缝。',
      en: 'The base curves inward to meet the flames. The lugs were cut straight from the stone wall, without a join.',
    };
    if (p.hearth === false) return {
      zh: '离开灶石，平平的锅底看得更清楚。两只锅耳和锅身本是一块石头。',
      en: 'Away from the hearth, the flat base is easier to see. Both lugs belong to the same block as the pot.',
    };
  },
  'derung-bamboo-bag': p => {
    if (p.display === 'hung') return {
      zh: '挎绳系在口沿两侧，挂起来时拉成一个尖角。底下看得见托住方底的竹框。',
      en: 'The cord is tied to both sides of the rim and pulls to a point when the basket hangs. A bamboo frame holds the oblong base below.',
    };
    if (p.stripes === false) return {
      zh: '外壁不加染色篾片，只见一经一纬交错的编纹。',
      en: 'No dyed splints here, only the over-and-under pattern of the weave.',
    };
    return undefined;
  },
  'achang-husa-knife': p => {
    if (p.style === 'small') return p.display === 'beside' ? {
      zh: '小佩刀的刀背笔直，刃口斜斜收成尖。刀柄密密缠着藤皮，越往后越细。',
      en: 'The small knife has a straight back, and its edge slants up to the point. Split cane winds closely round the tapering grip.',
    } : {
      zh: '小佩刀插在深色木鞘里，鞘身箍着几道藤皮。朱红棉绳缠在上段，绳头打了结垂下来。',
      en: 'The small knife sits in a dark wooden sheath banded with cane. Red cord binds the upper part, and its knotted ends hang down.',
    };
    if (p.style === 'enamel') return p.display === 'beside' ? {
      zh: '景颇长刀出了鞘。鞘面点着一串串彩点，红织带和绒球垂在鞘边。',
      en: 'The Jingpo long knife is drawn. Strings of enamel dots run down its sheath, and the red sling and pompons hang beside it.',
    } : {
      zh: '景颇长刀的鞘面点着红、绿、白的彩点，上半截裹着红布。宽宽的红织带下面垂着线穗，还有两串彩色绒球。',
      en: 'Red, green and white dots run down the sheath of this Jingpo long knife, and red cloth wraps its upper part. A tassel and two strings of bright pompons hang from the broad red sling.',
    };
    if (p.style === 'short') return p.display === 'beside' ? {
      zh: '短刀出了鞘，刀叶尖而直。柄中段绕着银丝，往刀口方向收细，好让手握紧。',
      en: 'The dagger is out of its sheath, its blade straight and pointed. Silver wire winds round the grip, which narrows toward the blade.',
    } : {
      zh: '短刀连柄带鞘都包着银。鞘口錾一朵团花，往下盘着一条龙，龙身弯弯曲曲一直绕到鞘底。',
      en: 'Silver covers both hilt and sheath. A rosette sits near the mouth, and below it a dragon winds down to the end.',
    };
    if (p.style === 'wooden') return p.display === 'beside' ? {
      zh: '宽刀叶到头是齐的，中间凹进去像燕尾。旁边的木鞘只有一面，靠藤箍兜住刀。',
      en: 'The broad blade ends square, notched like a swallow’s tail. The sheath beside it covers one side only, and rattan bands hold the blade in.',
    } : {
      zh: '木鞘只护住刀的一面，正面露着刀叶，用一道道藤箍兜住。鞘口裹着红毛线，背带挎在肩上，根部垂着彩色绒球。',
      en: 'The wooden sheath covers one side only. The blade shows in front, held by bands of rattan. Red wool wraps the top, where the shoulder sling starts, and bright pompons hang there.',
    };
    if (p.display === 'beside') return {
      zh: '刀已出鞘，刀叶窄长，尖头朝下。蒜头形的柄头起着一圈棱。',
      en: 'Drawn from the sheath, the blade is long and narrow, point down. Ribs run round the garlic-shaped pommel.',
    };
    if (p.silverColor === '#c49a4a') return {
      zh: '这款佩刀的刀柄和鞘都调成了黄铜色。柄头一圈棱线收向顶端，缠绳的末端垂着长穗。',
      en: 'The handle and sheath have a brass tone here. Ridges taper to a point on the pommel, and a long tassel hangs from the binding.',
    };
    return undefined;
  },
  'jingpo-horn-oboe': p => {
    if (p.bell === 'wood') return {
      zh: '这只喇叭口是木头掏的，外面涂黑，口内留着木色，腰上凸起一道环。',
      en: 'This bell is hollowed from wood, black outside and bare within, with a raised ring at its waist.',
    };
    if (p.holes === 'five') return {
      zh: '管身正面开五个音孔，背面另有一孔。喇叭口用牛角做成。',
      en: 'Five finger holes open along the front, with one more behind. The bell is ox horn.',
    };
    if (p.rest === false) return {
      zh: '取下木托，洞巴平放着。牛角口比管身粗得多，另一头便低了下去。',
      en: 'Without the rest, the pipe lies flat. The horn bell is much wider than the pipe, so the reed end dips.',
    };
    return undefined;
  },
  'naxi-hand-drum': p => {
    if (p.painting === 'flower') return {
      zh: '鼓面画着八瓣花，是女子用的鼓。跳勒巴舞时，另一只手挥着牦牛尾。',
      en: 'An eight-petalled flower marks a woman’s drum. In the Leba dance, the other hand waves a yak tail.',
    };
    if (p.painting === 'none') return {
      zh: '鼓面没有彩绘，羊皮的底色和鼓腰上那圈皮线更显眼。',
      en: 'With no painting, the bare sheepskin and the thong stitched round its waist stand out.',
    };
    if (p.handle === 'long') return {
      zh: '鼓柄长 46 厘米，要用两只手转动。鼓面画着海螺。',
      en: 'The handle is 46 cm long and takes two hands to twist. A conch is painted on the head.',
    };
    return undefined;
  },
  'lisu-waist-fiddle': p => {
    if (p.holes === 'triangle') return {
      zh: '面板上钻了七个小孔，排成三角。底下的尾柱在站着拉琴时插进腰带。',
      en: 'Seven small holes form a triangle in the board. Standing players tuck the post below into the belt.',
    };
    if (p.bow === false) return {
      zh: '拿开琴弓，正面看得更清楚：琴码、九个小孔，还有琴头里绕着弦的两只弦轴。',
      en: 'With the bow set aside, the front is clear to see: the bridge, nine small holes and the two pegs that take the strings inside the head.',
    };
    return undefined;
  },
  'bai-coin-drum': p => {
    if (p.shape === 'octagon') return {
      zh: '八条边围成的鼓，每边都装着两枚铜钱，一共十六枚。跳舞的人捏住一角，边舞边击。',
      en: 'Eight sides carry two coins each, sixteen in all. The dancer grips one corner and strikes the drum on the move.',
    };
    if (p.stand === false) return {
      zh: '鼓平放着，羊皮朝上，六条边都露出来。铜钱伸到鼓框外面，拿起来一晃就响。',
      en: 'The drum lies flat, skin up, with all six sides in view. The coins reach past the frame and ring when it is shaken.',
    };
    return undefined;
  },
  'nu-bamboo-cup': p => {
    if (p.liquor === true) return {
      zh: '杯里盛着酒。喝同心酒时，两人搂着肩、贴着脸，一个用左手，一个用右手，同时把杯子送到嘴边。',
      en: 'The cup is full. For one-heart wine, two people put their arms round each other, cheek to cheek, and raise it together, one with the left hand and one with the right.',
    };
    return undefined;
  },
  'wa-silver-box': p => {
    if (p.display === 'open') return {
      zh: '左边是带内筒的盒底，中间是浅屉，右边是盖子。浅屉坐在内筒里，盖子再从外面套下来。',
      en: 'On the left is the base with its inner cylinder, then the shallow tray, then the cover. The tray sits inside the cylinder and the cover slides down over it.',
    };
    if (p.lid === 'bosses') return {
      zh: '西双版纳傣族的槟榔盒，矮而宽。盖面正中一个大圆泡，外面绕着断开的凸环，再外面是三颗一簇的小珠。',
      en: 'A low, wide betel box of the Dai in Xishuangbanna. A large boss marks the middle of the lid, with a broken ring around it and beads in threes outside.',
    };
    if (p.lid === 'dome') return {
      zh: '傣族大银盒的盖面隆起，没有钮，盒壁分成一格一格的花纹。',
      en: 'The large Dai box has a domed lid without a knob, and its walls are divided into panels.',
    };
    return undefined;
  },
  'hani-cowrie-belt': p => {
    if (p.display === 'tied') return {
      zh: '两头的编绳在背后打结，贝壳朝外围成一圈。',
      en: 'The plaited ends are knotted at the back, and the shells face outward all the way round.',
    };
    return undefined;
  },
  'buyei-applique-band': p => {
    if (p.display === 'hung') return {
      zh: '飘带竖着搭在横杆上，团花由上到下排成一列。',
      en: 'The band hangs lengthwise over the rail, with its flowers in a column.',
    };
    return undefined;
  },
  'yao-tasselled-comb': p => {
    if (p.display === 'upright') return {
      zh: '梳齿插在软垫里，两束红穗笔直垂下。绕到背面，能看到扎住细条的两道横线。',
      en: 'With the teeth set in a cushion, both red tassels hang straight down. From behind you can see the two lines that bind the slats.',
    };
    if (p.dots === false) return {
      zh: '去掉圆点，细条一根挨一根的样子更清楚。',
      en: 'Without the dots, the row of separate slats is easier to see.',
    };
    return undefined;
  },
  'paiwan-linked-cup': p => {
    if (p.bar === 'twined') return {
      zh: '两条蛇绞在一起，把两只杯子连成一体。它们各把头搭在一只杯子的外侧，两头的握把刻成仰卧的人像。',
      en: 'Two snakes twine together and join the cups, each resting its head on the side of one. The grips are carved as people lying face up.',
    };
    if (p.carving === 'plain') return {
      zh: '没有蛇纹，木头的形状更清楚。两人各握一端，要同时倾杯才能喝到酒。',
      en: 'Without the snake, the carved form stands out. Two people hold the ends and must tip together to drink.',
    };
    if (p.bar === 'solid') return {
      zh: '这根横梁是实心的，蛇纹刻在两个侧面。顺着蛇身看出去，两头的握把就是蛇首。',
      en: 'This bar is solid, with snake markings carved on both sides. Follow the body outward and each grip becomes a snake’s head.',
    };
  },
  'tatar-pouch-cap': p => p.fringe === false ? {
    zh: '去掉流苏，兜身的裁法就露出来了：上宽下窄，两边收成一道圆弧，到兜尖合拢。',
    en: 'Without the fringe, the cut of the pouch shows: wide at the top, with curved sides that meet at the tip.',
  } : undefined,
  'tatar-embroidered-cap': p => {
    if (p.scarf === true) return {
      zh: '白色长巾从帽后垂下，盖住后颈。帽身的花仍露在前面和两侧。',
      en: 'A white veil falls from the back of the cap. The decorated front and sides remain in view.',
    };
    if (p.decoration === 'beads') return {
      zh: '小珠子一颗颗钉在绒面上，三颗聚成一簇，旁边散着单颗。帽顶上也有。',
      en: 'Tiny beads are stitched across the velvet, some in clusters of three and some alone. They cover the crown as well.',
    };
    if (p.decoration === 'padded') return {
      zh: '花瓣里填了棉花，一片片从绒面鼓起来。粉花和蓝花挨个排开。',
      en: 'Cotton stuffing lifts each petal above the velvet. Pink flowers take turns with blue ones.',
    };
    if (p.style === 'men') return {
      zh: '男帽比女帽矮，直直的帽身只有约五厘米。绣花仍绕着四周排成一圈。',
      en: 'The men’s cap is lower, with a side only about 5 cm high. Embroidery still runs all the way round.',
    };
  },
  'naxi-star-cape': p => {
    if (p.sunMoon === false) return {
      zh: '黑呢上没有日月，只剩七星排成一行。每颗星垂下两根皮条，落在光滑的羊皮上。',
      en: 'The sun and moon are absent, leaving seven stars in a row. Two thongs hang from each across the smooth sheepskin.',
    };
  },
  'shui-baby-carrier': p => {
    if (p.form === 'medallion') return {
      zh: '上面一朵红边团花，下面六片花瓣连成一圈，外头绕着青绿色的回纹。',
      en: 'A red-edged medallion sits above a ring of six petals, which is framed by a green key fret.',
    };
    if (p.tail === false) return {
      zh: '收起尾片，只看上半截。五个方绣片排在顶上，底下的大蝴蝶张开翅膀。',
      en: 'Without the tail, the upper part stands alone. Five embroidered squares run along the top, and the great butterfly spreads its wings below.',
    };
    if (p.coins === false) return {
      zh: '绣面上没有钉小铜片，螺蛳纹和蝴蝶的白线看得更清楚。',
      en: 'With no copper discs on the panels, the white lines of the snail scrolls and the butterfly are easier to follow.',
    };
    return undefined;
  },
  'derung-blanket': p => {
    if (p.stripes === 'hemp') return {
      zh: '宽窄不一的彩条之间露着本色的麻线。两幅窄布拼成一条宽毯，花色左右重复。',
      en: 'Undyed hemp shows between stripes of uneven width. Two narrow lengths are joined, so the pattern repeats side by side.',
    };
    if (p.tools === false) return {
      zh: '长毯对折搭在竹竿上，前后都是一样的彩条。白天披上身，夜里铺开当被子。',
      en: 'The long blanket folds over a bamboo pole, striped on both sides. It is worn by day and spread as bedding at night.',
    };
    if (p.fringe === false) return {
      zh: '毯边收得平整，没有留下经线头。五彩条纹从前面越过竹竿，一直垂到后面。',
      en: 'The ends are finished straight, without loose warp threads. Bright stripes pass over the pole and down the back.',
    };
  },
  'dongxiang-felt-bow': p => {
    if (p.stage === 'rolling') return {
      zh: '羊毛已经卷进竹帘，六道绳子把它扎紧。接下来要用脚踩着来回滚，毛才会结成毡。',
      en: 'The wool is rolled inside the mat and tied with six ropes. Working it back and forth underfoot turns the fibres into felt.',
    };
    if (p.rods === false) return {
      zh: '羊毛已经抽打过，松松地铺在竹帘上。弓弦从上方把剩下的毛团震开。',
      en: 'The fleece has been beaten and spread on the mat. The bowstring above shakes apart the remaining clumps.',
    };
  },
  'mongolian-deel': p => {
    if (p.front === 'square') return {
      zh: '宽锦边先横过胸前，再直角折下，压进腰带里。翻领向外折，红色圆扣两颗一组。',
      en: 'A broad brocade edge crosses the chest, turns a square corner and drops into the sash. The collar folds outward, and round red buttons sit in pairs.',
    };
    return undefined;
  },
  'kazakh-syrmak-felt': p => {
    if (p.pattern === 'horn') return {
      zh: '一组大卷角从中心向四面卷开，两侧各排三朵小花。',
      en: 'Large horns curl out from the center in four directions, with three small motifs on each side.',
    };
    if (p.pattern === 'floral') return {
      zh: '中间一朵八瓣大花，四角各配一朵小花，都用毡片剪成。',
      en: 'A large flower with eight petals fills the center, with a smaller one in each corner, all cut from felt.',
    };
    if (p.pattern === 'diamond') return {
      zh: '大大小小的菱形套在一起，缝边绳勾出每一道边。',
      en: 'Diamonds sit inside diamonds, and stitched cord follows every edge.',
    };
    return undefined;
  },
  'she-phoenix-crown': p => {
    if (p.tassels === false) return {
      zh: '取下耳边的流苏，帽檐的弧线更清楚：额前高高拱起，到耳边落下来。',
      en: 'Without the tassels the line of the band is easier to follow, arched over the brow and low at the ears.',
    };
    return undefined;
  },
  'jino-pointed-hood': p => {
    if (p.cuff === true) return {
      zh: '戴时常把帽沿朝外折起一指来宽，脸边就多了一道素边。',
      en: 'The edge is often folded outward by a finger’s width when worn, leaving a plain border round the face.',
    };
    return undefined;
  },
  'lahu-bamboo-basket': p => {
    if (p.form === 'bag') return {
      zh: '扁扁的竹挎包，斜纹在正中转了方向。背带也是竹篾编的，两头用绳扎在包口。',
      en: 'A flat bamboo shoulder bag whose twill turns round at the middle. The strap is woven bamboo too, tied on at both ends of the mouth.',
    };
    return undefined;
  },
  'xibe-bow': p => {
    if (p.bowCase === true) return {
      zh: '毡弓袋套住弓的中段，弦这边是直的，弓背那边跟着弓弯。中间三个菱纹扣在一起，四角绣着卷草。',
      en: 'A felt case covers the middle of the bow, straight along the string and curved along the back. Three linked diamonds fill the center, with scrolls in the corners.',
    };
    if (p.quiver === 'felt') return {
      zh: '箭插在白毡箭袋里，只露出尾羽。袋面用黑线绣着两个相套的菱形，角上是卷草，边上留一圈绒穗。',
      en: 'The arrows sit in a white felt quiver with only their feathers showing. Black stitching draws two linked diamonds and scrolls in the corners.',
    };
    if (p.quiver === 'leather') return {
      zh: '皮箭袋上钉着一圈圈铜泡，外面缝了个带盖的小包，下面垂着肩带。',
      en: 'Brass studs ring the leather quiver. A small pocket with a flap is sewn on the front, and the shoulder strap hangs below.',
    };
    if (p.form === 'wood') return {
      zh: '这张木弓弯势平缓，两头没有长梢，也没有弦枕，弦直接挂在弓尖上。',
      en: 'This wooden bow curves gently. It has no long tips or bridges, so the string runs straight from end to end.',
    };
    return undefined;
  },
  'xibe-xili-mama': p => {
    if (p.pouch === false) return {
      zh: '绳子已经请出来，收存的袋子不在架上。沿着羊拐骨往前数，就能数出几辈人。',
      en: 'The cord has been brought out and its pouch is absent. Count along the knucklebones to follow the generations.',
    };
  },
  'buyei-slab-house': p => {
    if (p.roof === 'diamond') return {
      zh: '屋顶的石板斜着相叠，拼成一片菱形。石阶通向中间的堂屋，两侧矮门里关着牲口。',
      en: 'Roof slabs overlap at an angle to form diamonds. Steps lead to the central hall, while low doors on each side open to animal pens.',
    };
    if (p.pen === false) return {
      zh: '两侧底层没有开门，墙面更完整。石阶仍通向中间，屋顶的石板一排压着一排。',
      en: 'The lower side walls have no pen doors. Steps still lead to the center beneath rows of overlapping slabs.',
    };
    if (p.bays === 'five') return {
      zh: '五间一字排开，堂屋在正中。左右各两间，楼上有小窗，楼下关牲口。',
      en: 'Five bays stand in a row with the hall at the centre. Each side has small windows above and pens below.',
    };
  },
  'salar-wattle-house': p => {
    if (p.daub === 'plastered') return {
      zh: '草泥把篱笆严严实实盖住，墙面平整厚实。枝条藏在里面，像骨架一样拉住泥。',
      en: 'Mud covers the wattle and leaves a smooth wall. Hidden inside, the branches hold the daub together.',
    };
    if (p.carving === false) return {
      zh: '檐下没有雕花板，柱、梁和篱笆的搭接看得更清楚。板梯沿着外廊斜上二楼。',
      en: 'Without carved boards, the joints between posts, beams and wattle are clear. A plank stair climbs beside the gallery.',
    };
    if (p.bays === 'five') return {
      zh: '五间并排，外廊把楼上的房间连在一起。楼下石墙防潮，楼上篱笆墙轻巧。',
      en: 'A gallery links five bays across the upper floor. Stone guards against damp below and light wattle forms the walls above.',
    };
  },
  'hui-ewer': p => {
    if (p.form === 'bail') return {
      zh: '红陶做的矮壶，提梁从壶口上方架过去，嘴粗而直。同样用来冲洗，看上去却像一把烧水的茶壶。',
      en: 'A squat ewer of red clay. The handle arches over the wide mouth and the spout is thick and straight. It looks like a kettle, yet it serves for washing too.',
    };
    if (p.form === 'necked' || p.form === 'chased') return {
      zh: '壶颈收细，壶嘴像鹅的脖子一样高高翘起，嘴口比壶口还高。壶里装满水，平放着也不会淌出来。',
      en: 'The neck is narrow and the spout rises like a goose’s neck to end above the mouth. Even a full ewer does not drip while it stands.',
    };
    if (p.lid === false) return {
      zh: '壶盖取下来，壶口比看上去宽，灌水很方便。把手上的小环就在壶口旁边。',
      en: 'With the lid off, the mouth is wider than it looked and easy to fill. The small eye on the handle sits close to it.',
    };
    return undefined;
  },
  'lahu-gourd-sheng': p => {
    if (p.topGourd) return {
      zh: '最长的一根管顶上还套着一只亚腰小葫芦，几根竹管用细篾箍在一起。1935 年前后，普洱有位拉祜族男子吹的就是这样一把。',
      en: 'A second, waisted gourd sits over the end of the longest pipe, and a thin band holds the pipes together. A Lahu man in Pu’er was photographed playing one like this about 1935.',
    };
    if (p.gourd === 'long') return {
      zh: '这只葫芦的颈又细又长，平平伸出去，吹的人离竹管更远。五根竹管的下端露在葫芦底下。',
      en: 'This gourd has a long, slender neck that runs out level, so the player sits farther from the pipes. The lower ends of all five show beneath the gourd.',
    };
    return undefined;
  },
  'tujia-reed-pipe': p => {
    if (p.pipes === 'double') return {
      zh: '两支一样的小管并排放着。吹的时候左右手各拿一支，一起含在嘴里，同时吹响。',
      en: 'Two matching pipes lie side by side. The player holds one in each hand and sounds both together.',
    };
    return undefined;
  },
  'blang-bee-drum': p => {
    if (p.finish === 'painted') return {
      zh: '鼓身中段涂红，两头各画一圈蓝、一圈黄，箍上挂着紫色绒球。',
      en: 'The middle is painted red, with a blue and a yellow ring at each end. Purple pompoms hang from the hoops.',
    };
    if (p.strap === false) return {
      zh: '解下背带，绷鼓的绳子看得更清楚：两道箍之间来回斜拉，靠近两头还有一圈横绳系住。',
      en: 'With the sash off, the lacing is easier to see. It slants back and forth between the hoops, tied by a cross rope near each end.',
    };
    return undefined;
  },
  'deang-water-drum': p => {
    if (p.size === 'small') return {
      zh: '小水鼓系着布背带，挎在身前。右手拿槌敲大头，左手拍小头。',
      en: 'A cloth strap hangs the small drum in front of the player. The right hand beats the big end with a mallet while the left slaps the small one.',
    };
    if (p.mud === false) return {
      zh: '鼓面还没抹黄泥，整张牛皮露在外面。皮条两根一组，在鼓腰收拢，再向两头分开。',
      en: 'No clay has been spread yet, so the whole hide shows. The thongs run in pairs, drawing together at the middle and parting toward each end.',
    };
    return undefined;
  },
  'miao-stilt-house': p => p.style === 'rongshui' ? {
    zh: '广西融水的吊脚楼只有两层。廊子用整块木板围栏，左边一间封到廊边，开着一扇窗。檐下和楼板下各垂着一排雕花短柱。',
    en: 'The house from Rongshui in Guangxi has only two storeys. Solid boards fence its veranda, and the room on the left comes out to the edge with a window. Carved posts hang in two rows, below the eaves and below the floor.',
  } : undefined,
  'maonan-wood-mask': p => p.role === 'fairy' ? {
    zh: '花林仙官眉心点着红，两颊绯红。冠上一排笑脸娃娃，娃娃之间长着叶子，两侧各有一朵花。',
    en: 'The Flower Grove Fairy has a red dot between her brows and rosy cheeks. Leaves grow between the smiling children on her crown, and a flower sits at each side.',
  } : undefined,
  'tu-nadun-mask': p => {
    if (p.role === 'ox') return {
      zh: '黑牛长着短短的黄角，嘴头也是黄的。它在舞里代表农民，会被虎和猴打倒在地。',
      en: 'The black ox has short yellow horns and a yellow muzzle. It stands for the farmers, and in the dance the tiger and monkey beat it to the ground.',
    };
    if (p.role === 'tiger') return {
      zh: '虎脸通红，额头和两颊用黑笔画出毛纹。须垫下面张着大嘴，獠牙露在外面。',
      en: 'Black brushwork marks the fur on the tiger’s red forehead and cheeks. Its mouth gapes below the whisker pads, fangs showing.',
    };
    if (p.role === 'monkey') return {
      zh: '猴脸橙红，两只大耳朵向外张开。眉毛是一根根短线画成的，嘴弯成一道弧。',
      en: 'The monkey has an orange-red face and large ears that stand out. Short strokes make up its brows, and its mouth is one long curve.',
    };
    return undefined;
  },
  'hui-hanging-jar': p => {
    if (p.form === 'jar') return {
      zh: '陶罐肚子大、底子小，水孔开在罐底正中。转到下面看，孔里塞着木塞，沐浴时才拔掉。',
      en: 'The earthen jar has a big belly and a small base with a hole in its middle. Look from below to see the wooden plug that is pulled out for washing.',
    };
    if (p.stopper === false) return {
      zh: '木塞拔掉了，短管敞着口。罐里装满水，挂起来就能冲洗。',
      en: 'The plug is out and the short pipe is open. Filled and hung up, the jar is ready for washing.',
    };
    if (p.rope === false) return {
      zh: '没有吊绳，铜筒上窄下宽的样子更清楚，口沿有两道棱。',
      en: 'Without the rope, it is easier to see how the copper cylinder widens toward the foot. Two ridges run round its rim.',
    };
    return undefined;
  },
  'salar-mouth-harp': p => {
    if (p.wire === 'straight') return {
      zh: '铜丝刚装好，还是直的。匠人接着会在框口把它折起来，末端再弯一个小钩。',
      en: 'The wire has just been set and is still straight. Next the maker turns it up at the mouth of the frame and bends a small hook at its end.',
    };
    return undefined;
  },
  'russian-log-house': p => {
    if (p.shutters === 'closed') return {
      zh: '窗板合上了，木屋准备过夜。白色窗套还亮着，尖顶刻花露在板子上方。',
      en: 'The shutters are closed for the night. White surrounds and carved peaks still frame every window.',
    };
    if (p.porch === false) return {
      zh: '没有门斗，正门直接开在原木墙上。看墙角，圆木一层层交错着伸出来。',
      en: 'Without a porch, the door opens straight through the log wall. At the corners, round ends cross course by course.',
    };
  },
  'medog-rattan-bridge': p => {
    if (p.deck === 'slats') return {
      zh: '桥底横铺着竹片，走起来比藤条平一些。藤圈和两侧的网仍把人围在中间。',
      en: 'Bamboo slats give a flatter footing than cane. Hoops and woven sides still enclose the walker.',
    };
  },
  'qiang-watchtower': p => {
    if (p.ladder === false) return {
      zh: '独木梯撤走了。沿着向上收窄的石墙找一找，入口开在二层，门槛高出地面一大截。',
      en: 'With the ladder removed, look up the tapering stone wall. The entrance sits on the second level, high above the ground.',
    };
    if (p.crown === 'flat') return {
      zh: '碉顶是一圈矮墙，压着深色薄石板，每个角上立一块白石。',
      en: 'A low parapet capped with dark slate rings the top, with a white stone on every corner.',
    };
  },
  'tajik-eagle-flute': p => {
    if (p.set === 'single') return {
      zh: '单看一支鹰笛，能看清骨管微微弯曲，三枚音孔排在较细的一端。',
      en: 'A single flute shows the gentle curve of the bone. Three finger holes line its narrower end.',
    };
  },
  'tao-plank-boat': p => {
    if (p.painted === false) return {
      zh: '这艘白船保留了素净的船身。顺着船舷看，弧形拼板从船中向两端翘起，船头船尾一样高。',
      en: 'Follow the gunwales of this plain white boat. Curved planks sweep up from the middle to a bow and stern of equal height.',
    };
  },
  'tujia-brocade': p => {
    if (p.form === 'cover') return {
      zh: '两道竖缝把三幅窄布拼成一床被面。每幅一列六边形团花，上下两朵共用一道深色的框。',
      en: 'Two seams join three narrow panels into one bed cover. Each has a column of six-sided medallions that share their dark frames.',
    };
    if (p.pattern === 'diamonds') return {
      zh: '层层菱纹从中心向外展开，左右两边相互呼应。织工从背面数着经线，用彩纬挑出图案。',
      en: 'Nested diamonds spread out from the centre. The weaver counts warp threads from the back to place each coloured weft.',
    };
  },
  'baoan-knife': p => {
    if (p.handle === 'horn') return {
      zh: '刀柄是素净的黑牛角，只嵌几颗圆点。柄尾照样展开成扇形，镶一道金属边。',
      en: 'The grip is plain black horn with a few dots set in it. The butt still opens into a fan, edged with metal.',
    };
    if (p.bands === 'seven') return {
      zh: '七道箍挤在鞘口一侧，下面露出带竖棱的光鞘。上海博物馆的一把，就是铜鞘包着七道银箍。',
      en: 'Seven bands crowd towards the mouth and leave the ribbed lower end bare. One in the Shanghai Museum has seven silver bands on copper.',
    };
    if (p.blade === 'curved') return {
      zh: '刃口弯弯地收向刀尖，刀面顺着刀背开一道长槽。',
      en: 'The edge curves up to the point, and a long groove follows the back of the blade.',
    };
  },
  'ximeng-drum': p => {
    if (p.elephants) return {
      zh: '鼓身一侧有三只小象，头朝下，排成一列往鼓足走。',
      en: 'Three small elephants walk head first down one side of the drum, towards its foot.',
    };
    if (p.frogs === 2) return {
      zh: '鼓沿四处各有两只青蛙，大的在下，小的趴在它背上。',
      en: 'At four points of the rim a large frog carries a small one on its back.',
    };
    if (p.frogs === 1) return {
      zh: '鼓沿四处各蹲着一只青蛙，没有相叠，都绕着鼓心的太阳朝同一个方向。',
      en: 'A single frog crouches at each of four points on the rim, all circling the sun the same way.',
    };
    return undefined;
  },
  'zhuang-bronze-drum': p => {
    if (p.form === 'low') return {
      zh: '这种鼓身子矮，鼓沿没有青蛙。鼓胸圆圆鼓出，腰间铸着一道棱。',
      en: 'This kind sits low and has no frogs on its rim. The chest swells out, and a cast ridge runs round the waist.',
    };
    if (p.riders === false) return {
      zh: '这面鼓的鼓沿只有四只青蛙，都朝着一个方向。正中的太阳是敲击的地方。',
      en: 'This drum has only four frogs on its rim, all facing the same way round. The sun in the middle is where it is struck.',
    };
  },
  'uyghur-aywan-house': p => {
    if (p.openRoof) return {
      zh: '屋顶揭开了。四根柱子托着中间的花格窗，居室围在三面，厅的四角都砌着土炕。',
      en: 'With the roof off, four posts hold up the lattice windows in the middle. Rooms lie on three sides, and an earthen platform fills each corner of the hall.',
    };
  },
  'hani-mushroom-house': p => {
    if (p.openRoof) return {
      zh: '屋顶揭开了。中层用木板隔成三间，正中一间砌着火塘，三块石头围着火。',
      en: 'With the roof off, board walls divide the living floor into three rooms. Three stones ring the fire on the hearth in the middle one.',
    };
    if (p.roof === 'two') return {
      zh: '这座只在前后两面铺草。从山墙一头望进去，能看见草顶和泥顶之间的空当。',
      en: 'This one is thatched only at front and back. Look in from the gable end to see the space between the thatch and the earthen roof.',
    };
    if (p.roof === 'flat') return {
      zh: '没有草顶，正房也是平平的泥顶，这样的房子叫土掌房。',
      en: 'Without the thatch, the main house has a flat earthen roof as well.',
    };
  },
  'uyghur-atlas-silk': p => {
    const names: Record<string, Localized> = {
      almond: { zh: '巴旦木纹', en: 'Almond pattern' }, comb: { zh: '木梳纹', en: 'Comb pattern' }, lute: { zh: '热瓦普琴纹', en: 'Lute pattern' },
      lattice: { zh: '方格菱花纹', en: 'Squares and diamonds' }, drop: { zh: '水滴纹，三个一排', en: 'Drops, three across' }, ringed: { zh: '黑圈白芯，大小相间', en: 'Ringed drops, large and small' },
    };
    return names[String(p.pattern ?? 'almond')]!;
  },
  'kyrgyz-komuz': p => p.neck === 'natural'
    ? { zh: '原木琴杆', en: 'Bare wood neck' }
    : { zh: '漆色指板', en: 'Painted fingerboard' },
  'hezhen-fish-skin-coat': p => p.form === 'faced'
    ? { zh: '衣襟在正中对开，两边各镶一条棕色鱼皮，用六对绳扣系住。门襟两旁贴着一对对“S”形云纹，左右相对。', en: 'Brown skin faces both edges of the opening, which fastens with six pairs of cords. S-shaped scrolls stand in mirrored pairs on either side.' }
    : p.form === 'open'
    ? { zh: '衣襟在正中对开，用五对绳扣系住。看腰间：上下两截鱼皮剪成尖角，一深一浅地咬在一起。', en: 'The fronts meet in the middle and fasten with five pairs of cords. At the waist, light and dark strips from above and below are cut to points that lock together.' }
    : p.form === 'jacket'
    ? { zh: '男式短衣 · 立领', en: 'Man’s jacket · standing collar' }
    : { zh: '女式长袍 · 圆领', en: 'Woman’s robe · round neck' },
  'bai-tie-dye-cloth': p => p.pattern === 'butterflies'
    ? { zh: '小蝴蝶满地排开，四边是毛虫花', en: 'Little butterflies all over, edged with caterpillar ties' }
    : p.pattern === 'panel'
      ? { zh: '长幅正中一朵圆花，两只大蝴蝶一上一下，触须都伸向花。外面两道细框，夹着一圈连环', en: 'Two large butterflies reach toward the round flower in the middle, inside two frames with a chain of rings between them' }
    : p.pattern === 'rings'
      ? { zh: '叶形首尾相接，连成互相套着的圆环，四角各有一只蝴蝶', en: 'Leaf shapes meet tip to tip to form interlocking rings, with a butterfly at each corner' }
    : p.pattern === 'spiders'
      ? { zh: '蜘蛛花满地排开，四边是毛虫花', en: 'Spider flowers all over, edged with caterpillar ties' }
      : { zh: '团花方巾', en: 'Medallion cover' },
  'uyghur-doppa': p => p.style === 'pearl'
    ? { zh: '串珠花帽，帽口宽、帽身圆', en: 'Pearl-beaded cap, wide at the mouth and rounded above' }
    : p.style === 'tent' ? { zh: '塔什干花帽，每片一朵几何花', en: 'Tent-stitched cap with a geometric rose on each panel' }
    : p.style === 'wreath' ? { zh: '花环花帽，每片一圈枝叶围着四瓣花', en: 'Wreath cap, leaves ringing a four-lobed flower on each panel' }
    : p.style === 'atlas' ? { zh: '艾德莱斯绸花帽，红地长尖花从帽墙一直通到帽顶', en: 'Atlas silk cap, with pointed ikat flames running from the wall on to the crown' }
    : p.style === 'scattered'
      ? { zh: '小花撒满四片帽坯', en: 'Small flowers scattered over all four panels' }
      : { zh: '巴旦木花帽，长尾扫过每片帽坯', en: 'Badam cap, a long-tailed almond on each panel' },
  'wa-wooden-drum': p => p.house ? {
    zh: '木鼓供在草顶小屋里，四面没有墙。抬头看，陡草顶的两头露着木架，檐口的茅草参差地垂下来。',
    en: 'The drums rest in a thatched shelter without walls. Look up to the timber frame at each gable and the ragged grass along the eaves.',
  } : p.carving === 'triangles' ? {
    zh: '鼓身两端各刻了两圈三角纹，尖角对着尖角。中间仍是那道长槽，两头宽、中间窄。',
    en: 'Two rows of triangles ring each end of the log, point to point. Between them runs the long slot, wide at its ends and narrow in the middle.',
  } : undefined,
  'yao-long-drum': p => {
    if (p.form === 'small') return {
      zh: '小长鼓没有绳索，鼓皮用一圈鼓钉钉牢。中间细得一手就能握住，舞者抓着这里把鼓翻来转去。',
      en: 'The small drum has no cords. A row of pegs holds each skin. Its waist fits in one hand, and dancers grip it there to turn the drum.',
    };
  },
  'yugur-tassel-hat': p => {
    if (p.crown === 'flat') return {
      zh: '这是东部的样式，帽顶宽平，镶一圈黑边，像一顶礼帽。红缨从黑边下面齐齐垂落。',
      en: 'This is the eastern form, broad and flat like a top hat. The red threads fall from beneath a black rim.',
    };
  },
  'uyghur-qalun': p => p.form === 'pins'
    ? (p.courses === 'eighteen' ? { zh: '铁钉轴，十八组弦', en: 'Iron pins, eighteen pairs' } : { zh: '铁钉轴，弯铁条琴码', en: 'Iron pins, bent iron bridge' })
    : p.courses === 'eighteen'
    ? (p.carving === false ? { zh: '十八组弦，素面', en: 'Eighteen pairs, plain' } : { zh: '十八组弦，花纹前板', en: 'Eighteen pairs, decorated' })
    : (p.carving === false ? { zh: '十六组弦，素面', en: 'Sixteen pairs, plain' } : { zh: '十六组弦，花纹前板', en: 'Sixteen pairs, decorated' }),
  'yi-four-string': p => p.board === 'carved' ? {
    zh: '满面雕花的琴箱，正中嵌一面圆镜，镂空一格格向外散开，边上绕着花朵和小方镜。琴颈旁挂着一串毛线彩球。',
    en: 'Openwork carving covers the board. It spreads from a round mirror, and flowers and small square mirrors circle the rim. A bunch of woollen balls hangs beside the neck.',
  } : p.head === 'plain'
    ? (p.body === 'octagonal' ? { zh: '小平头，八角琴箱', en: 'Plain head, octagonal body' } : { zh: '小平头，圆琴箱', en: 'Plain head, round body' })
    : (p.body === 'octagonal' ? { zh: '龙头，八角琴箱', en: 'Dragon head, octagonal body' } : { zh: '龙头，圆琴箱', en: 'Dragon head, round body' }),
  dombra: p => p.body === 'leaf'
    ? { zh: '窄身老琴。琴身像一片长叶，从琴杆慢慢放宽，底边平切。面板上找一找，三个小音孔排成三角。', en: 'A narrow old form. The body widens slowly from the neck like a long leaf and is cut straight at the foot. Look for three small sound holes set in a triangle.' }
    : p.body === 'abai'
    ? (p.frets === 'nine' ? { zh: '阿拜式，九品', en: 'Abai, nine frets' } : { zh: '阿拜式，十三品', en: 'Abai, thirteen frets' })
    : (p.frets === 'nine' ? { zh: '江布尔式，九品', en: 'Jambyl, nine frets' } : { zh: '江布尔式，十三品', en: 'Jambyl, thirteen frets' }),
  'uyghur-tanbur': p => p.form === 'southern'
    ? (p.inlay === false ? { zh: '南疆式，素面', en: 'Southern, plain' } : { zh: '南疆式，骨饰', en: 'Southern, inlaid' })
    : (p.inlay === false ? { zh: '北疆式，素面', en: 'Northern, plain' } : { zh: '北疆式，骨饰', en: 'Northern, inlaid' }),
  'kazakh-kobyz': p => p.inlay === false
    ? { zh: '素面琴头', en: 'Plain head' }
    : { zh: '贝饰琴头', en: 'Shell-inlaid head' },
  'jingpo-festival-pillars': p => p.style === 'nongqiu' ? {
    zh: '这是芒市弄丘村的一组。牌顶画着放射的光芒，高牌红底，矮牌蓝底。横牌右端是犀鸟的头，看它的红盔和黄色的弯喙，左端是黑底红金的尾。',
    en: 'This is the set at Nongqiu village in Mangshi. Rays fan out at the top of each board, on red for the tall pair and blue for the low. At the right the crosspiece ends in a hornbill’s head with a red casque and a curved yellow beak. Its tail is black, red and gold.',
  } : undefined,
  'uyghur-dutar': p => {
    if (p.body === 'broad') return {
      zh: '这一把琴腹又长又宽，占到全长四成多，琴颈就显得短。琴箱从侧面看仍像半个瓜。' + (p.inlay === false ? '' : '琴颈接琴腹的地方嵌着一方骨饰。'),
      en: 'The body of this one is long and broad, taking up well over two fifths of the length, so the neck looks short. From the side the bowl is still like half a melon.' + (p.inlay === false ? '' : ' A square of bone inlay marks where the neck meets the body.'),
    };
    const small = Number(p.length ?? 1.4) < 1.1;
    return p.inlay === false
      ? (small ? { zh: '素面小琴', en: 'Small, plain' } : { zh: '素面大琴', en: 'Large, plain' })
      : (small ? { zh: '骨饰小琴', en: 'Small, inlaid' } : { zh: '骨饰大琴', en: 'Large, inlaid' });
  },
  'uyghur-satar': p => p.inlay === false
    ? { zh: '素面琴杆', en: 'Plain neck' }
    : { zh: '骨饰琴杆', en: 'Bone-inlaid neck' },
  'uyghur-aijieke': p => p.form === 'hami'
    ? { zh: '哈密艾捷克，十根共鸣弦', en: 'Hami form, ten sympathetic strings' }
    : { zh: '四弦艾捷克', en: 'Four-string form' },
  'uyghur-khushtar': p => p.decoration === 'inlaid'
    ? { zh: '面板边缘嵌着一圈黑白尖齿，指板上一串菱形，百灵鸟翘着尾巴', en: 'Black and white teeth edge the board, diamonds climb the fingerboard, and the skylark lifts its tail' }
    : p.sympathetic === false
    ? { zh: '四根主弦', en: 'Four strings' }
    : { zh: '四根主弦，七根共鸣弦', en: 'Four strings and seven sympathetic' },
  'yugur-head-plaques': p => {
    if (p.tassels === false) return {
      zh: '取下红穗，能看到宽牌后面接着的那条窄带。',
      en: 'Without the red tassels, the narrow strip that carries on from behind the broad plaque can be seen.',
    };
    return undefined;
  },
  'jing-festival-hat': p => {
    if (p.embroidery === false) return {
      zh: '收起绣花，只看折布：一圈圈布褶从帽口叠到外沿，额前两片布边相接，收成一个小尖。',
      en: 'Without the embroidery, the folding is easy to see: rings of pleats run from the opening to the rim, and two folds meet in a peak over the brow.',
    };
    return undefined;
  },
  'jing-monochord': p => {
    if (p.body === 'bamboo') return {
      zh: '粗竹剖去三分之一，剩下的扣过来就是琴身，竹节还留在上面。从两头能看见底下是敞开的。',
      en: 'Thick bamboo with a third split away is turned over to make the body, its joints still showing. From either end you can see that it is open underneath.',
    };
  },
  'kyrgyz-felt-hat': p => {
    if (p.facing === 'white' && p.brim !== 'down') return {
      zh: '这顶的帽檐露着白毡，只在边上包一道黑条。四道接缝的压条从帽顶一直连到檐口。',
      en: 'Here the turned-up brim stays white, with only a black binding along its edge. The four seam strips run from the peak to the hem.',
    };
    if (p.motif === 'tall') return {
      zh: '看接缝两边的绣花：上下两个涡卷连成一长条，外侧伸出一片小叶，左右正好相对。',
      en: 'Look at the embroidery beside each seam. Two scrolls join in one tall figure with a small leaf on the outer side, and each pair faces the other.',
    };
    if (p.brim === 'down') return {
      zh: '帽檐放下来像一口钟，在脸上投下一圈阴影。黑边从檐口一直连到帽顶的四道接缝。',
      en: 'Let down, the brim flares like a bell and shades the face all round. Black trim runs from its edge to the four seams of the crown.',
    };
  },
  'maonan-flower-hat': p => {
    if (p.display === 'worn') return {
      zh: '平放时像一座矮矮的尖塔，圆锥连着宽平的帽沿。帽底还藏着另一层更细的花。',
      en: 'Laid flat, the hat shows a low cone and a wide brim. A finer pattern is hidden underneath.',
    };
  },
  'lisu-crossbow': p => {
    if (p.string === 'drawn') return {
      zh: '麻弦拉到弩身中段，扣进骨制弦槽。弓片向后弯，竹箭正落在它前面的凹槽里。',
      en: 'The string is hooked in a bone notch halfway along the stock. The bow bends back and a bamboo bolt lies in the groove ahead.',
    };
    if (p.basket && p.quiver !== false) return {
      zh: '弩旁的光竹筒装箭，藤条把它和一只竹篾小篓绑在一起，各有一根编成的提带。',
      en: 'Bolts stand in the smooth bamboo tube beside the bow. Cane ties it to a small woven basket, and each has its own braided strap.',
    };
  },
  'manchu-platform-shoes': p => {
    if (p.upper === 'applique') return {
      zh: '蓝绸鞋帮中间嵌着一块粉绸，绣上花枝。后跟贴一朵如意云头，鞋头贴着翻卷的水波。',
      en: 'A pink panel with flowering sprays is set into the blue side. A cloud head is stitched at the heel, and curling waves run over the toe.',
    };
    if (p.sole === 'flowerpot') return {
      zh: '木底上宽下窄，像一只花盆托着鞋身。白布包住木头，鞋口镶着深色宽边。',
      en: 'The wooden block narrows toward the ground like a flowerpot. White cloth wraps it, and a broad dark band edges the shoe.',
    };
    if (p.sole === 'boat') return {
      zh: '这双的底子又厚又弯，鞋头高高翘起，像一只小船。着地的地方更长，走起路来也更稳当。',
      en: 'This thick sole curves up under a raised toe like the bow of a boat. More of it meets the ground, which makes for a steadier step.',
    };
  },
  'jino-sun-drum': p => {
    if (p.stand === false) return {
      zh: '没有木架，大鼓就靠两端的木楔支在地上。顶上两只绳环，抬鼓时穿一根杆子。',
      en: 'Without a stand the drum rests on the pegs at both ends. A pole goes through the two loops on top when it is carried.',
    };
    return undefined;
  },
  'dai-elephant-drum': p => {
    if (p.form === 'goblet') return {
      zh: '中鼓像一只高脚杯，鼓腹圆鼓，腰上一道彩环。鼓手多用拳打，比一比谁的鼓音拖得更长。',
      en: 'The middle drum is shaped like a goblet, with a round bowl and a painted band at the waist. Players mostly strike it with the fist and compare whose note lasts longest.',
    };
    return undefined;
  },
  hulusi: p => {
    if (p.pipes === 'one') return {
      zh: '只留一根主管，没有副管的长音相伴。正面六个按音孔，第七个在背面。',
      en: 'Only the melody pipe is left, without the steady notes of the drones. Six holes face front and the seventh is behind.',
    };
    if (p.style === 'stage') return {
      zh: '葫芦顶上另装了一只吹嘴，管端缠着彩线。副管末端切平，不再和主管扎在一起。',
      en: 'A separate mouthpiece sits on the gourd and colored thread binds the pipe ends. The drones are cut square and no longer tied to the melody pipe.',
    };
    if (p.pipes === 'two') return {
      zh: '主管旁边只有一支长副管，末端削成竹片，扎在主管上。',
      en: 'A single long drone stands beside the melody pipe. Its end is cut to a strip and tied on.',
    };
    return undefined;
  },
  'dai-bamboo-house': p => {
    if (p.deck === false) return {
      zh: '木梯通到有屋檐遮蔽的前廊。沿着楼板往下看，成排的柱子把住人的一层托离地面。',
      en: 'The stairs lead to a covered porch. Below the floor, rows of posts lift the living quarters above the ground.',
    };
    if (p.roof === 'tile') return {
      zh: '屋顶铺着薄瓦，柱脚垫着石础。旧时普通人家不许这样盖，瓦房多属于头人。',
      en: 'Thin tiles cover the roof and stone blocks support the posts. Ordinary households were once barred from building this way.',
    };
  },
  'li-boat-house': p => {
    if (p.openRoof) return {
      zh: '茅草揭开了。屋脊下立着三根高柱，两侧各有三根矮柱，拱架和横条用藤扎在一起。地上三块石头就是灶。',
      en: 'With the grass gone, three tall posts stand under the ridge and three short ones along each side. Rattan ties the arches to the battens, and three stones on the floor make the hearth.',
    };
    if (p.floor === 'raised') return {
      zh: '短柱把楼板抬离地面，几级木阶通到门前。上头仍是那道船底似的拱顶。',
      en: 'Short posts raise the floor and a few steps lead to the door. Above is the same vault, curved like a hull.',
    };
  },
  'dong-drum-tower': p => {
    if (p.hearth === false) return {
      zh: '从敞开的底层往上看，杉木柱托起层层飞檐。宝顶下留出一圈空窗，细腰长鼓就悬在里面。',
      en: 'Follow the posts from the open hall to the tiers of eaves. A long, narrow-waisted drum hangs in the open loft below the roof.',
    };
  },
  'ordos-headdress': p => {
    if (p.shibeg !== false && p.sleeve === 'silver') return {
      zh: '胸前两束发辫裹着布，外面各套一只银筒，筒口上方露出一截黑布。筒下接一片尖头银牌，越往下越宽，到末尾才收尖。',
      en: 'The two wrapped braids on the chest each slip into a silver tube, with dark cloth showing above it. The plaque below widens on the way down before it comes to a point.',
    };
  },
  'she-bamboo-hat': p => {
    if (p.trim === 'none') return {
      zh: '翻到笠底，竹圈围住一道开口。顺着里面往深处看，笠腔在尖顶下方慢慢收窄。',
      en: 'Look underneath the brim. A bamboo hoop frames the opening and the hollow crown tapers to a point above it.',
    };
    if (p.trim === 'ties') return {
      zh: '绸带从笠内两侧垂下。靠近竹圈的地方，带子收得很窄，离开圈口才舒展开来。',
      en: 'The two ribbons hang from opposite sides of the hoop. Each one widens just below its narrow attachment.',
    };
  },
  'li-tube-skirt': p => {
    if (p.form === 'run' && p.figures !== false) return {
      zh: '这条短裙由三幅布接成。上幅棕地上横着几道菱形细链，中幅是红色花带，最下面一幅织着一个个大人纹，人纹之间竖着曲折的黄条。',
      en: 'Three cloths make up this short skirt: brown with narrow chains of lozenges, a red patterned band, and a deep band of large figures parted by winding yellow stripes.',
    };
    if (p.form === 'long') return {
      zh: '长裙的底色很深，细横纹一道接一道。靠下那条红色宽花带最醒目，人纹就排在它的上方。',
      en: 'Fine stripes run one after another over the dark ground of the long skirt. The broad red band low down stands out, with the figures just above it.',
    };
    if (p.figures === false) return {
      zh: '中间留出一条素色裙身，更容易看清上下两道接缝。再往下，裙尾的两幅格纹也各有一条细边。',
      en: 'The plain central band reveals the two seams that join the sections. Each checked strip below has its own narrow border.',
    };
    if (p.drape === 0) return {
      zh: '近乎平铺时，裙头的菱形排成三行。最上和最下两行是实心的，中间一行换了颜色，还多了一圈细边。',
      en: 'Laid nearly flat, the upper panel shows three rows of diamonds. The middle row has contrasting centres and narrow outlines.',
    };
    if (p.drape === 1) return {
      zh: '从裙口往下看，可以一直望到下摆。撑开后，整圈人纹依旧首尾相接，裙头与裙尾也一样宽。',
      en: 'Look through the open waist to the hem. The figures still form a continuous ring, with the same circumference at both ends.',
    };
  },
  'jingxi-ball': p => {
    if (p.sideTassels === false) return {
      zh: '只留一束底穗，仔细看绣球下半部。金线顺着十二片绣瓣的边缘，在球底汇成一点。',
      en: 'With a single tassel remaining, follow the gold edging down the twelve embroidered panels to the bottom of the ball.',
    };
  },
  'yengisar-pottery-jar': p => {
    if (p.form === 'vase') return {
      zh: '敞口、细颈，瓶身上部最宽。三道齿纹带之间压着大花和卷草，绿釉从瓶口一直罩到瓶足。',
      en: 'A flared mouth, a slim neck and a body widest near the top. Toothed bands divide rows of large flowers and scrolls under one green glaze.',
    };
    if (p.lid === false) return {
      zh: '罐口外翻，向下收成细颈。把视角移到正上方，沿着内壁能看见罐腹怎样向两侧展开。',
      en: 'Look down through the flared mouth. The narrow neck opens into a much wider chamber below the shoulder.',
    };
    if (p.glazed === false) return {
      zh: '素陶露出胎土本色。转动罐身，斜光下还能看见罐腹上一圈凹下去的菱格。',
      en: 'The bare clay reveals the surface relief. Rotate the jar to catch the light along the recessed diamonds.',
    };
  },
  'tibetan-wooden-bowl': p => {
    if (p.silver === 'covered') return {
      zh: '红亮的木碗坐在高高的银座里，座沿一圈小云头贴着木胎。银盖顶上起棱收尖，托着一颗红珠。',
      en: 'The glossy red bowl sits in a tall silver mount, with small cloud heads lapping up against the wood. The lid rises in flutes to a red bead.',
    };
    if (p.silver === 'lined') return {
      zh: '这只茶碗深一些，里子和碗足都包了银，碗心嵌着一枚鎏金小钮。木胎只在外壁露出来。',
      en: 'This tea bowl is deeper, with silver over its inside and foot and a small gilt boss in the well. Bare wood shows only on the outer wall.',
    };
    if (p.silver === 'rim') return {
      zh: '一圈薄银包过碗沿，内外都向下折了一小段。侧过碗身，可以看见银边与木胎交接的细线。',
      en: 'A thin strip of silver folds over the lip. Tilt the bowl to see where the edging meets the wood on both sides.',
    };
    if (p.grain === false) return {
      zh: '碗口微微外撇，碗腹低而圆。翻到背面，可以看见碗足围住的一处浅凹。',
      en: 'The flared rim meets a low, rounded body. Turn the bowl over to see the shallow recess inside its foot.',
    };
  },
  'miao-silver-bracelet': p => {
    if (p.weave === 'pierced') return {
      zh: '镯圈四边略平，里面光滑，外面鼓起一圈镂空的卷草和花叶。侧面的方片上，一个方框套着一个方框。',
      en: 'The ring is slightly squared and smooth inside. Pierced scrolls and flowers fill its swelling side, and the plate at the side holds squares within squares.',
    };
    if (p.weave === 'dragon') return {
      zh: '两只龙头张着嘴，隔着缺口相望。鳞片铺满镯子外侧，贴手腕的一面却是光滑的。',
      en: 'Two dragon heads gape at each other across the opening. Scales cover the outside, while the face against the wrist is smooth.',
    };
    if (p.weave === 'plain') return {
      zh: '这款素面银镯通体圆润，粗细均匀。慢慢转动时，一道亮光会沿着银弧移动。',
      en: 'The smooth band has an even, rounded section. Rotate the bracelet to follow a highlight along its curve.',
    };
  },
  'miao-silver-collar': p => {
    if (p.form === 'spirals') return {
      zh: '一片宽月牙，外沿镶着十一个银丝盘成的圆花，正中的最大，越往上越小。',
      en: 'One broad crescent is edged with eleven coils of silver wire, the largest at the bottom and smaller toward the neck.',
    };
    if (p.form === 'crescents') return {
      zh: '月牙形的银片一片套着一片，胸前最宽，到颈侧收成细条。颈后的横条上立着三个螺旋小锥。',
      en: 'Crescents of silver nest one outside the next, broad at the breast and thin at the neck. Three spiral cones stand on the bar behind.',
    };
    if (p.pendant === 'bell') return {
      zh: '小铃挂在项圈最下方。转到侧面，可以看见一道银环怎样套过圈身，托住铃顶。',
      en: 'A small bell hangs at the lowest point. Turn the collar sideways to see the loop around the band and the top of the bell.',
    };
    if (p.coils === 1) return {
      zh: '一根方银条绞成螺旋，弯成前半圈，两端收入缠丝。顺着两侧往上看，活扣把两端接在颈后。',
      en: 'A single square bar, twisted along its length, curves across the front and slips into the bindings. Follow the two sides up to the clasp at the back.',
    };
  },
  'yi-lacquer-dish': p => {
    if (p.foot === 'set') return {
      zh: '一只托盘端着整套酒具。八只高足小杯围在前面，后面立着圆肚子的酒壶。壶肩斜伸出的长管是吸酒用的，酒要从壶底灌进去。',
      en: 'One tray carries the whole wine set. Eight small footed cups stand in front of a round-bellied jug, with a drinking tube slanting from its shoulder. Such jugs are filled through the bottom.',
    };
    if (p.foot === 'tray') return {
      zh: '这是放酒具的托盘，平平地贴着桌面，没有足。外壁全是黑漆，花纹都留给了朝上的一面，宽口沿上排着一圈长长的锯齿。',
      en: 'This tray for a wine set lies flat on the table without a foot. Its outside is plain black. The paint is kept for the upper face, where long teeth run round the broad rim.',
    };
    if (p.painted === false) return {
      zh: '单看黑漆的轮廓，盘腹向下收进圈足。翻到盘底，可以看见圈足内侧留出的空腔。',
      en: 'Follow the black lacquer down from the bowl to the narrow stem. Turn the dish over to see the hollow inside its foot.',
    };
  },
};

export function introduction(asset: AssetModule, lang: keyof Localized, values: AnyParamValues = {}) {
  const label = variations[asset.meta.id]?.(values) ?? labels[asset.meta.id];
  if (label) return label[lang];
  const summary = asset.meta.summary[lang];
  const sentences = summary.split(lang === 'zh' ? /(?<=。)/ : /(?<=[.!?])\s+/);
  let copy = sentences[0]!;
  for (const sentence of sentences.slice(1)) {
    if (copy.length + sentence.length > (lang === 'zh' ? 74 : 165)) break;
    copy += (lang === 'en' ? ' ' : '') + sentence;
  }
  return copy;
}
