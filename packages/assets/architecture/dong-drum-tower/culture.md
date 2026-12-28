# 侗族鼓楼 · Dong drum tower

- 民族：侗族（贵州黎平、从江、榕江，广西三江、龙胜，湖南通道等地）
- 类别：建筑 · 村寨公共建筑

本模型参考黔东南的密檐式鼓楼，取意于肇兴等地的照片。广西三江、龙胜等地也能见到楼阁式鼓楼。本次只展示密檐式，尺寸和层数不对应某座具体建筑。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 平面与檐层 | 平面角数取偶数（四、六、八角），重檐层数取单数，三到十七层不等 | `plan`：四角、八角、四角变八角；`eaves` 5–15 层，只取单数 |
| 柱 | 最常见的是四根主承柱（象征四季）加十二根檐柱（象征十二个月）；也有「内四柱外八角」的 | `posts`：四角时 4 + 12 根，八角时 4 + 8 根 |
| 底层 | 方形无墙，中央常设火塘，长凳环绕其外 | `hearth`、`benches` |
| 重檐 | 层层叠起，形如杉树；檐角翘起，封檐板上有彩绘 | `eave_*`，涂白的封檐板与角脊；`frieze_paint_*` 只画在底层 |
| 宝顶 | 小阁悬鼓，击鼓可以召集寨民。宝顶下可见密集斗拱 | `crown_loft`、`drum`、`drum_beam`、`honeycomb` |
| 构造 | 杉木凿榫衔接，不用一钉一铆；由掌墨师用一根丈杆指挥施工 | 只表现外形，不做榫卯 |

## 放大看结构

- 从正面双击顶层小阁，可以看见鼓腰比两端细。两面鼓皮接在鼓腔端口，鼓箍环抱鼓身，吊带上接横梁，梁端搭到阁柱。肇兴的悬鼓有文字记载，双带吊挂、鼓身配色和具体尺寸为建模推定。
- 小阁下方以栏板围合，外侧、压顶和内侧相接。打开或关闭蜂窝斗拱时，宝顶承座都接到檐底。檐底顺着翘角转折，首层彩绘与封檐板共用一层表面。

- 顶亭照肇兴的照片（`refs/01`）收小，2026-12-28 改。照片里顶亭屋檐宽约为底檐的三分之一，比它下面那层檐窄；模型取五分之二，好容下悬鼓。照片里的顶亭是长脊的四角屋顶，模型用攒尖顶。

## 容易做错的地方

- 檐层数必须是单数。
- 底层是敞开的聚会场所，不是封闭的房间。
- 鼓楼属于寨子或房族，一个寨子可以有几座（如肇兴有五座）。它不是寺庙，也不是佛塔。

## 用途与礼俗

- 议事、断事、迎宾送客、节日唱歌跳舞都在鼓楼和楼前的鼓楼坪进行。
- 立架常在夜间进行，主架立好时恰好天亮；建成后要「放鼓」，把大鼓送上楼顶。
- 「侗族木构建筑营造技艺」2006 年列入第一批国家级非遗名录（Ⅷ-30，广西三江）。

## 来源

- [贵州广播电视台 · 风物贵州，鼓楼边的侗寨](https://www.gzstv.com/a/fe62ff09c2df487b8fbc8cda2a1e82ec)，核对肇兴五座鼓楼及顶层悬挂的细腰牛皮长鼓。
- [国家民委 · 肇兴侗寨的变与不变](https://www.neac.gov.cn/seac/c102655/201901/1131851.shtml)，核对楼下火塘、长凳和顶层牛皮鼓。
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

2026-12-22 在中国非物质文化遗产网核对项目编号和公布年份。增冲鼓楼的尺寸未用作本模型的测量依据。

推定的部分：各层檐的高度和出檐、台基、楼梯（没有做）、宝顶小阁的样式和鼓的大小。

---

## English summary

This study of a dense-eaved Dong drum tower draws on southeastern Guizhou. The open hall has benches and an optional hearth. In the loft, a long waisted drum hangs below a beam between two posts. Accounts from Zhaoxing describe a suspended hide drum. The paired straps and bands, colours and dimensions are illustrative. The model omits stairs and individual timber joints.
