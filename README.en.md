# Polysino

**Parametric low-poly 3D models of the artifacts and material heritage of China's many ethnic groups.** [中文](README.md)

**Live viewer:** <https://wk448378469.github.io/Polysino/>

Every Polysino model is **a program, not a mesh**: a three.js ES module that rebuilds its geometry from typed parameters such as color, form, region and state. The same morin khuur can have a carved or an abstract horse head, a skin or a wooden face, with or without its bow.

- **poly**: many peoples and traditions, and also the "poly" of low-poly
- **Sino**: China

The scope is **artifacts and material heritage**: instruments, dwellings, vehicles, ritual objects, household vessels, adornments and the like. The collection began with Mongolian objects and now includes 139 models across 55 ethnic groups. The viewer lists shared traditions under each relevant group.

## Features

- **Open code and open models**: generators are MIT; exported models are CC BY 4.0
- **Cultural notes**: every model ships a `culture.md` covering its traditional form, regional variants, etiquette and sources
- **One consistent low-poly style**: flat shading, vertex colors, one material per model, mergeable into a single draw call
- **Engine-ready**: GLB export, plus a "zone materials" mode that turns each color zone into a named material for Unity and Unreal

## Assets

### Mongol

| Model | Category | Main params |
|---|---|---|
| [Morin khuur (horse-head fiddle)](packages/assets/instruments/morin-khuur/culture.md) | Instruments | length, soundbox taper, head style, soundboard (wood/wood with scrolls/skin/painted skin), ornament, bow |
| [Tovshuur](packages/assets/instruments/tovshuur/culture.md) | Instruments | length, body shape (yogurt jar/oval/pear/trapezoid/waisted), head (flared/swan/scroll/horse), soundboard (wood/skin), face ornament |
| [Sihu](packages/assets/instruments/sihu/culture.md) | Instruments | size (treble/middle/bass), resonator (octagonal/hexagonal/round), head (crescent/flat), foot block, fittings, bow |
| [Ger](packages/assets/dwellings/ger/culture.md) | Dwellings | wall sections (4–12), wall felt (down / rolled up for summer / doubled for winter), roof flap, stove pipe, ornament bands |
| [Hearth stand](packages/assets/household/tulga/culture.md) | Household | style (plain hoops/openwork), rings, legs, cauldron of milk tea, fire (dung/wood/none) |
| [Copper milk-tea pot](packages/assets/vessels/milk-tea-pot/culture.md) | Vessels | shape (tall jug / round kettle), mouth (raised collar / upright collar / lid), size, bands, handle (strap / chain), spout |
| [Mongolian knife set](packages/assets/tools/mongolian-knife/culture.md) | Tools / adornment | knife and chopsticks in one sheath, fire steel, silver/plain, sheathed/half drawn, silver chain/tasseled cord, length |
| [Lasso pole](packages/assets/tools/urga/culture.md) | Tools | length (3.5–8 m), two/three pieces, held/leaning, butt knob, horsehair braid |
| [Ordos headdress](packages/assets/adornment/ordos-headdress/culture.md) | Adornment | back panel (none/small/large), side pendant length, forehead fringe, braid sheaths, lower sheath (cloth/silver tube), cap, display head |
| [Lele cart](packages/assets/vehicles/lele-cart/culture.md) | Vehicles | type (open/covered/water), cargo, wheel diameter, spokes |
| [Ovoo](packages/assets/ritual/ovoo/culture.md) | Ritual (sacred) | tiers, pole and branches/single pole, khadags, prayer flag lines |
| [Sülde](packages/assets/ritual/sulde/culture.md) | Ritual (sacred) | height, single spear/flame trident, base (pier/platform/none), straps, khadag; black/white presets |
| [Mongolian deel](packages/assets/clothing/mongolian-deel/culture.md) | Clothing | slanted or square front, robe length, hem width, trim style, side vents, sash |

### Oroqen

| Model | Category | Main params |
|---|---|---|
| [Conical pole lodge (also Evenki)](packages/assets/dwellings/xianrenzhu/culture.md) | Dwellings | diameter, poles, cover (birch bark / roe-deer hide / bare frame), door curtain |
| [Birch-bark canoe (also Evenki)](packages/assets/vehicles/birch-bark-canoe/culture.md) | Vehicles | length, beam, end rise, resin seams, double paddle and pole |
| [Raised storehouse](packages/assets/architecture/oren/culture.md) | Architecture | height, store (log store / bark arch), posts (cut trees / set posts), ladder (laid down / at the door) |
| [Birch-bark vessel](packages/assets/household/birch-bark-vessel/culture.md) | Household | form (bucket/box/bowl/basket), size, pattern, lid |
| [Roe-deer head hat](packages/assets/adornment/roe-deer-hat/culture.md) | Adornment | antlers (real or fur), ear flaps (up/down), forehead patch, display head |

### Daur

| Model | Category | Main params |
|---|---|---|
| [Daur farmhouse](packages/assets/dwellings/daur-house/culture.md) | Dwellings | two/three rooms, east room windows, thatch thickness, roof battens, window lattice (bars and fret/bars/grid/diamond), willow fence |
| [Daur hockey sticks and balls](packages/assets/games/daur-hockey/culture.md) | Games | one/two sticks, length, bend, ball (wood/hair/fire), fire ball lit |
| [Daur jaw harp](packages/assets/instruments/mukulian/culture.md) | Instruments | length, bow width, tongue gap, tip bend |

### Evenki

| Model | Category | Main params |
|---|---|---|
| [Evenki reindeer saddle](packages/assets/tools/evenki-reindeer-saddle/culture.md) | Tools | length, bridge height, bridge pattern (antler/geometric/plain), rear strap |
| [Evenki cradle](packages/assets/household/evenki-cradle/culture.md) | Household | wood/birch bark, width, side height, bend angle, hoop, bones and beads, hanging rope |
| [Evenki sunflower pendant](packages/assets/adornment/evenki-sunflower/culture.md) | Adornment | diameter, bead rings, fur length, center (stone/plain hide), cord |

### Hezhen

| Model | Category | Main params |
|---|---|---|
| [Hezhen dog sled](packages/assets/vehicles/hezhen-sled/culture.md) | Vehicles | length, width, deck height, runners (bent at both ends/curved up in front), deck (willow/boards), braking poles (stowed/crossed), dog traces |
| [Hezhen fish spear](packages/assets/tools/hezhen-fish-spear/culture.md) | Tools | detachable/fixed head, head released, shaft length, head length, tines, barbs |
| [Hezhen fish storehouse](packages/assets/architecture/hezhen-storehouse/culture.md) | Architecture | posts (four/six), floor height, walls (logs/wattle), ladder, drying rack, fish per pole |
| [Hezhen fish-skin coat](packages/assets/clothing/hezhen-fish-skin-coat/culture.md) | Clothing | garment (woman’s robe/man’s jacket/front-opening jacket/faced-front jacket), appliqué |

### Korean

| Model | Category | Main params |
|---|---|---|
| [Janggu (hourglass drum)](packages/assets/instruments/janggu/culture.md) | Instruments | length, head diameter, body diameter, sleeve position, mallet and whip |
| [Gayageum (zither)](packages/assets/instruments/gayageum/culture.md) | Instruments | form and strings (sanjo 12/court 12/18/21), length, bridge slant, head inlay, gold bamboo |
| [Sangmo (ribbon hat)](packages/assets/adornment/sangmo/culture.md) | Adornment | ribbon/feathers, whirling/still, ribbon length, stand |

### Tibetan

| Model | Category | Main params |
|---|---|---|
| [Hand prayer wheel (sacred)](packages/assets/ritual/tibetan-prayer-wheel/culture.md) | Ritual | drum form, length, drum diameter, turning/at rest, inlay, stand |
| [Butter-tea churn](packages/assets/household/tibetan-tea-churn/culture.md) | Household | height, diameter, staves/bamboo, plunger position, hoops, strap |
| [Tibetan six-string lute](packages/assets/instruments/tibetan-lute/culture.md) | Instruments | length, body length, goatskin/python, dragon/plain head, trim, strap |
| [Tibetan burl bowl](packages/assets/vessels/tibetan-wooden-bowl/culture.md) | Food and drink | rim diameter, silver (edging/lining/mount and lid), burl figure, wood tones |

### Uyghur

| Model | Category | Main params |
|---|---|---|
| [Rawap (lute)](packages/assets/instruments/rawap/culture.md) | Instruments | length, resonating strings, peg box bent/straight, inlay |
| [Dap (frame drum)](packages/assets/instruments/dap/culture.md) | Instruments | diameter, rings, goatskin/python, pose, frame inlay |
| [Yengisar knife](packages/assets/tools/yengisar-knife/culture.md) | Tools | blade length, blade shape, handle shape, sheathed/drawn, colored segments, inlay |
| [Yengisar lidded jar](packages/assets/vessels/yengisar-pottery-jar/culture.md) | Food and drink | form (lidded jar or flared vase), body diameter, lid, glaze, bands and clay colour |
| [Uyghur dutar](packages/assets/instruments/uyghur-dutar/culture.md) | Instruments | body, length, bone inlay |
| [Uyghur satar](packages/assets/instruments/uyghur-satar/culture.md) | Instruments | bone inlay, bow |
| [Uyghur tanbur](packages/assets/instruments/uyghur-tanbur/culture.md) | Instruments | regional form, bone inlay |
| [Uyghur aijieke (gijak)](packages/assets/instruments/uyghur-aijieke/culture.md) | Instruments | form, bow |
| [Uyghur qalun](packages/assets/instruments/uyghur-qalun/culture.md) | Instruments | tuning, string pairs, box ornament |
| [Uyghur khushtar](packages/assets/instruments/uyghur-khushtar/culture.md) | Instruments | plain or inlaid, sympathetic strings, bow |
| [Uyghur doppa cap](packages/assets/clothing/uyghur-doppa/culture.md) (also tagged Uzbek) | Clothing | style (badam/tent-stitched rose/wreath/pearl/scattered flowers/atlas silk), height |
| [Uyghur flower felt](packages/assets/household/uyghur-flower-felt/culture.md) | Household | main pattern, dark border, fringe |
| [Uyghur atlas silk](packages/assets/household/uyghur-atlas-silk/culture.md) | Household | pattern, loom width, hanging length, folds, warp ends |
| [Uyghur aywan house](packages/assets/dwellings/uyghur-aywan-house/culture.md) | Homes | lift the roof, skylight height, veranda depth, grape trellis |

### Miao

| Model | Category | Main params |
|---|---|---|
| [Lusheng (mouth organ; also Dong)](packages/assets/instruments/lusheng/culture.md) | Instruments | height, pipes, tube/cone resonator, ribbon |
| [Miao silver horns](packages/assets/adornment/miao-silver-horns/culture.md) | Adornment | Xijiang or phoenix-strip style, width, height, dragons, silver fan, feathers, crown |
| [Miao stilt house](packages/assets/dwellings/miao-stilt-house/culture.md) | Dwellings | Guizhou or Rongshui form, bays, slope/level, pen below, tile/bark roof, harvest |
| [Miao silver collar](packages/assets/adornment/miao-silver-collar/culture.md) | Adornment | form (twisted wire, crescents or wire spirals), inner circumference, wire strands, pendant, silver tone |
| [Miao silver bracelet](packages/assets/adornment/miao-silver-bracelet/culture.md) | Adornment | inside diameter, style (fine or broad weave, smooth, dragon heads, pierced flowers), silver and recess tones |

### Dong

| Model | Category | Main params |
|---|---|---|
| [Dong drum tower](packages/assets/architecture/dong-drum-tower/culture.md) | Architecture | tiers of eaves (odd), four/eight/changing plan, honeycomb brackets, hearth, painted frieze |
| [Dong wind-and-rain bridge](packages/assets/architecture/dong-wind-rain-bridge/culture.md) | Architecture | spans, span length, pavilion tiers, skirt roof, white tops |
| [Dong pipa (lute)](packages/assets/instruments/dong-pipa/culture.md) | Instruments | size, box shape, three to five strings, red silk |

### Dai, De’ang and Achang

| Model | Category | Main params |
|---|---|---|
| [Gourd flute](packages/assets/instruments/hulusi/culture.md) (shared) | Instruments | traditional or stage style, one to three pipes, tassel, bamboo color |
| [Water drum](packages/assets/instruments/deang-water-drum/culture.md) (De’ang) | Instruments | size, length, clay on the skin, mallet |
| [Elephant-foot drum](packages/assets/instruments/dai-elephant-drum/culture.md) (Dai) | Instruments | long or middle drum, length, lacquer colors |
| [Stilt house](packages/assets/dwellings/dai-bamboo-house/culture.md) (Dai) | Homes | thatch or tile roof, floor height, drying deck |
| [Husa knife](packages/assets/tools/achang-husa-knife/culture.md) (Achang, Jingpo) | Tools | silver, enamelled or wooden sheath, embossed dagger or small knife, sheathed or drawn, length |

### Zhuang

| Model | Category | Main params |
|---|---|---|
| [Jingxi embroidered ball](packages/assets/adornment/jingxi-ball/culture.md) | Adornment | diameter, side tassels, fabric and thread colors |
| [Zhuang bronze drum](packages/assets/instruments/zhuang-bronze-drum/culture.md) (also tagged Dong, Miao and Shui) | Instruments | form (tall with frogs, low), riders, face diameter, sun rays |
| [Ximeng bronze drum](packages/assets/instruments/ximeng-drum/culture.md) | Instruments | frogs in a stack, face diameter, sun rays, elephants |

### Hani

| Model | Category | Main params |
|---|---|---|
| [Hani mushroom house](packages/assets/dwellings/hani-mushroom-house/culture.md) | Homes | roof (four slopes, two slopes, flat earth), lift the roof, drying grain |
| [Hani cowrie belt](packages/assets/adornment/hani-cowrie-belt/culture.md) | Adornment | laid flat or tied, shell section |

### Bai

| Model | Category | Main params |
|---|---|---|
| [Bai tie-dye cloth](packages/assets/household/bai-tie-dye-cloth/culture.md) | Household | pattern (medallion/interlocking rings/long panel/butterflies/spider flowers), side, folds |
| [Bai coin drum](packages/assets/instruments/bai-coin-drum/culture.md) | Instruments | six or eight sides, head width, stand |

### Yi

| Model | Category | Main params |
|---|---|---|
| [Yi dragon-head four-string lute](packages/assets/instruments/yi-four-string/culture.md) | Instruments | body, head, board |
| [Yi lacquer dish](packages/assets/vessels/yi-lacquer-dish/culture.md) | Food and drink | profile (tall foot/low foot/flat tray/wine set), diameter, painted bands |

### Kazakh

| Model | Category | Main params |
|---|---|---|
| [Kazakh dombra](packages/assets/instruments/dombra/culture.md) | Instruments | body, frets, horn pattern |
| [Kazakh kobyz](packages/assets/instruments/kazakh-kobyz/culture.md) | Instruments | shell inlay, bow |
| [Kazakh syrmak felt carpet](packages/assets/household/kazakh-syrmak-felt/culture.md) | Household | central motif, perimeter border, fringe |

### She

| Model | Category | Main params |
|---|---|---|
| [She woven bamboo hat](packages/assets/clothing/she-bamboo-hat/culture.md) | Clothing | brim diameter, silk ties, beaded tassels, bamboo and pattern colours |
| [She phoenix crown](packages/assets/clothing/she-phoenix-crown/culture.md) | Clothing | peak height, ear tassels |

### Li

| Model | Category | Main params |
|---|---|---|
| [Li tube skirt](packages/assets/clothing/li-tube-skirt/culture.md) | Clothing | short, Run style or long, opening, woven figures, ground and yarn colours |
| [Li boat-shaped house](packages/assets/dwellings/li-boat-house/culture.md) | Homes | grounded or raised, length, open roof, things by the door |

### Jing

| Model | Category | Main params |
|---|---|---|
| [Jing monochord](packages/assets/instruments/jing-monochord/culture.md) | Instruments | body, length, harmonic marks, pick |
| [Jing formal hat](packages/assets/clothing/jing-festival-hat/culture.md) | Clothing | tilt, embroidery |

### Wa

| Model | Category | Main params |
|---|---|---|
| [Wa log drum](packages/assets/instruments/wa-wooden-drum/culture.md) | Instruments | pair or single drum, length, triangle carving, mallets, drum house |
| [Wa and Dai silver box](packages/assets/vessels/wa-silver-box/culture.md) | Vessels | closed or taken apart, lid, diameter, proportion |

### Qiang

| Model | Category | Main params |
|---|---|---|
| [Qiang stone watchtower](packages/assets/architecture/qiang-watchtower/culture.md) | Architecture | corners, wall height, crown, balcony, log ladder |
| [Qiang flute](packages/assets/instruments/qiang-flute/culture.md) | Instruments | pipe length, finger holes, tassel |

### Tujia

| Model | Category | Main params |
|---|---|---|
| [Tujia brocade](packages/assets/household/tujia-brocade/culture.md) | Household | hanging or three-panel bed cover, hooks or diamonds, drape, fringe, colours |
| [Tujia bamboo reed pipe](packages/assets/instruments/tujia-reed-pipe/culture.md) | Instruments | one or two pipes, length |

### Yao

| Model | Category | Main params |
|---|---|---|
| [Yao long drum](packages/assets/instruments/yao-long-drum/culture.md) | Instruments | form, length, trimmings |
| [Yao tasselled comb](packages/assets/adornment/yao-tasselled-comb/culture.md) | Adornment | laid flat or upright, tassel length, dotted pattern |

### Gaoshan

| Model | Category | Main params |
|---|---|---|
| [Tao plank boat](packages/assets/vehicles/tao-plank-boat/culture.md) | Transport | size, painting, oars |
| [Paiwan linked cup](packages/assets/vessels/paiwan-linked-cup/culture.md) | Vessels | open, solid or twined-snake bar, length, snake pattern or plain |

### Tajik

| Model | Category | Main params |
|---|---|---|
| [Tajik eagle-bone flute](packages/assets/instruments/tajik-eagle-flute/culture.md) | Instruments | pair or single flute, length, engraving, cord |

### Kyrgyz

| Model | Category | Main params |
|---|---|---|
| [Kyrgyz white felt hat](packages/assets/clothing/kyrgyz-felt-hat/culture.md) | Clothing | brim up or down, brim facing (black/white), height, embroidery, pattern (ram’s horns/tall double scroll), tassel |

### Jingpo

| Model | Category | Main params |
|---|---|---|
| [Jingpo festival pillars](packages/assets/ritual/jingpo-festival-pillars/culture.md) | Ritual | set, height, crossed swords, carved birds |
| [Jingpo horn-bell oboe](packages/assets/instruments/jingpo-horn-oboe/culture.md) | Instruments | bell, finger holes, length, rest |

### Lahu

| Model | Category | Main params |
|---|---|---|
| [Lahu gourd mouth organ](packages/assets/instruments/lahu-gourd-sheng/culture.md) | Instruments | round or long-necked gourd, height, gourd on top, colours |
| [Lahu bamboo weaving](packages/assets/household/lahu-bamboo-basket/culture.md) | Household | basket or shoulder bag, size |

### Maonan

| Model | Category | Main params |
|---|---|---|
| [Maonan patterned bamboo hat](packages/assets/clothing/maonan-flower-hat/culture.md) | Clothing | underside or worn view, diameter, strip colours |
| [Maonan wooden mask](packages/assets/ritual/maonan-wood-mask/culture.md) | Ritual | god (Lady of Long Life/Flower Grove Fairy), size |

### Bonan

| Model | Category | Main params |
|---|---|---|
| [Bonan belt knife](packages/assets/tools/baoan-knife/culture.md) | Tools | sheathed or beside, blade, handle, sheath bands, length, ring |

### Lisu

| Model | Category | Main params |
|---|---|---|
| [Lisu crossbow](packages/assets/tools/lisu-crossbow/culture.md) | Tools | string at rest or drawn, stock length, quiver, woven basket |
| [Lisu waist fiddle](packages/assets/instruments/lisu-waist-fiddle/culture.md) | Instruments | length, sound holes, bow |

### Manchu

| Model | Category | Main params |
|---|---|---|
| [Manchu platform shoes](packages/assets/clothing/manchu-platform-shoes/culture.md) | Clothing | sole shape, platform height, upper (two ridges/appliqué), embroidery |
| [Manchu octagonal drum](packages/assets/instruments/manchu-octagonal-drum/culture.md) | Instruments | diameter, brass discs, tassels |

### Yugur

| Model | Category | Main params |
|---|---|---|
| [Yugur red-tasselled hat](packages/assets/clothing/yugur-tassel-hat/culture.md) | Clothing | brim diameter, crown, band |
| [Yugur braid plaques](packages/assets/adornment/yugur-head-plaques/culture.md) | Adornment | length, red tassels |

### Hui

| Model | Category | Main params |
|---|---|---|
| [Hui ablution ewer](packages/assets/household/hui-ewer/culture.md) | Household | form (egg-shaped, narrow neck, chased petals, handle over the mouth), height, finish, lid, body colour |
| [Hui hanging jar](packages/assets/household/hui-hanging-jar/culture.md) | Household | copper cylinder or earthen jar, height, rope, stopper |

### Jino

| Model | Category | Main params |
|---|---|---|
| [Jino sun drum](packages/assets/instruments/jino-sun-drum/culture.md) | Instruments | pegs, body length, stand, mallets |
| [Jino pointed hood](packages/assets/clothing/jino-pointed-hood/culture.md) | Clothing | height, turned edge |

### Tu

| Model | Category | Main params |
|---|---|---|
| [Tu wheel swing](packages/assets/games/tu-wheel-swing/culture.md) | Games | spinning or still, ladder length, flags |
| [Tu Nadun mask](packages/assets/ritual/tu-nadun-mask/culture.md) | Ritual | role (Tiger Slayer/ox/tiger/monkey), size |

### Buyei

| Model | Category | Main params |
|---|---|---|
| [Buyei stone-slab house](packages/assets/dwellings/buyei-slab-house/culture.md) | Homes | bays, roof pattern, pen doors |
| [Buyei appliqué apron band](packages/assets/adornment/buyei-applique-band/culture.md) | Adornment | laid flat or hung, number of flowers |

### Shui

| Model | Category | Main params |
|---|---|---|
| [Shui horsetail-embroidered baby carrier](packages/assets/household/shui-baby-carrier/culture.md) | Household | form, tail panel, copper discs, brocade and silk colours |

### Gelao

| Model | Category | Main params |
|---|---|---|
| [Gelao bamboo ball](packages/assets/games/gelao-bamboo-ball/culture.md) | Games | diameter, pole, strip colours |

### Mulao

| Model | Category | Main params |
|---|---|---|
| [Mulao coal-grit pot](packages/assets/vessels/mulao-coal-pot/culture.md) | Vessels | wide-mouthed pot or pan, lid, engraving |
| [Mulao tie-dye cloth](packages/assets/household/mulao-tie-dye-cloth/culture.md) | Household | side, folds, dye and cloth colors |

### Naxi

| Model | Category | Main params |
|---|---|---|
| [Naxi seven-star cape](packages/assets/clothing/naxi-star-cape/culture.md) | Clothing | sun and moon discs, length, colours |
| [Naxi hand drum](packages/assets/instruments/naxi-hand-drum/culture.md) | Instruments | painting, handle, depth |

### Blang

| Model | Category | Main params |
|---|---|---|
| [Blang four-string lute](packages/assets/instruments/blang-ding/culture.md) | Instruments | body shape, length, strap |
| [Blang bee-barrel drum](packages/assets/instruments/blang-bee-drum/culture.md) | Instruments | plain or painted, height, sash, stick |

### Pumi

| Model | Category | Main params |
|---|---|---|
| [Pumi ram-head lute](packages/assets/instruments/pumi-goat-lute/culture.md) | Instruments | body, plain or ram head, length |
| [Pumi striped sash](packages/assets/adornment/pumi-striped-sash/culture.md) | Adornment | cloth, width, fringe |

### Nu

| Model | Category | Main params |
|---|---|---|
| [Nu fretless lute](packages/assets/instruments/nu-dabiya/culture.md) | Instruments | body, sound holes, length |
| [Nu two-handled bamboo cup](packages/assets/vessels/nu-bamboo-cup/culture.md) | Vessels | height, diameter, filled or empty |

### Derung

| Model | Category | Main params |
|---|---|---|
| [Derung striped blanket](packages/assets/household/derung-blanket/culture.md) | Household | stripes, length, weaving tools, fringe |
| [Derung bamboo shoulder basket](packages/assets/household/derung-bamboo-bag/culture.md) | Household | resting or hung, stripes, height |
| [Kyrgyz komuz](packages/assets/instruments/kyrgyz-komuz/culture.md) | Instruments | length, neck front |

### Dongxiang

| Model | Category | Main params |
|---|---|---|
| [Dongxiang felting bow and mat](packages/assets/tools/dongxiang-felt-bow/culture.md) | Tools | bowing or rolling, bow length, hand tools |

### Salar

| Model | Category | Main params |
|---|---|---|
| [Salar wattle house](packages/assets/dwellings/salar-wattle-house/culture.md) | Homes | bays, bare wattle or daub, carving |
| [Salar mouth harp](packages/assets/instruments/salar-mouth-harp/culture.md) | Instruments | wire bent or straight, frame length, free wire length |

### Xibe

| Model | Category | Main params |
|---|---|---|
| [Xibe family cord](packages/assets/ritual/xibe-xili-mama/culture.md) | Ritual | generations, pouch |
| [Xibe bow and arrows](packages/assets/tools/xibe-bow/culture.md) | Tools | horn or wooden bow, length, arrows, quiver (none/felt/leather), bow case |

### Tatar

| Model | Category | Main params |
|---|---|---|
| [Tatar embroidered cap](packages/assets/clothing/tatar-embroidered-cap/culture.md) | Clothing | women’s or men’s, embroidery or beads, veil |
| [Tatar pouch cap](packages/assets/clothing/tatar-pouch-cap/culture.md) | Clothing | pouch length, fringe, velvet, flower and outline colors |

### Uzbek

| Model | Category | Main params |
|---|---|---|
| [Iron-ring rattle (Uzbek, Uyghur)](packages/assets/instruments/sapayi/culture.md) | Instruments | wood or horn, length, small rings |

### Russian

| Model | Category | Main params |
|---|---|---|
| [Russian log house](packages/assets/dwellings/russian-log-house/culture.md) | Homes | log courses, shutters, porch |

### Monpa

| Model | Category | Main params |
|---|---|---|
| [Medog stone pot (Monpa, Lhoba)](packages/assets/vessels/medog-stone-pot/culture.md) | Vessels | diameter, base, lid, outside finish, hearth |

### Lhoba

| Model | Category | Main params |
|---|---|---|
| [Medog rattan bridge (Lhoba, Monpa)](packages/assets/architecture/medog-rattan-bridge/culture.md) | Architecture | span, sag, floor |

## Explore the collection

Pick a thumbnail or use the left and right arrow keys. Open **Collection** to search in English or Chinese and filter by people and category. Double-click or double-tap a detail to zoom in. Double-click the background or choose **Reset view** to return to the full object. **Read story** opens cultural notes, etiquette and sources, with credited reference photographs where available.

**Customize** updates the live model. **Export model** downloads a GLB with vertex colors or named materials. A URL ending in `#ger`, for example, opens the ger with its default settings.

The ovoo, sülde and hand prayer wheel carry etiquette notes for sacred objects. Please never make them destructible, pickable or objects of mockery. Other assets, such as the lasso pole and the Ordos headdress, carry etiquette notes too (never step over a lasso pole; the headdress is for married women only).

## Quick start

Requires Node 22+ and pnpm.

```bash
pnpm install
pnpm dev          # browse assets, drag params, export GLB
pnpm test         # asset contract tests (determinism, triangle budgets, schemas)
pnpm export:glb   # batch GLB export to dist/glb (--zones, --merge)
pnpm build:mjs    # standalone .mjs modules + {id}-params.json in dist/modules
```

In your own three.js project:

```js
import { createAsset } from './morin-khuur.mjs';

const khuur = createAsset({ headStyle: 'carved', soundboard: 'skin', bow: true });
scene.add(khuur);
```

## Asset contract

- `createAsset(params) => THREE.Group` is pure: the same params always produce the same geometry, and `createAsset()` returns the default model
- Four param types only: `color | choice | toggle | range`, each with a bilingual (zh/en) `label` and `describe`
- Meters, Y up, origin at bottom-center, front facing +Z
- Parts have semantic names (`soundbox`, `horse_head`, `strings`, ...)
- Triangle budgets: props < 2k, buildings < 5k

## Contributing

Contributions from members of every ethnic group are welcome: models, cultural research, and corrections. A cultural correction matters as much as a code fix.

## License

- Code: MIT
- Generated models and cultural notes: CC BY 4.0
- Reference images in each asset's `refs/` folder come from Wikimedia Commons and keep their own licenses (listed in the asset's `culture.md`); neither license above applies to them
- The viewer bundles DM Sans, a title subset of Noto Serif SC, Noto Sans Mongolian and Noto Serif Tibetan under the SIL Open Font License 1.1 (see `packages/viewer/src/fonts/OFL.txt`)
