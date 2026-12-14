# 伽倻琴 · Gayageum

- 本民族名称：가야금（汉语称「伽倻琴」，也称「朝鲜筝」）
- 民族：朝鲜族
- 类别：乐器 · 弹拨乐器

> 状态：v0.1，主要形制读过原文，并与开放授权照片对照；部分尺寸只见于搜索摘录（见文末）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 大小 | 琴身长约 152 厘米、宽 17–21 厘米 | `length` 默认 1.52 m；12 弦琴宽 21 cm；改良琴的宽度是按弦数推定的 |
| 琴体 | 古制用整木刳成、没有底板；后来加底板成为共鸣箱。面板拱形，用梧桐木或鱼鳞松 | `soundboard`、`frame`、`feet` |
| 琴弦 | 传统 12 弦；改良琴有 17、18、21、25 弦等 | `strings`：12 / 18 / 21 |
| 雁柱 | 「人」字形，每弦一柱，可移动定音，斜排如雁阵；一说高 6 厘米、底宽 6.5 厘米 | `bridges`，高 5.5 cm；`slant` |
| 琴尾 | 古制尾端有羊角状装置；散调琴去掉羊角，用绳系弦；21 弦改良琴连尾绳也去掉 | 12 弦款做散调琴的尾绳 `string_knots`、`cords`、`cord_coil`；改良款用弦钉，样式是推定的 |

## 容易做错的地方

- 和古筝不同：琴身更窄，雁柱是细高的「人」字形；传统琴的尾端有成排的绳结和盘绳。
- 雁柱排成斜线，不是一条直线。
- 羊角形琴尾属于更古老的雅乐琴，不要和散调琴混在一起。

## 用途与礼俗

- 席地而坐演奏，琴首搁在右腿上，左端放在地上或琴架上；右手弹拨，左手在雁柱外侧按、颤、推、揉。
- 中国朝鲜族的伽倻琴于 19 世纪末由朝鲜半岛传入，此后在延边等地经过多次改良。
- 「伽倻琴艺术」2011 年列入第三批国家级非遗名录（Ⅱ-153，吉林省延吉市）。

## 来源

- 中国非物质文化遗产网：伽倻琴艺术 — <https://www.ihchina.cn/news_1_details/12789.html>
- 百度百科：伽倻琴 — <https://baike.baidu.com/item/%E4%BC%BD%E5%80%BB%E7%90%B4/554152>

模型依据的是通用形制，琴首镶嵌是自拟的简化图案，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

照片拍自韩国的展览；没有找到中国朝鲜族伽倻琴的开放授权照片。

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-twelve-strings.jpg` | 12 弦散调琴全貌 | Visviva | 公有领域 | [Commons](https://commons.wikimedia.org/wiki/File:Gayageum_12_string.jpg) |
| `refs/02-tail-cords.jpg` | 12 弦琴尾端的绳结和盘绳 | Visviva | 公有领域 | [Commons](https://commons.wikimedia.org/wiki/File:Gayageum_12_string_pegs.jpg) |
| `refs/03-fifteen-strings.jpg` | 15 弦琴，没有尾绳 | Visviva | 公有领域 | [Commons](https://commons.wikimedia.org/wiki/File:Gayageum_15_string.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 维基百科：伽倻琴（尺寸、材料、三类琴的区别、传入时间） — <https://zh.wikipedia.org/zh-hans/%E4%BC%BD%E5%80%BB%E7%90%B4>

下面两条只看到搜索结果里的摘录：中国非遗网的名录信息（见上），以及雁柱高 6 厘米、底宽 6.5 厘米的说法（多家网站转抄，没有找到原始出处）。

---

## English summary

The gayageum came to China from the Korean peninsula in the late 19th century and is the best-known string instrument of the Korean community in Jilin. Its body is about 152 cm long and 17–21 cm wide with an arched top of paulownia or spruce. Each string rests on its own forked bridge, and the bridges form a slanting line, like geese in flight; moving one tunes its string. The traditional instrument has 12 strings tied to rows of cords at the tail, with the spare cord coiled on top. Modern instruments have 18, 21 or more strings and do without the cords. The player sits on the floor with the head across the right knee, plucking with the right hand and pressing and shaking the strings with the left. The art has been on China's national intangible heritage list since 2011 (Yanji City). Widths of the modern forms and their tuning pins are inferred here.
