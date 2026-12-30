# Polysino

**中国各民族器物与物质文化遗产的参数化低多边形 3D 模型库。** [English](README.en.md)

**在线预览：** <https://wk448378469.github.io/Polysino/>

Polysino 里的每个模型都是**一段程序，而不是一个固定的网格**：一个 three.js ES 模块，根据带类型的参数（颜色、形制、地区、状态……）重新生成几何体。同一把马头琴，可以是写实马头或简约马头、蒙皮或木面板、带弓或不带弓。

- **poly**：多民族、多传统，也是 low-poly 的 poly
- **Sino**：中国

项目只做**器物与物质文化遗产**：乐器、居所、交通工具、宗教礼俗用品、生活器具、饰品等。从蒙古族器物起步，目前收录 139 件模型，涉及 55 个民族。同一件器物可以有多个民族标签。

## 特点

- **代码和模型都开源**：生成代码用 MIT 许可证，导出的模型用 CC BY 4.0
- **有文化考据**：每个模型都附一份 `culture.md`，写明形制依据、地区差异、使用礼俗和资料来源
- **统一的低多边形风格**：flat shading、顶点色、每个模型一个材质，可以合并成 1 次 draw call
- **方便进游戏引擎**：可以导出 GLB；另有「分区材质」导出模式，把每个颜色区变成一个命名材质，供 Unity / Unreal 使用

## 当前资产

### 蒙古族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [马头琴](packages/assets/instruments/morin-khuur/culture.md) | 乐器 | 全长、琴箱收分、马头样式、面板（木/卷草木/皮/彩绘皮）、装饰、琴弓 |
| [托布秀尔](packages/assets/instruments/tovshuur/culture.md) | 乐器 | 全长、琴箱形状（酸奶壶形/椭圆/梨形/梯形/收腰尖肩）、琴头（展翼形/天鹅头/卷头/马头）、面板（木/皮）、面板花纹 |
| [四胡](packages/assets/instruments/sihu/culture.md) | 乐器 | 类型（高音/中音/低音）、琴筒（八角/六角/圆筒）、琴头（弯月/平顶）、琴托、镶饰、琴弓 |
| [蒙古包](packages/assets/dwellings/ger/culture.md) | 居所 | 哈那数（4–12）、围毡（放下/夏季掀起/冬季加厚）、天窗盖毡、烟囱、装饰带 |
| [火撑子](packages/assets/household/tulga/culture.md) | 生活器具 | 式样（扁铁圈/镂花）、铁圈数、支腿数、铁锅（盛奶茶）、火（牛粪/木柴/无） |
| [铜奶茶壶](packages/assets/vessels/milk-tea-pot/culture.md) | 饮食器具 | 壶形（东布壶/提梁壶）、壶口（僧帽口/筒形高领/扁圆盖）、大小、饰带数、提把（带状/环链）、壶嘴 |
| [蒙古刀](packages/assets/tools/mongolian-knife/culture.md) | 工具·佩饰 | 刀与筷子同鞘、火镰、银饰/素面、入鞘/半出鞘、银链/丝绳流苏、全长 |
| [套马杆](packages/assets/tools/urga/culture.md) | 工具 | 全长（3.5–8 米）、两节/三节、平持/斜立、杆尾疙瘩、梢头马尾 |
| [鄂尔多斯头饰](packages/assets/adornment/ordos-headdress/culture.md) | 饰品 | 后帘（无/小/大）、两鬓垂串长度、额前珠帘、希布阁、发套下段（绣花布套/镂空银筒）、立檐帽、展示头模 |
| [勒勒车](packages/assets/vehicles/lele-cart/culture.md) | 交通 | 车型（敞车/篷车/水车）、载物、车轮直径、辐条数 |
| [敖包](packages/assets/ritual/ovoo/culture.md) | 宗教礼俗（神圣） | 层数、旗杆和树枝/单根木杆、哈达数、经幡绳 |
| [苏力德](packages/assets/ritual/sulde/culture.md) | 宗教礼俗（神圣） | 高度、单矛/火焰三叉、底座（石墩/石台/无）、皮条、哈达；黑/白苏力德预设 |
| [蒙古袍](packages/assets/clothing/mongolian-deel/culture.md) | 服饰 | 斜襟或方襟、袍长、下摆宽度、滚边样式、两侧开裾、腰带 |

### 鄂伦春族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [斜仁柱（撮罗子，鄂温克族也用）](packages/assets/dwellings/xianrenzhu/culture.md) | 居所 | 底径、木杆数、围子（桦皮/狍皮/只留骨架）、门帘 |
| [桦皮船（鄂温克族也用）](packages/assets/vehicles/birch-bark-canoe/culture.md) | 交通 | 船长、船宽、两头翘起、松脂接缝、双叶桨与撑杆 |
| [奥伦](packages/assets/architecture/oren/culture.md) | 建筑 | 离地高度、仓体（小木仓/桦皮拱棚）、立柱（截断的活树/木柱）、独木梯（放倒/靠门） |
| [桦皮器](packages/assets/household/birch-bark-vessel/culture.md) | 生活器具 | 器型（桶/盒/碗/篓）、大小、纹样、盖子 |
| [狍头皮帽](packages/assets/adornment/roe-deer-hat/culture.md) | 饰品 | 狍角、真角或毛皮软角、帽耳（翻起/放下）、额前饰块、展示头模 |

### 达斡尔族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [达斡尔族民居](packages/assets/dwellings/daur-house/culture.md) | 居所 | 两间/三间、东屋开窗、苫草厚度、压草木条、窗棂（上直棂下回纹/直棂/方格/菱形）、柳条篱笆 |
| [达斡尔曲棍球](packages/assets/games/daur-hockey/culture.md) | 游艺 | 一根/两根球棍、棍长、弯头角度、球（木球/毛球/火球）、火球点燃 |
| [木库莲（口弦琴）](packages/assets/instruments/mukulian/culture.md) | 乐器 | 通长、琴架圈宽、簧与架的缝隙、簧尖弯头 |

### 鄂温克族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [驯鹿鞍](packages/assets/tools/evenki-reindeer-saddle/culture.md) | 工具 | 长、鞍桥高、鞍桥纹样（鹿角/几何/素面）、后鞧皮条 |
| [鄂温克族摇篮](packages/assets/household/evenki-cradle/culture.md) | 生活器具 | 木制/桦皮、宽、边高、折起角度、半圆撑杆、骨饰与串珠、挂绳 |
| [太阳花](packages/assets/adornment/evenki-sunflower/culture.md) | 饰品 | 直径、珠圈数、毛边比例、花心（彩石/素皮心）、挂绳 |

### 赫哲族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [狗拉雪橇（拖日乞）](packages/assets/vehicles/hezhen-sled/culture.md) | 交通 | 长、宽、座高、滑木（两端弯起/前半翘起）、铺面（柳条/木板）、停车棍（放在橇上/交叉撑地）、套绳狗数 |
| [赫哲鱼叉](packages/assets/tools/hezhen-fish-spear/culture.md) | 工具 | 活柄/连柄、叉头脱开、柄长、叉头长、叉齿、倒须 |
| [鱼楼子（塔克吐）](packages/assets/architecture/hezhen-storehouse/culture.md) | 建筑 | 柱脚（四根/六根）、离地高度、墙（原木/柳条篱笆）、木梯、晾鱼架、鱼坯数 |
| [赫哲族鱼皮衣](packages/assets/clothing/hezhen-fish-skin-coat/culture.md) | 服饰 | 款式（女式长袍/男式短衣/对襟短衣/镶边对襟短衣）、补绣纹样 |

### 朝鲜族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [朝鲜族长鼓](packages/assets/instruments/janggu/culture.md) | 乐器 | 鼓长、鼓面直径、鼓身口径、皮套位置、鼓槌与鼓鞭 |
| [伽倻琴](packages/assets/instruments/gayageum/culture.md) | 乐器 | 形制与弦数（散调 12/雅乐 12/18/21）、琴长、雁柱斜度、琴首镶嵌、描金竹叶 |
| [象帽](packages/assets/adornment/sangmo/culture.md) | 饰品 | 飘带/羽毛、甩动/静止、飘带长、帽架 |

### 藏族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [手持转经筒（神圣）](packages/assets/ritual/tibetan-prayer-wheel/culture.md) | 礼俗 | 筒式、全长、经筒直径、转动/静止、镶嵌、木座 |
| [酥油茶桶](packages/assets/household/tibetan-tea-churn/culture.md) | 生活用具 | 桶高、桶径、木板/竹筒、搅拌器位置、箍数、皮带 |
| [扎木聂（扎念琴）](packages/assets/instruments/tibetan-lute/culture.md) | 乐器 | 全长、音箱长、羊皮/蟒皮、龙头/无饰、饰边、背带 |
| [藏族瘿木碗](packages/assets/vessels/tibetan-wooden-bowl/culture.md) | 饮食器具 | 口径、包银（镶边/银里/银座带盖）、瘿木纹理、木色 |

### 维吾尔族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [热瓦普](packages/assets/instruments/rawap/culture.md) | 乐器 | 全长、共鸣弦数、弦槽后弯/平直、骨贝镶嵌 |
| [达甫（手鼓）](packages/assets/instruments/dap/culture.md) | 乐器 | 直径、铁环数、羊皮/蟒皮、摆放、鼓框镶嵌 |
| [英吉沙小刀](packages/assets/tools/yengisar-knife/culture.md) | 工具 | 刃长、刀身式样、刀柄式样、入鞘/出鞘、彩片拼柄、彩石镶嵌 |
| [英吉沙土陶盖罐](packages/assets/vessels/yengisar-pottery-jar/culture.md) | 饮食器具 | 器形（盖罐、敞口瓶）、腹径、尖钮盖、施釉、纹带与陶胎配色 |
| [维吾尔族都塔尔](packages/assets/instruments/uyghur-dutar/culture.md) | 乐器 | 琴腹、全长、骨饰 |
| [维吾尔族萨塔尔](packages/assets/instruments/uyghur-satar/culture.md) | 乐器 | 骨饰、琴弓 |
| [维吾尔族弹布尔](packages/assets/instruments/uyghur-tanbur/culture.md) | 乐器 | 地方形制、骨饰 |
| [维吾尔族艾捷克](packages/assets/instruments/uyghur-aijieke/culture.md) | 乐器 | 形制、琴弓 |
| [维吾尔族卡龙琴](packages/assets/instruments/uyghur-qalun/culture.md) | 乐器 | 弦轴、弦组、琴箱花纹 |
| [维吾尔族胡西塔尔](packages/assets/instruments/uyghur-khushtar/culture.md) | 乐器 | 素面或骨饰、共鸣弦、琴弓 |
| [维吾尔族花帽](packages/assets/clothing/uyghur-doppa/culture.md)（兼有乌孜别克标签） | 服饰 | 款式（巴旦木/塔什干/花环/串珠/满地散花/艾德莱斯绸）、帽高 |
| [维吾尔族花毡](packages/assets/household/uyghur-flower-felt/culture.md) | 生活器具 | 中心纹样、深色边框、穗边 |
| [维吾尔族艾德莱斯绸](packages/assets/household/uyghur-atlas-silk/culture.md) | 生活器具 | 纹样、幅宽、垂下的长度、褶皱、经线头 |
| [维吾尔族阿依旺赛来民居](packages/assets/dwellings/uyghur-aywan-house/culture.md) | 居所 | 揭开屋顶、天窗高、外廊深、葡萄架 |

### 苗族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [芦笙（苗族、侗族等）](packages/assets/instruments/lusheng/culture.md) | 乐器 | 高度、管数、竹筒/竹篾喇叭、彩带 |
| [苗族银角](packages/assets/adornment/miao-silver-horns/culture.md) | 饰品 | 西江式或银片凤鸟式、宽、高、二龙戏珠、银扇片、白鸡羽、银帽 |
| [苗族吊脚楼](packages/assets/dwellings/miao-stilt-house/culture.md) | 民居 | 黔东南或融水样式、开间、坡地/平地、底层围栏、青瓦/杉木皮、晾挂收成 |
| [苗族银项圈](packages/assets/adornment/miao-silver-collar/culture.md) | 饰品 | 款式（绞丝、月牙排圈、银丝盘花）、内周长、银线股数、前坠、银色 |
| [苗族银手镯](packages/assets/adornment/miao-silver-bracelet/culture.md) | 饰品 | 内径、镯式（细编、宽编、素面、龙头、镂空刻花）、银面与凹纹色 |

### 侗族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [侗族鼓楼](packages/assets/architecture/dong-drum-tower/culture.md) | 建筑 | 重檐层数（单数）、四角/八角/四角变八角、蜂窝斗拱、火塘、檐板彩绘 |
| [侗族风雨桥](packages/assets/architecture/dong-wind-rain-bridge/culture.md) | 建筑 | 桥孔数、孔跨、桥亭檐层、桥身披檐、白色亭顶 |
| [侗族琵琶](packages/assets/instruments/dong-pipa/culture.md) | 乐器 | 大中小、音箱形状、三至五弦、红绸花 |

### 傣族、德昂族、阿昌族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [葫芦丝](packages/assets/instruments/hulusi/culture.md)（三族共有） | 乐器 | 传统或舞台做法、一至三管、穗子、竹色 |
| [水鼓](packages/assets/instruments/deang-water-drum/culture.md)（德昂族） | 乐器 | 大小、鼓长、抹黄泥、鼓槌 |
| [象脚鼓](packages/assets/instruments/dai-elephant-drum/culture.md)（傣族） | 乐器 | 长鼓或中鼓、鼓长、漆色 |
| [傣族竹楼](packages/assets/dwellings/dai-bamboo-house/culture.md)（傣族） | 居所 | 茅草顶或缅瓦顶、架空高度、晒台 |
| [户撒刀](packages/assets/tools/achang-husa-knife/culture.md)（阿昌族、景颇族） | 工具 | 银鞘、点彩、木鞘、錾花短刀或小佩刀、入鞘或分开、全长 |

### 壮族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [靖西绣球](packages/assets/adornment/jingxi-ball/culture.md) | 饰品 | 球径、侧穗、绣瓣与滚边配色 |
| [壮族铜鼓](packages/assets/instruments/zhuang-bronze-drum/culture.md)（兼有侗、苗、水标签） | 乐器 | 形制（四蛙高鼓、矮身鼓）、骑马人、鼓面直径、太阳芒数 |
| [西盟型铜鼓](packages/assets/instruments/ximeng-drum/culture.md) | 乐器 | 每摞蛙数、鼓面直径、太阳芒数、小象 |

### 哈尼族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [哈尼族蘑菇房](packages/assets/dwellings/hani-mushroom-house/culture.md) | 居所 | 屋顶（四面草顶、两面草顶、平土顶）、揭开屋顶、晒谷 |
| [哈尼族贝壳腰带](packages/assets/adornment/hani-cowrie-belt/culture.md) | 饰品 | 平铺或系起、贝壳段长 |

### 白族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [白族扎染布](packages/assets/household/bai-tie-dye-cloth/culture.md) | 生活器具 | 花样（团花/连环格/圆花蝴蝶长幅/小蝴蝶/蜘蛛花）、边长、布面褶皱 |
| [白族金钱鼓](packages/assets/instruments/bai-coin-drum/culture.md) | 乐器 | 六角或八角、鼓面对角、陈列座 |

### 彝族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [彝族龙头四弦](packages/assets/instruments/yi-four-string/culture.md) | 乐器 | 琴箱、琴头、面板 |
| [彝族彩绘漆盘](packages/assets/vessels/yi-lacquer-dish/culture.md) | 饮食器具 | 器形（高足/矮足/平底托盘/整套酒具）、盘口直径、彩绘纹带 |

### 哈萨克族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [哈萨克族冬不拉](packages/assets/instruments/dombra/culture.md) | 乐器 | 琴身、品、羊角纹 |
| [哈萨克族库布孜](packages/assets/instruments/kazakh-kobyz/culture.md) | 乐器 | 琴头贝饰、琴弓 |
| [哈萨克族花毡](packages/assets/household/kazakh-syrmak-felt/culture.md) | 生活器具 | 中心纹样、四边边框、穗边 |

### 畲族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [畲族花斗笠](packages/assets/clothing/she-bamboo-hat/culture.md) | 服饰 | 笠沿外径、绸带与珠穗、竹篾与折纹配色 |
| [畲族凤凰冠](packages/assets/clothing/she-phoenix-crown/culture.md) | 服饰 | 冠高、耳边流苏 |

### 黎族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [黎族人纹筒裙](packages/assets/clothing/li-tube-skirt/culture.md) | 服饰 | 短裙、润方言短裙或长裙、撑开程度、裙身人纹、底布与织线配色 |
| [黎族船型屋](packages/assets/dwellings/li-boat-house/culture.md) | 居所 | 落地或高架、屋长、揭开屋顶、门前物件 |

### 京族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [京族独弦琴](packages/assets/instruments/jing-monochord/culture.md) | 乐器 | 琴身、琴长、泛音记号、挑片 |
| [京族礼帽](packages/assets/clothing/jing-festival-hat/culture.md) | 服饰 | 后仰角度、绣花 |

### 佤族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [佤族木鼓](packages/assets/instruments/wa-wooden-drum/culture.md) | 乐器 | 成对或单件、鼓长、三角刻纹、木槌、木鼓房 |
| [佤族、傣族银盒](packages/assets/vessels/wa-silver-box/culture.md) | 饮食器具 | 合上或拆开、盖面、直径、高宽比 |

### 羌族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [羌族碉楼](packages/assets/architecture/qiang-watchtower/culture.md) | 建筑 | 棱角数、墙高、楼顶、木挑台、独木梯 |
| [羌笛](packages/assets/instruments/qiang-flute/culture.md) | 乐器 | 管长、音孔数、线穗 |

### 土家族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [土家族织锦](packages/assets/household/tujia-brocade/culture.md) | 生活器具 | 挂饰或三幅被面、勾纹与菱纹、垂坠、流苏、配色 |
| [土家族咚咚喹](packages/assets/instruments/tujia-reed-pipe/culture.md) | 乐器 | 一支或两支、管长 |

### 瑶族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [瑶族长鼓](packages/assets/instruments/yao-long-drum/culture.md) | 乐器 | 鼓式、鼓长、饰物 |
| [瑶族红穗插梳](packages/assets/adornment/yao-tasselled-comb/culture.md) | 饰品 | 平放或插起、穗长、圆点纹 |

### 高山族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [达悟人拼板舟](packages/assets/vehicles/tao-plank-boat/culture.md) | 交通 | 大小、彩绘、船桨 |
| [排湾族连杯](packages/assets/vessels/paiwan-linked-cup/culture.md) | 饮食器具 | 横梁（镂空/实梁/双蛇绞缠）、全长、蛇纹或素面 |

### 塔吉克族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [塔吉克族鹰笛](packages/assets/instruments/tajik-eagle-flute/culture.md) | 乐器 | 成对或单支、长度、刻纹、系绳 |

### 柯尔克孜族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [柯尔克孜族白毡帽](packages/assets/clothing/kyrgyz-felt-hat/culture.md) | 服饰 | 帽檐翻放、檐里（黑布/白毡黑边）、帽高、绣纹、绣纹样式（羊角团花/双涡长花）、帽穗 |

### 景颇族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [景颇族目瑙示栋](packages/assets/ritual/jingpo-festival-pillars/culture.md) | 礼俗 | 样式、高度、交叉长刀、木雕犀鸟与孔雀 |
| [景颇族洞巴](packages/assets/instruments/jingpo-horn-oboe/culture.md) | 乐器 | 喇叭口、音孔、全长、木托 |

### 拉祜族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [拉祜族葫芦笙](packages/assets/instruments/lahu-gourd-sheng/culture.md) | 乐器 | 圆葫芦或长颈葫芦、全高、管顶小葫芦、配色 |
| [拉祜族竹编](packages/assets/household/lahu-bamboo-basket/culture.md) | 生活器具 | 竹篓或竹挎包、大小 |

### 毛南族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [毛南族花竹帽](packages/assets/clothing/maonan-flower-hat/culture.md) | 服饰 | 看帽底或平放、直径、篾色 |
| [毛南族木面](packages/assets/ritual/maonan-wood-mask/culture.md) | 礼俗 | 神灵（万岁娘娘/花林仙官）、大小 |

### 保安族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [保安族腰刀](packages/assets/tools/baoan-knife/culture.md) | 工具 | 入鞘与否、刀身、刀柄、鞘箍、刀长、挂环 |

### 傈僳族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [傈僳族弩](packages/assets/tools/lisu-crossbow/culture.md) | 工具 | 松弦与张弦、弩身长、箭筒、竹编小篓 |
| [傈僳族吉吱](packages/assets/instruments/lisu-waist-fiddle/culture.md) | 乐器 | 全长、音孔、琴弓 |

### 满族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [满族高底鞋](packages/assets/clothing/manchu-platform-shoes/culture.md) | 服饰 | 鞋底样式、底高、鞋面（双梁/贴绣）、绣花 |
| [满族八角鼓](packages/assets/instruments/manchu-octagonal-drum/culture.md) | 乐器 | 鼓面、铜钹数、双穗 |

### 裕固族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [裕固族红缨帽](packages/assets/clothing/yugur-tassel-hat/culture.md) | 服饰 | 帽檐直径、帽顶、花带 |
| [裕固族头面](packages/assets/adornment/yugur-head-plaques/culture.md) | 饰品 | 长度、红穗 |

### 回族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [回族汤瓶](packages/assets/household/hui-ewer/culture.md) | 生活器具 | 壶形（蛋形、细颈、花瓣纹、提梁）、通高、材质、壶盖、壶身色 |
| [回族吊罐](packages/assets/household/hui-hanging-jar/culture.md) | 生活器具 | 铜筒或陶罐、罐高、吊绳、木塞 |

### 基诺族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [基诺族大鼓（太阳鼓）](packages/assets/instruments/jino-sun-drum/culture.md) | 乐器 | 木楔数、鼓身长、木架、鼓槌 |
| [基诺族尖顶帽](packages/assets/clothing/jino-pointed-hood/culture.md) | 服饰 | 帽高、翻边 |

### 土族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [土族轮子秋](packages/assets/games/tu-wheel-swing/culture.md) | 游艺 | 转动或静止、梯长、彩旗 |
| [土族“纳顿”面具](packages/assets/ritual/tu-nadun-mask/culture.md) | 礼俗 | 角色（杀虎将/牛/虎/猴）、大小 |

### 布依族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [布依族石板房](packages/assets/dwellings/buyei-slab-house/culture.md) | 居所 | 开间、铺顶方式、畜圈门 |
| [布依族贴花围裙飘带](packages/assets/adornment/buyei-applique-band/culture.md) | 饰品 | 平铺或垂挂、团花朵数 |

### 水族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [水族马尾绣背带](packages/assets/household/shui-baby-carrier/culture.md) | 生活器具 | 款式、背带尾、小铜片、织锦和绣线配色 |

### 仡佬族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [仡佬族篾鸡蛋](packages/assets/games/gelao-bamboo-ball/culture.md) | 游艺 | 直径、赶球竿、篾色 |

### 仫佬族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [仫佬族煤砂罐](packages/assets/vessels/mulao-coal-pot/culture.md) | 饮食器具 | 敞口罐或横柄扁罐、盖子、刻纹 |
| [仫佬族扎染布](packages/assets/household/mulao-tie-dye-cloth/culture.md) | 生活器具 | 边长、褶皱、蓝靛色、土布色 |

### 纳西族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [纳西族七星羊皮披肩](packages/assets/clothing/naxi-star-cape/culture.md) | 服饰 | 日月盘、披肩长、配色 |
| [纳西族勒巴鼓](packages/assets/instruments/naxi-hand-drum/culture.md) | 乐器 | 鼓面彩绘、手柄、鼓腔厚 |

### 布朗族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [布朗玎](packages/assets/instruments/blang-ding/culture.md) | 乐器 | 琴箱形状、全长、背带 |
| [布朗族蜂桶鼓](packages/assets/instruments/blang-bee-drum/culture.md) | 乐器 | 素漆或彩绘、鼓高、背带、鼓棒 |

### 普米族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [普米族羊头四弦琴](packages/assets/instruments/pumi-goat-lute/culture.md) | 乐器 | 琴箱、平头或羊头、全长 |
| [普米族彩条腰带](packages/assets/adornment/pumi-striped-sash/culture.md) | 饰品 | 料子、带宽、线穗 |

### 怒族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [怒族达比亚](packages/assets/instruments/nu-dabiya/culture.md) | 乐器 | 音箱、音孔、全长 |
| [怒族双耳竹酒杯](packages/assets/vessels/nu-bamboo-cup/culture.md) | 饮食器具 | 杯高、杯口直径、盛酒 |

### 独龙族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [独龙族独龙毯](packages/assets/household/derung-blanket/culture.md) | 生活器具 | 条纹、毯长、织具、流苏 |
| [独龙族竹挎包](packages/assets/household/derung-bamboo-bag/culture.md) | 生活器具 | 平放或挂起、条纹、包高 |
| [柯尔克孜族库姆孜](packages/assets/instruments/kyrgyz-komuz/culture.md) | 乐器 | 全长、琴杆正面 |

### 东乡族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [东乡族擀毡弹弓与竹帘](packages/assets/tools/dongxiang-felt-bow/culture.md) | 工具 | 弹毛或卷帘、弓长、手工具 |

### 撒拉族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [撒拉族篱笆楼](packages/assets/dwellings/salar-wattle-house/culture.md) | 居所 | 开间、露篱笆或抹泥、木雕 |
| [撒拉族口弦](packages/assets/instruments/salar-mouth-harp/culture.md) | 乐器 | 铜丝折起或未折、框长、丝长 |

### 锡伯族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [锡伯族喜利妈妈](packages/assets/ritual/xibe-xili-mama/culture.md) | 礼俗 | 辈数、收存袋 |
| [锡伯族弓箭](packages/assets/tools/xibe-bow/culture.md) | 工具 | 角弓或木弓、弓长、箭数、箭袋（无/白毡/皮）、弓袋 |

### 塔塔尔族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [塔塔尔族绣花小帽](packages/assets/clothing/tatar-embroidered-cap/culture.md) | 服饰 | 男女帽式、绣花或珠饰、披巾 |
| [塔塔尔族口袋帽](packages/assets/clothing/tatar-pouch-cap/culture.md) | 服饰 | 兜长、流苏、绒面、贴花、勾边 |

### 乌孜别克族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [萨巴依（乌孜别克族、维吾尔族）](packages/assets/instruments/sapayi/culture.md) | 乐器 | 硬木或羊角、长度、小环数 |

### 俄罗斯族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [俄罗斯族木刻楞](packages/assets/dwellings/russian-log-house/culture.md) | 居所 | 原木层数、窗板、门斗 |

### 门巴族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [墨脱石锅（门巴族、珞巴族）](packages/assets/vessels/medog-stone-pot/culture.md) | 饮食器具 | 口径、锅底、石盖、外壁、三石灶 |

### 珞巴族

| 模型 | 类别 | 主要参数 |
|---|---|---|
| [墨脱藤网桥（珞巴族、门巴族）](packages/assets/architecture/medog-rattan-bridge/culture.md) | 建筑 | 跨度、下垂、桥底 |

## 浏览图鉴

从底部缩略图或键盘左右键切换器物。在「全部器物」中按中英文名称、民族、类别查找，共有器物在每个相关民族下都能找到。双击模型局部放大细节，双击空白处或点「重置视角」回到全景。点「器物故事」查看文化说明、礼俗和来源。部分器物有附署名的参考照片。

「调整样式」会实时更新模型。「导出模型」可下载顶点色或分区材质 GLB。链接中的 `#ger` 等标识可直达器物，链接不保存自定义参数。

敖包、苏力德和手持转经筒带有神圣物品的使用礼俗说明。请不要把它们设计成可破坏、可拾取或用于嘲讽的道具。套马杆、鄂尔多斯头饰等也附有礼俗提示（例如套马杆不可跨越，头饰只给已婚妇女佩戴）。

## 快速开始

需要 Node 22+ 和 pnpm。

```bash
pnpm install
pnpm dev          # 打开浏览器预览，拖动参数，导出 GLB
pnpm test         # 资产约定测试（确定性、三角面预算、参数 schema……）
pnpm export:glb   # 批量导出 GLB 到 dist/glb（--zones 分区材质，--merge 合并网格）
pnpm build:mjs    # 打包成独立的 .mjs 模块 + {id}-params.json 到 dist/modules
```

在自己的 three.js 项目里使用：

```js
import { createAsset } from './morin-khuur.mjs';

const khuur = createAsset({ headStyle: 'carved', soundboard: 'skin', bow: true });
scene.add(khuur);
```

## 资产约定

- `createAsset(params) => THREE.Group`，是纯函数：相同参数一定得到相同几何；`createAsset()` 不传参数时得到默认模型
- 参数类型只有 4 种：`color | choice | toggle | range`，每个参数都有中英文的 `label` 和 `describe`
- 单位为米，Y 轴向上，原点在模型底部中心，正面朝 +Z
- 部件按语义命名（`soundbox`、`horse_head`、`strings`……）
- 三角面预算：道具 < 2k，建筑 < 5k

## 目录结构

```
packages/
  core/       共用工具：几何辅助、上色、参数校验、合并网格、分区材质
  assets/     资产，按类别组织：instruments/morin-khuur/{index.ts, culture.md}
  viewer/     Vite + three.js 预览网站
  exporter/   批量导出 GLB、打包 .mjs
docs/         调研与路线图
```

## 参与贡献

欢迎各民族的朋友参与建模、补充考据、指出错误。文化方面的修正和模型代码一样重要。

## 许可证

- 代码：MIT
- 生成的模型和文化说明文本：CC BY 4.0
- 各资产 `refs/` 目录里的参考图片来自 Wikimedia Commons，保留各自原来的许可证（见对应的 `culture.md`），不适用以上两种许可证
- 网站内置的 DM Sans、Noto Serif SC 标题子集、Noto Sans Mongolian 和 Noto Serif Tibetan 字体使用 SIL Open Font License 1.1（见 `packages/viewer/src/fonts/OFL.txt`）
