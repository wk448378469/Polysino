# 马头琴 · Morin khuur

- 本民族名称：ᠮᠣᠷᠢᠨ ᠬᠤᠭᠤᠷ（传统蒙古文） / морин хуур（西里尔蒙古文） / morin khuur（拉丁转写），意为「马的琴」
- 民族：蒙古族（中国内蒙古、新疆、甘肃、青海、辽宁、吉林、黑龙江等地，以及蒙古国、俄罗斯布里亚特等地）
- 类别：乐器 · 拉弦乐器

> 状态：v0.1 初稿。下面标注「待核实」的条目，在 1.0 之前要找到可靠出处。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 琴头 | 雕成马头，马头朝向和面板同侧（朝向听众） | `horse_head`，`headStyle` 可选写实/简约 |
| 弦轴 | 马头下方的弦轴箱，两个弦轴分别从左右两侧横向伸出 | `peg_box`、`peg_l` / `peg_r` |
| 琴杆 | 无指板、无品；演奏时不把弦按到琴杆上 | `neck` 与琴弦之间留出间隙 |
| 琴箱 | 梯形（上窄下宽），也有接近长方形的 | `taper` 参数 |
| 面板 | 早期蒙马皮、驼皮、羊皮等；20 世纪中后期改良后多用木面板并开音孔 | `soundboard`：`skin` / `wood` |
| 琴弦 | 两根，传统用马尾，粗弦与细弦的马尾根数不同（常见说法为约 130 根与 105 根，待核实）；现代多用尼龙 | `string_thick` / `string_thin` |
| 弓 | 马尾弓，弓毛较松，演奏时用右手手指控制弓毛松紧 | `bow` 开关 |
| 尺寸 | 成人琴全长约 1.1–1.2 米（不同制作者差异较大） | `length` 1.0–1.25 m |

## 演奏与音乐

- 坐姿演奏，琴夹在两膝之间，琴头朝上。
- 左手不按弦到琴杆，而是用指甲或指节从侧面顶弦来改变音高。
- 两弦常见为纯四度定弦（也有五度等其他定弦，待核实具体地区）。
- 2008 年，「马头琴传统音乐」（Traditional music of the Morin Khuur）列入联合国教科文组织人类非物质文化遗产代表作名录（2003 年宣布为代表作，由蒙古国申报）。马头琴音乐也列入中国国家级非物质文化遗产名录（批次与编号待核实）。

## 传说

关于马头琴的起源，流传最广的有两个故事：

1. **苏和的白马**（内蒙古流传较广）：牧童苏和的白马被王爷射杀，苏和用白马的骨、皮、尾做成琴，琴头刻成马头来纪念它。
2. **呼和·那木吉勒**（Khökhöö Namjil，蒙古国流传较广）：他的飞马死去后，他用马的头骨和马尾制成了第一把马头琴。

两个故事都把琴和马联系在一起，所以马头琴常被看作马和草原生活的象征。

## 地区差异

- **内蒙古**和**蒙古国（喀尔喀）**的现代马头琴形制都经过了 20 世纪的改良，但琴头雕刻、琴箱比例、装饰风格各有不同。
- 卫拉特（西部蒙古）、图瓦等地有相近的两弦弓弦乐器（如 ikil / igil），琴头不一定是马头，形制差异较大。**本模型不代表这些乐器**，以后应作为单独资产处理。
- 科尔沁一带的「潮尔」（chuur）是另一种相关的拉弦乐器，也应单独处理。

## 使用礼俗（给游戏/场景使用者）

- 马头琴受人尊敬，常放在蒙古包里比较尊贵的位置（正对门的北侧/后方）。常见的说法是不要跨过它，也不要随意放在地上。
- **建议**：不要把它设计成可破坏、用来打斗的武器或滑稽道具。放在室内场景时，摆放在尊位或靠墙立放比较合适。
- 本模型里的弓 `bow` 平放在琴前地面，只是为了展示；实际场景中，更自然的做法是把琴弓和琴一起立放或挂放。

## 来源

- UNESCO ICH: Traditional music of the Morin Khuur — <https://ich.unesco.org/en/RL/traditional-music-of-the-morin-khuur-00068>
- Wikipedia: Morin khuur — <https://en.wikipedia.org/wiki/Morin_khuur>
- 维基百科：马头琴 — <https://zh.wikipedia.org/wiki/马头琴>
- 参考图片：待补（只用自拍或开放授权图片，例如 Wikimedia Commons，并在这里逐条记录作者和许可）

模型依据的是通用的传统形制，不复刻任何一位制作者或任何一家博物馆的具体藏品。

---

## English summary

The morin khuur is the two-string bowed fiddle of the Mongols, named for the carved horse head at the top of the neck. The strings were traditionally horsehair and are stopped by touching them from the side with fingernails or knuckles, never pressed onto the neck. The soundbox is trapezoidal and was once covered with skin; 20th-century reformed instruments use a wooden face with sound holes, which the `soundboard` param captures. *Traditional music of the Morin Khuur* is on UNESCO's Representative List of the Intangible Cultural Heritage of Humanity (proclaimed in 2003, inscribed in 2008).

Usage note: the instrument is treated with respect, often kept in the place of honor in a ger, and not stepped over. Please do not use it as a breakable prop or a weapon.
