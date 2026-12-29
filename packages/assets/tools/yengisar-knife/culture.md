# 英吉沙小刀 · Yengisar knife

- 本民族名称：پىچاق（维吾尔语的「刀」；汉语称「英吉沙小刀」）
- 民族：维吾尔族
- 类别：工具 · 刀具

> 状态：v0.3，2026-12-29 按 `refs/01`、`refs/02` 改了柄头、皮鞘和挂带，加了彩片拼柄。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 一般长 11–12 厘米，最长的半米以上，最短的两寸左右 | `bladeLength`，默认 12 cm；资料没说明是刃长还是全长，这里按刃长处理 |
| 整体 | 典型的维吾尔族弯刀，刀尖向后倾，柄头向前倾，呈 S 形 | 默认的月牙刀身配鸟头弯柄 |
| 刀身 | 有月牙、鱼腹等式样。照片里的弯刀，刀身宽，刀尖翘到刀背外侧 | `blade`：月牙、鱼腹、直刃 |
| 护口 | 弯柄贴着刀背，铜护口呈阶梯形，前端与刀身同宽；直柄居中，护手两头翘出 | `bolster` |
| 刀柄 | 或弯或直，有铜、银、角、木等；有的柄头像红嘴山鸦、百灵鸟头 | `handle`，鸟头的背线和柄身连成一气，头顶圆鼓，尖端往下勾住手指，边缘一圈彩点 |
| 镶嵌 | 彩色石片、玻璃、贝壳、骨、角拼成一段段。照片里的一把，浅色柄片点红点，两头是蓝底红三角花边；另外两把是彩片拼的，`refs/01` 蓝、绿、红三段，银色金属件 | `plates`、`borders`、`triangles`、`dots`；`segments` 换成彩片拼柄 |
| 刀鞘 | 牛羊皮压花，里面有薄木衬，多为红色，也有黑色、褐色；也有铜鞘。照片里的皮鞘沿边压花边，中间一列花叶相间，鞘口有三四枚黑色空心铆圈；`refs/01` 鞘身缠着几道浅色皮条，皮条连到鞘口上方的浅色宽挂带 | `sheath`、`sheath_pattern`、`sheath_eyelets`、`thong`、`belt_loop`，鞘是空心的 |

## 容易做错的地方

- 装饰重点在刀柄。日用刀刀身素净，陈列用的也有錾花鎏金的，模型做素面。
- 弯柄贴着刀背一侧，不在刀身正中。
- 它是切瓜、割肉的日用刀，不是战斗用的匕首。
- 沙雅、伊犁、焉耆、莎车等地的刀另有式样，不要混在一起。

## 用途与礼俗

- 切瓜、割肉、宰羊都用它，也佩在腰侧作装饰。
- 工匠会在刀身上留标记，如新月、葫芦、石榴花、巴旦木花或自己的名号；模型没有刻标记，以免冒用真实工匠的记号。
- 「维吾尔族传统小刀制作技艺」2008 年列入第二批国家级非遗名录（Ⅷ-122，新疆英吉沙县）。

## 来源

- 中国非物质文化遗产网：维吾尔族传统小刀制作技艺 — <https://www.ihchina.cn/project_details/14526/>

模型依据的是通用形制，不复刻任何一位工匠的作品。

## 参考图片

各部比例按照片目测。刀身、护口和柄头的錾花没有做，皮条绕法和挂带背后的样子是估计。`refs/02` 的刀身上錾着字，模型不做。

照片来自 Wikimedia Commons，保留原来的许可，不适用本项目的 CC BY 4.0。

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-curved.jpg` | 弯柄鸟头刀和皮鞘 | HaziiDozen | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E8%8B%B1%E5%90%89%E6%B2%99%E5%B0%8F%E5%88%802.jpg) |
| `refs/02-straight.jpg` | 直柄带护手的刀和皮鞘 | HaziiDozen | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E8%8B%B1%E5%90%89%E6%B2%99%E5%B0%8F%E5%88%801.jpg) |
| `refs/03-stall.jpg` | 英吉沙的刀摊，弯柄、直柄都有 | George6996 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Handmade_knives_stall_in_Yengisar%2C_Xinjiang.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 中国非物质文化遗产网（见上）
- 中国文艺网：英吉沙小刀（刀柄、刀鞘、标记） — <https://www.cflac.org.cn/gymssy/ctgymsml/jsgy/201305/t20130529_193656.html>
- 英吉沙县人民政府：地方特产（式样、尺寸、用途） — <http://www.yjs.gov.cn/yjs/c106846/202110/745ebddc706a4585864f98c3ed831680.shtml>
- 中华网：英吉沙小刀（佩带） — <https://culture.china.com/heritage/11171062/20170930/31530305_all.html>
- 新浪博客：新疆英吉沙手工刀（S 形弯刀、柄料，看过一把直柄刀和皮鞘的照片，2026-12-23） — <https://blog.sina.com.cn/s/blog_57199a100102dr1b.html>
- 工人日报：一把非遗小刀是如何制作而成的（看过陈列的弯刀照片，2026-12-23） — <https://finance.sina.cn/2023-09-06/detail-imzktqek0716801.d.html>
- 新疆视窗：英吉沙小刀（S 形为典型造型，2026-12-23） — <https://lookxj.com/news/article-280.html>
- 维基词典：维吾尔文写法 — <https://en.wiktionary.org/wiki/%D9%BE%D9%89%DA%86%D8%A7%D9%82>

---

## English summary

Uyghur smiths in Yengisar County, Xinjiang, forge these small knives by hand for cutting melons and meat and for wearing at the waist. Most are 11–12 cm long. The typical outline is a long S, with the point swept back and the butt leaning forward. Curved handles run along the spine behind a stepped brass collar. They are pieced together from brass, silver, bone, horn, colored stones and shell, and some end in the head of a chough or a lark. The sheath is pressed cowhide or sheepskin over a thin wooden lining, usually red. The craft has been on China's national intangible heritage list since 2008. Proportions, inlay, the black eyelets and the pale thong round the sheath are judged from photographs. Makers' marks are left out on purpose.
