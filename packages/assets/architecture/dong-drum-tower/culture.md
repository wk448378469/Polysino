# 侗族鼓楼 · Dong drum tower

- 民族：侗族（贵州黎平、从江、榕江，广西三江、龙胜，湖南通道等地）
- 类别：建筑 · 村寨公共建筑

> 状态：v0.1，构造读过原文，并对照肇兴和广西的开放授权照片。侗族没有传统文字（现行侗文是 20 世纪创制的拉丁字母文字），所以不写民族文字名称。

## 形制要点（建模依据）

这里做的是黔东南常见的密檐式宝塔型鼓楼。广西三江、龙胜一带多为楼阁式，没有做。

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 平面与檐层 | 平面角数取偶数（四、六、八角），重檐层数取单数，三到十七层不等 | `plan`：四角、八角、四角变八角；`eaves` 5–15 层，只取单数 |
| 柱 | 最常见的是四根主承柱（象征四季）加十二根檐柱（象征十二个月）；也有「内四柱外八角」的 | `posts`：四角时 4 + 12 根，八角时 4 + 8 根 |
| 底层 | 方形无墙，中央是终年不熄的火塘，四周设长凳 | `hearth`、`benches` |
| 重檐 | 层层叠起，形如杉树；檐角翘起，封檐板上有彩绘 | `eave_*`，涂白的封檐板与角脊；`frieze_paint_*` 只画在底层 |
| 宝顶 | 顶上的小阁里放牛皮大鼓，有事由后生登顶敲鼓；宝顶下多有密集斗拱 | `crown_loft`、`drum`；`honeycomb` |
| 构造 | 杉木凿榫衔接，不用一钉一铆；由掌墨师用一根丈杆指挥施工 | 只表现外形，不做榫卯 |

## 容易做错的地方

- 檐层数必须是单数。
- 底层是敞开的聚会场所，不是封闭的房间。
- 鼓楼属于寨子或房族，一个寨子可以有几座（如肇兴有五座）。它不是寺庙，也不是佛塔。

## 用途与礼俗

- 议事、断事、迎宾送客、节日唱歌跳舞都在鼓楼和楼前的鼓楼坪进行。
- 立架常在夜间进行，主架立好时恰好天亮；建成后要「放鼓」，把大鼓送上楼顶。
- 「侗族木构建筑营造技艺」2006 年列入第一批国家级非遗名录（Ⅷ-30，广西三江）。

## 来源

- 中国非物质文化遗产网：侗族木构建筑营造技艺 — <https://www.ihchina.cn/project_details/14313>

模型依据的是通用形制，不复刻任何一座真实的鼓楼。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-zhaoxing-tower.jpg` | 贵州黎平肇兴的鼓楼与民居 | Rutger van der Maar | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Zhaoxing_drum_tower.jpg) |
| `refs/02-guangxi-tower.jpg` | 广西的一座八角鼓楼，底层的柱、长凳和台基 | Moreven | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Guangxi,_China,_annual_traditional_songs_and_dances_of_the_Miao_ethnic_group,_rare_buildings_of_ethnic_minorities_03.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 维基百科（中文）：侗寨鼓楼（角数与檐层、柱的象征、立架与放鼓） — <https://zh.wikipedia.org/zh-hans/%E4%BE%97%E5%AF%A8%E9%BC%93%E6%A5%BC>
- 搜狐转载：侗寨鼓楼——木构建筑的瑰宝（火塘与长凳、三到十七层、宝顶放鼓、密檐式与楼阁式的分布） — <https://www.sohu.com/a/579472956_121119388>
- 中国娱乐在线转载《文艺生活》：侗族鼓楼营造技艺研究与传承探索（形如杉树、夜间立架） — <http://www.oxiang.com/news/20170805/67360.html>

只见于搜索摘录：非遗名录编号；增冲鼓楼的尺寸。

推定的部分：各层檐的高度和出檐、台基、楼梯（没有做）、宝顶小阁的样式和鼓的大小。

---

## English summary

Every Dong village has at least one drum tower: a fir-wood tower of stacked eaves, shaped like a fir tree and joined entirely with mortise and tenon. The eaves are always odd in number, from three to seventeen tiers, and the plan has four, six or eight corners. Often four great pillars stand inside a ring of twelve outer posts, for the seasons and the months. The ground floor is open, with a hearth that is kept burning and benches all round; villagers meet, settle matters, welcome guests and sing there. A drum hangs in the crown and is beaten to call everyone together. The building craft has been on China's national heritage list since 2006. This model shows the dense-eaved, pagoda-like type of southeastern Guizhou; the storied type of Sanjiang and Longsheng is not covered. The Dong have no traditional script, so no native-script name is given.
