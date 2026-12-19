# 蒙古族蒙古袍 · Mongolian deel

- 民族：蒙古族
- 蒙古语名称：дээл（deel）
- 类别：服饰 · 长袍

## 形制要点

| 部位 | 资料中的形制 | 模型里的处理 |
|---|---|---|
| 衣身 | 长袍通常宽大、长及膝下或更长，适合草原防风和骑乘 | `deel_body` 保留上窄下宽的衣身，`coatLength` 和 `hemWidth` 可调 |
| 闭合 | 蒙古袍常见右衽、斜襟和高领 | `high_collar`、`right_lapel`、`right_front_edge` 明确显示右侧叠襟 |
| 袖子 | 长袖、袖口收边，冬季形制可以更厚重 | `sleeve_left`、`sleeve_right` 和 `cuff_*` 分开建模 |
| 腰部 | 以绸带或布带系腰，既收束衣身也方便马上活动 | `waist_sash`、`sash_knot`、`sash_tail` 表示系带和垂尾 |
| 边饰 | 领口、襟边、袖口和下摆可用对比色滚边 | `trimStyle` 控制素边或对比滚边，部件保留独立语义 |

## 容易做错的地方

- 蒙古袍不是一套固定颜色或单一部落的制服。不同地区、季节、性别、年龄和节庆场合都有差异，模型把滚边和配色作为展示参数。
- 右衽的叠襟要落在穿着者右侧，不能把前襟做成正中拉链。这里用右侧斜襟和前边线提示重叠关系。
- 袍身宽大、下摆和袖子会服务于骑乘与防风，不能做成贴身西式外套。`side_slit_*` 表示下摆两侧的骑乘开衩。
- 这个资产只表现蒙古袍本身，没有把腰带、帽子、靴子或蒙古刀强行合并进来；它们在图鉴中分别作为可组合的器物或服饰内容。

## 来源

- 中国非物质文化遗产网：《蒙古族服饰》
  <https://www.ihchina.cn/project_details/15249/>
- 国家民族事务委员会：《风俗文化 · 蒙古族》
  <https://www.neac.gov.cn/seac/ztzl/201806/1066617.shtml>
- UNESCO：《Traditional Mongol clothing, Deel》
  <https://ich.unesco.org/doc/src/ITH-11-6.COM-CONF.206-13%2BCorr.%2BAdd.-EN.pdf?v=1322239617#page=50>

模型依据公开资料中的长袍、右衽、高领、长袖和腰带特征。衣片比例、缝线密度和颜色是用于观察结构的低多边形近似，不复刻某一件馆藏或某一地区的完整礼服。

## English summary

The Mongolian deel is a long robe with a right-closing front, high collar, long sleeves, and a sash. Its loose body supports riding and protects against steppe weather. Trim, colours, length, and sleeve details vary by region, season, gender, age, and occasion. This asset keeps the body, overlapping lapel, collar, cuffs, side slits, and sash as separate parts for study. It is a general display form rather than a complete ceremonial outfit.
