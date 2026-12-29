# 马头琴 · Morin khuur

- 本民族名称：ᠮᠣᠷᠢᠨ ᠬᠤᠭᠤᠷ（传统蒙古文），意为「马的琴」
- 民族：蒙古族（中国内蒙古、新疆、甘肃、青海、辽宁、吉林、黑龙江等地，以及蒙古国、俄罗斯布里亚特等地）
- 类别：乐器 · 拉弦乐器

> 状态：v0.2，2026-12-23 按四张实物照片重做，此前已经过一轮联网复核（见文末「复核来源」）。仍标「待核实」「待补」的条目还没有可靠结论。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 琴头 | 雕成马头，马头朝向和面板同侧（朝向听众）。四张照片都是弯颈垂头、双耳竖起，颈后刻鬃毛 | `horse_head`、`mane`，`headStyle` 可选写实/简约 |
| 弦轴 | 马头下方的弦轴箱，两个弦轴分别从左右两侧横向伸出，一高一低，轴柄粗大，约有手掌宽那么长 | `peg_box` 正面开槽，弦绕在槽里的轴杆上；`peg_l` 低、`peg_r` 高 |
| 琴杆 | 无品；琴杆正面是平的指板，与弦之间留有较大空隙，演奏时不把弦压到指板上；下端加宽落在琴箱上 | `neck`、`fingerboard`，与琴弦之间留出间隙 |
| 琴箱 | 梯形（上窄下宽），也有接近长方形的 | `taper` 参数 |
| 面板 | 早期蒙马皮、驼皮、羊皮等；20 世纪中后期改良后多用木面板并开音孔。照片二、四的音孔为弯钩形，照片一（内蒙古式）是断成几段的卷草，四角嵌黑色卷草，外圈一道细黑线，照片三没有音孔 | `soundboard`：`skin` 无音孔 / `wood` 开一对弯钩形音孔，`scroll` 照照片一开卷草音孔（2026-12-29 补），箱体中空 |
| 码子、系弦板 | 照片里码子双脚，立在面板中线偏上；系弦板是上宽下窄的长木片，用绳绕过琴箱下沿系住 | `bridge`、`tailpiece`、`tail_loop` |
| 琴弦 | 两根，传统用马尾，粗弦与细弦的马尾根数不同，说法不一：蒙古国和英文文献多记约 130 根与 105 根，内蒙古、新疆文献多记约 120 根与 80 根；现代多用尼龙 | `string_thick` / `string_thin` |
| 弓 | 马尾弓，弓毛较松，演奏时用右手手指控制弓毛松紧 | `bow` 开关 |
| 尺寸 | 成人琴全长约 1.0–1.2 米，现代标准琴约 1.15 米；传统室内用的小琴可短至约 0.7 米 | `length` 1.0–1.25 m |

**蒙皮彩绘款**照民族文化宫的一把做，是中华人民共和国成立初期蒙古族代表敬献的礼品。琴身长 112、最宽 31 厘米，弓长 79.5 厘米。琴箱梯形扁平，马皮蒙面，深色底上画团寿和四角的蝙蝠卷草，侧面也有卷草；前后两面比侧板略宽。弦从码子直接拉到箱底，没有系弦板。实物琴杆正面还画着佛教的八宝，弦轴和琴弓有彩色条纹，模型都没有做；角上的蝙蝠简化成卷草，团寿的笔画也作了简化。

**设计估计**：除上面这一把，没有查到其他款各部位的实测尺寸。琴箱高 33 厘米、下宽 26 厘米、弦轴长约 13 厘米，都按照片比例推算；照片一的卷草只取走势，外圈的白边没有做；照片四的面板和指板有浮雕，模型没有做。

## 演奏与音乐

- 坐姿演奏，琴夹在两膝之间，琴头朝上。
- 左手不把弦压到指板上：食指、中指用指甲根从侧面顶弦，无名指、小指多用指尖顶弦。
- 右手持弓在两弦**外侧**拉奏，这一点和二胡（弓毛夹在两弦之间）不同。
- 两弦常见为四度定弦（百度百科称国际主流为「反四度」定弦），也有五度定弦。
- 2008 年，「马头琴传统音乐」（Traditional music of the Morin Khuur）列入联合国教科文组织人类非物质文化遗产代表作名录（2003 年宣布为代表作，由蒙古国申报）。「蒙古族马头琴音乐」2006 年列入第一批国家级非物质文化遗产名录（编号 Ⅱ—35，内蒙古自治区申报），后来又扩展了吉林前郭尔罗斯和辽宁阜新的项目；「马头琴制作技艺」2011 年列入第三批名录。

## 传说

关于马头琴的起源，流传最广的有两个故事：

1. **苏和的白马**（内蒙古流传较广）：牧童苏和的白马被王爷射杀，苏和用白马的骨、皮、尾做成琴，琴头刻成马头来纪念它。
2. **呼和·那木吉勒**（蒙古国流传较广）：他的飞马死去后，他用马的头骨和马尾制成了第一把马头琴。

两个故事都把琴和马联系在一起，所以马头琴常被看作马和草原生活的象征。

## 地区差异

- **内蒙古**和**蒙古国（喀尔喀）**的现代马头琴形制都经过了 20 世纪的改良，但琴头雕刻、琴箱比例、装饰风格各有不同。
- 卫拉特（西部蒙古）、图瓦等地有相近的两弦弓弦乐器（如 ikil / igil），琴头不一定是马头，形制差异较大。**本模型不代表这些乐器**，以后应作为单独资产处理。
- 科尔沁一带的「潮尔」（潮尔琴）是一种历史上密切相关的二弦马尾拉弦乐器，多数学者认为现代马头琴由它演变而来（百度百科的说法是两者「同源分流」，并称马头琴蒙古语也叫「潮尔」），2014 年「潮尔」列入第四批国家级非遗名录（Ⅱ—169）。它也应单独处理。注意不要和同名的气鸣乐器「冒顿潮尔」、喉音唱法「浩林潮尔」混淆。

## 使用礼俗（给游戏/场景使用者）

- 马头琴受人尊敬，常放在蒙古包里比较尊贵的位置（正对门的北侧/后方）。常见的说法是不要跨过它，也不要随意放在地上。
- **建议**：不要把它设计成可破坏、用来打斗的武器或滑稽道具。放在室内场景时，摆放在尊位或靠墙立放比较合适。
- 本模型里的弓 `bow` 平放在琴前地面，只是为了展示；实际场景中，更自然的做法是把琴弓和琴一起立放或挂放。

## 来源

- UNESCO ICH: Traditional music of the Morin Khuur — <https://ich.unesco.org/en/RL/traditional-music-of-the-morin-khuur-00068>
- Wikipedia: Morin khuur — <https://en.wikipedia.org/wiki/Morin_khuur>
- 维基百科：马头琴 — <https://zh.wikipedia.org/wiki/马头琴>
- 民族文化宫：蒙古族木质蒙皮雕花马头琴（2026-12-28 读过原文；尺寸、纹样和材料，照片没有收进本目录） — <https://www.cpon.cn/cms/a/7105.html>
- 参考图片：见下方「参考图片」一节

模型依据的是通用的传统形制，不复刻任何一位制作者或任何一家博物馆的具体藏品。


## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-inner-mongolia-style.jpg` | 内蒙古式马头琴 | Mizu basyo at Japanese Wikipedia | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Morin_Khuur,_South_Mongolian_Style.jpg) |
| `refs/02-mongolia-style.jpg` | 蒙古国式马头琴 | Mizu_Basyo | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Morin_Khuur,_Today%27s_North_Mongolian_Style.jpg) |
| `refs/03-museum-older.jpg` | 蒙古国国家博物馆藏马头琴 | Brücke-Osteuropa | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Morin_Khuur.JPG) |
| `refs/04-in-a-ger.jpg` | 蒙古包内摆放的马头琴 | Brücke-Osteuropa | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Mongolian_horse_violin.JPG) |

## 复核来源

2026-12-08 对本文做过一轮联网复核，并与百度百科对照：原标「待核实」的条目，证实的去掉了标记，有出入的按来源改正，说法不一的并列写出。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- 蒙古国总统府传统蒙古文官网报道 — <https://president.mn/mng/?p=12636>
- 锡林郭勒盟行政公署蒙古文政务门户网站 — <http://mgl.xlgl.gov.cn/mobile//189/1892/2026/4/13/682e0052ff79d156b0404829eb265d7c.html>
- en.wiktionary.org — <https://en.wiktionary.org/wiki/%D0%BC%D0%BE%D1%80%D0%B8%D0%BD_%D1%85%D1%83%D1%83%D1%80>
- 维基百科：马头琴 / Wikipedia: Morin khuur — <https://zh.wikipedia.org/zh-cn/%E9%A9%AC%E5%A4%B4%E7%90%B4>
- Wikipedia: Morin khuur — <https://en.wikipedia.org/wiki/Morin_khuur>
- European Association of Folklore Festivals (EAFF): Musical instruments — <https://eaff.eu/en/news/2020-04-08-musical-instruments-symbol-of-inner-mongolia>
- 中国蒙古族乐器综述（引述布仁白乙、乐声《蒙古族传统乐器》） — <http://www.mgl9.com/post/6458.html>
- 联合早报：琴头一匹马弦上万里风 蒙古马头琴带来草原之声 — <https://www.zaobao.com.sg/lifestyle/culture/story20260216-8443351>
- 中国民族文化资源库：草原神韵马头琴 — <http://www.minwang.com.cn/mzwhzyk/674771/682440/682443/669446/index.html>
- 华音网：蒙古族马尾胡琴类乐器传统演奏法的当代保护与传承 — <https://www.huain.com/article/erhu/2023/0823/2138.html>
- 中国艺术人类学：马头琴制作工艺的田野调查（李旭东等） — <http://www.artanthropology.com/wap.aspx?nid=1822&p=1&cp=3&cid=11>
- UNESCO ICH: Traditional music of the Morin Khuur — <https://ich.unesco.org/en/RL/traditional-music-of-the-morin-khuur-00068>
- 中国非物质文化遗产网：马头琴传统音乐 — <https://www.ihchina.cn/directory_details/11752>
- 中国非物质文化遗产网：国务院关于公布第一批国家级非物质文化遗产名录的通知（国发〔2006〕18号） — <https://www.ihchina.cn/zhengce_details/11546>
- 百度百科：马头琴 — <https://baike.baidu.com/item/%E9%A9%AC%E5%A4%B4%E7%90%B4/352644>
- 百度百科：潮尔 — <https://baike.baidu.com/item/%E6%BD%AE%E5%B0%94/915044>

---

## English summary

The morin khuur is the two-string bowed fiddle of the Mongols, named for the carved horse head at the top of the neck. The strings were traditionally horsehair; the left hand stops them from the side with fingernails and fingertips, never pressing them onto the fretless fingerboard, and the bow plays from outside the two strings. The soundbox is trapezoidal and was once covered with skin; 20th-century reformed instruments use a wooden face with sound holes, which the `soundboard` param captures. *Traditional music of the Morin Khuur* is on UNESCO's Representative List of the Intangible Cultural Heritage of Humanity (proclaimed in 2003, inscribed in 2008).

Usage note: the instrument is treated with respect, often kept in the place of honor in a ger, and not stepped over. Please do not use it as a breakable prop or a weapon.
