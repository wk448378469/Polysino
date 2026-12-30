# 手持转经筒 · Hand prayer wheel

- 本民族名称：མ་ནི་ཆོས་འཁོར（汉语称「转经筒」「手摇经筒」）
- 民族：藏族；藏传佛教流传的其他民族地区也使用
- 类别：礼俗 · 法器（神圣之物）

> 状态：结构和礼俗读过原文，并与开放授权照片和维多利亚与艾尔伯特博物馆的馆藏记录对照。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 经筒 | 圆柱形金属筒，多有凸起花纹，里面装经卷 | `drum`、`drum_bands`、`drum_panels`；经卷在筒内，不可见 |
| 筒式 | 开放授权照片里的三件，盖和底都张出宽檐；维多利亚与艾尔伯特博物馆的几件多是平盖直筒，盖面有浅浮雕莲瓣，中间一道箍把字分成上下两圈 | `form`：`flared` 宽檐伞盖，`flat` 平盖双层，`discs` 双盘素筒（2026-12-30 照 `refs/02` 补：窄筒夹在上下两片宽而薄的圆盘之间，中间三道细环，盖是瓜棱小穹顶，柄尾是外撇的金属座） |
| 大小 | 馆藏实例：银鎏金的一件高 33、宽 10 厘米；银筒乌木柄的一件高 25.7、筒径 6.35 厘米；骨制的一件高 24.8、筒径 5.7 厘米；单独的经筒长 7.6–10.2、直径 6–9.5 厘米。另有实例：一件长约 30 厘米、筒径约 8 厘米；一件 19 世纪的长约 20 厘米、筒径不到 5 厘米 | `length` 默认 0.30 m，`drumDiameter` 默认 8 cm |
| 轴与垫 | 经筒套在手柄的金属轴上，轴承处常垫海螺片 | `pin`、`bearing` |
| 坠子 | 筒侧用绳或短链系小坠，靠惯性让经筒持续转动；平盖双层的筒，链环多装在中间那道箍上，链子同筒身差不多长 | `chain`、`weight`；`turning` 切换甩开和下垂 |
| 筒盖 | 伞形盖，顶上有尖饰，有的镶珊瑚、绿松石；平盖上是莲瓣和花苞形小钮 | `lid`、`finial`、`inlay` |
| 手柄 | 木制或金属制 | `handle` |

## 有意省略的内容

真实的经筒上刻有六字真言。低面数模型刻不清楚，仿造的假文字用在神圣之物上也不合适，所以筒身只做素面凸板。使用者如果要加上真言，请请教懂藏文的人。

## 容易做错的地方

- 平盖双层的筒没有张出的宽檐，也不镶红绿石；各种筒式的部件不要混用。
- 双盘素筒的照片没有写尺寸，各部分按照片比例做，全长 27 厘米是估计。柄尾金属座上的刻纹没有做。
- 坠子系在筒身侧面，不在手柄上。
- 转动方向从上往下看是顺时针；动画不要做反。模型里坠子落在转动方向的后面。
- 木座是展示用的，不是经筒的一部分。

## 用途与礼俗

- 筒里的经文每转一圈，等于念诵一遍。转动时宜专心，并默念真言。
- 藏传佛教信众顺时针转动，不逆转；苯教的绕行方向相反（后一点只见于搜索摘录）。
- 不要从转经筒等宗教用品上跨过。
- 不应做成玩具、武器或可破坏的道具。

## 来源

- 百度百科：转经筒 — <https://baike.baidu.com/item/%E8%BD%AC%E7%BB%8F%E7%AD%92/92440>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-copper-with-scroll.jpg` | 打开的经筒和里面的经卷 | Dennis G. Jarvis | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:DGJ_4743_-_Prayer_Wheel_with_internal_holy_scriptures.jpg) |
| `refs/02-early-20th-century.jpg` | 20 世纪初的木柄经筒 | Clemensmarabu | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Tibetan_prayer_wheel.jpg) |
| `refs/03-bone-and-silver.jpg` | 19 世纪骨银镶嵌经筒（洛杉矶郡艺术博物馆藏） | 未署名 | 公有领域 | [Commons](https://commons.wikimedia.org/wiki/File:Prayer_Wheel_LACMA_AC1994.116.7.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 维基百科（英文）：转经筒（结构、海螺轴承、坠子、转向） — <https://en.wikipedia.org/wiki/Prayer_wheel>
- 维基百科（中文）：转经筒 — <https://zh.wikipedia.org/zh-hans/%E8%BD%89%E7%B6%93%E7%AD%92>
- 西藏藏语言文字网：藏族习俗禁忌（不跨越、不逆转） — <http://cn.zyw.xizang.gov.cn/xzwh/xzwh_895/201805/t20180510_159741.html>
- 中国人大网转载：西藏的风俗禁忌（不跨越法器、不逆转） — <http://www.npc.gov.cn/zgrdw/npc/zt/qt/xzdbtcfmj/2009-03/18/content_1493882.htm>

2026-12-26 核对筒式和尺寸时读过维多利亚与艾尔伯特博物馆的下列馆藏记录，并看过照片（照片未收入本库）：

- 银鎏金转经筒 IS.29 to B-1965 — <https://collections.vam.ac.uk/item/O456315/>
- 银筒乌木柄转经筒 313-1906 — <https://collections.vam.ac.uk/item/O456230/>
- 骨制转经筒 IS.30-1965 — <https://collections.vam.ac.uk/item/O118701/>
- 铜经筒 819-1874 — <https://collections.vam.ac.uk/item/O456238/>
- 银经筒 IM.98-1929 — <https://collections.vam.ac.uk/item/O456237/>
- 银经筒 IM.99-1929 — <https://collections.vam.ac.uk/item/O456240/>
- 铜经筒 IM.97-1929 — <https://collections.vam.ac.uk/item/O456246/>

藏文写法见于维基词典和一部佛教百科的搜索摘录，待懂藏文的人确认。

---

## English summary

The hand prayer wheel is a sacred object of Tibetan Buddhism. A metal drum holding a scroll of printed prayers turns on a pin set in the handle, often on a bearing of conch shell; a small weight on a chain keeps it spinning with a slight motion of the wrist. Each turn counts as one recitation of the prayers inside. It is turned clockwise as seen from above, and one does not step over it. Real drums carry a six-syllable mantra; the raised panels here are left blank on purpose, because imitation script would be out of place on a sacred object. Three drum forms are offered: one with a flared, parasol-like lid, a plain one between two broad thin discs after an early 20th-century piece, and one with straight sides, a flat lotus lid and a middle band between two rows of panels, after several pieces in the Victoria and Albert Museum. The stand is only for display.
