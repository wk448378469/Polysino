# 赫哲族鱼皮衣 · Hezhen fish-skin coat

- 民族：赫哲族
- 赫哲语名称：乌提库（不同资料的转写可能不同）
- 类别：服饰 · 鱼皮长衣

## 形制要点

| 部位 | 资料中的形制 | 模型里的处理 |
|---|---|---|
| 材料 | 鱼皮经过剥皮、晒干、刮鳞、夯熟、染色后使用 | `coat_body`、`sleeve_l`、`sleeve_r` 用浅黄褐色鱼皮区分主体 |
| 衣形 | 长衣通常过膝，腰身略窄，底摆和下身较宽，整体接近扇形 | `coatLength` 和 `hemWidth` 控制上窄下宽的轮廓 |
| 拼接 | 由数十张鱼皮剪裁后拼缝，接缝是衣形的一部分 | 身片、袖片、衣襟和袖口保留独立语义部件与滚边 |
| 开襟 | 藏品中可见大襟、斜襟和前胸装饰 | `diagonal_placket`、`collar` 和一排可见缝线表现斜襟 |
| 装饰 | 狗鱼皮或怀头鱼皮可染色后剪成卷草纹、鱼纹等贴花 | `appliqué` 预设提供素面、卷草纹和鱼纹 |
| 收束 | 腰间可配鱼皮带或布带，袖口有滚边 | `belt`、`waist_belt` 和两侧 `cuff_*` |

## 容易做错的地方

- 鱼皮衣是拼接服装，不是整块光滑的塑料外壳。模型保留身片、袖片和接缝，方便查看制作逻辑。
- “鱼皮衣”是广义称呼，长衣、短衣、套裤、鞋和包袱皮都属于鱼皮服饰。这个资产只表现长衣，不把一种地方形制写成唯一标准。
- 装饰纹样存在地区和时代差异。素面、卷草纹和鱼纹是可切换的展示变体，颜色是概念化的低多边形配色。
- 鱼皮服饰曾是渔猎生活中的实用衣物，如今更多出现在博物馆、传承展示和节庆场合。模型不附着人物或特定仪式姿态。

## 来源

- 中央民族大学民族博物馆：《北方民族服饰》
  <https://bwg.muc.edu.cn/info/1021/1153.htm>
- 中国丝绸博物馆：《一物 Vol.48｜赫哲族鱼皮服饰》
  <https://www.chinasilkmuseum.com/cs/info_164.aspx?itemid=28462&parent=>
- 中国非物质文化遗产网：《赫哲族鱼皮制作技艺》
  <https://www.ihchina.cn/Article/Index/detail?id=14425>
- 北京服装学院民族服饰博物馆藏品说明：《赫哲族鱼皮饰如意卷草纹大襟衣》
  <https://artsandculture.google.com/asset/hezhe-people%E2%80%99s-fish-skin-jacket-with-diagonal-placket-and-vol-grass-patterns/AgHWiehmU4JvqQ?hl=zh-cn>

模型依据的是公开资料中反复出现的长衣、斜襟、拼皮和贴花特征。面片数量、缝线密度和配色是展示用近似，不复刻某一件馆藏。

## English summary

Hezhen fish-skin clothing is made from softened and stitched fish skins. The long coat commonly falls below the knee, narrows at the waist, and opens into a wider hem. Museum examples show separate panels, diagonal fronts, finished cuffs, and appliqué cut from dyed fish skin or leather. Scrolls and fish motifs vary by region and period, so this asset offers plain, scroll, and fish variants. The model represents a long coat for study and exhibition. It does not claim that one silhouette or decoration is the only Hezhen form.
