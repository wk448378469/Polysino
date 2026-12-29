# 伽倻琴 · Gayageum

- 本民族名称：가야금（汉语称「伽倻琴」，也称「朝鲜筝」）
- 民族：朝鲜族
- 类别：乐器 · 弹拨乐器

> 状态：v0.3，2026-12-29 照 `refs/01`、`refs/02` 改了散调琴的琴尾和琴首；2026-12-26 按《韩国民族文化大百科》的实测数字重做两种 12 弦琴的轮廓。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 两种 12 弦琴 | 古制的雅乐琴（法琴）宽大，整木刳成；散调琴 19 世纪末随散调兴起，小得多 | `strings`：`court` 雅乐琴、`twelve` 散调琴（默认） |
| 散调琴大小 | 共鸣箱长 136 厘米，琴首一端宽 18 厘米，琴尾一端宽 21 厘米；尾片「凤尾」22.8 × 6.6 厘米。大都会艺术博物馆一件全长 144.1、宽 21.3、高 14.2 厘米 | `length` 默认 1.44 m，越往琴尾越宽 |
| 雅乐琴大小 | 共鸣箱长 151、宽 28.5 厘米；尾端「羊耳头」呈 T 形，颈长 6.2 厘米、横头宽 41.5 厘米。大都会一件连羊耳头长 165、宽 37 厘米 | 预设长 1.65 m，横头宽 41.5 cm |
| 改良琴大小 | 琴身长约 152 厘米 | 宽度按弦数推定 |
| 琴体 | 古制用整木刳成、没有底板；后来加底板成为共鸣箱。面板拱形，用梧桐木或鱼鳞松 | `soundboard`、`frame`、`feet` |
| 琴弦 | 传统 12 弦；改良琴有 17、18、21、25 弦等 | `strings`：12 / 18 / 21 |
| 雁柱 | 「人」字形，每弦一柱，可移动定音，斜排如雁阵；高的 7 厘米、低的 6.5 厘米，粗弦用高的 | `bridges`，12 弦琴照此，改良琴取 5.5 cm；`slant` |
| 琴尾 | 雅乐琴尾端是羊耳头，散调琴换成凤尾；都用绳系弦，绳粗约 0.6 厘米，染成深蓝或藏青；21 弦改良琴连尾绳也去掉 | 两种 12 弦款都有尾绳 `string_knots`、`cords`、`cord_coil`；改良款用弦钉，样式是推定的 |

## 容易做错的地方

- 和古筝不同：琴身更窄，雁柱是细高的「人」字形；传统琴的尾端有成排的绳结和盘绳。
- 雁柱排成斜线，不是一条直线。
- 羊耳头属于更古老的雅乐琴，不要和散调琴混在一起；散调琴的琴尾比琴首略宽，不是越来越窄。

## 用途与礼俗

- 席地而坐演奏，琴首搁在右腿上，左端放在地上或琴架上；右手弹拨，左手在雁柱外侧按、颤、推、揉。
- 中国朝鲜族的伽倻琴于 19 世纪末由朝鲜半岛传入，此后在延边等地经过多次改良。
- 「伽倻琴艺术」2011 年列入第三批国家级非遗名录（Ⅱ-153，吉林省延吉市）。

## 来源

- 中国非物质文化遗产网：伽倻琴艺术 — <https://www.ihchina.cn/news_1_details/12789.html>
- 百度百科：伽倻琴 — <https://baike.baidu.com/item/%E4%BC%BD%E5%80%BB%E7%90%B4/554152>

照片上散调琴的尾绳穿进凤尾的一排孔，绳结后缠红橙色线，余绳编成一大团；琴首嵌圆日和弯月，面板靠琴首处描金竹叶（15 弦琴也有）。模型照此做，编绳的走法、竹叶的数目和位置是简化的；琴首的回纹和字样没有做。

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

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

2026-12-26 读过原文：

- 韩国学中央研究院《韩国民族文化大百科》：伽倻琴（两种 12 弦琴的共鸣箱、羊耳头、凤尾、雁柱和尾绳尺寸） — <https://encykorea.aks.ac.kr/Article/E0000261>

只读到搜索摘录：

- 大都会艺术博物馆：正乐伽倻琴 1982.171.1（9.2 × 165 × 37 厘米） — <https://www.metmuseum.org/art/collection/search/503206>
- 大都会艺术博物馆：散调伽倻琴 1981.28.2（144.1 × 21.3 × 14.2 厘米） — <https://www.metmuseum.org/art/collection/search/503187>
- 中国非遗网的名录信息（见上）

羊耳头只有文字和尺寸依据，没有看到近景照片：横头两端的弧线、板厚和尾绳收束的方式是推定的。大百科说横头宽 41.5 厘米，大都会那件最宽处 37 厘米，这里取前者。

---

## English summary

The gayageum came to China from the Korean peninsula in the late 19th century and is the best-known string instrument of the Korean community in Jilin. The top is arched, of paulownia or spruce. The sanjo form, about 144 cm long, is 18 cm wide at the head and 21 cm at the tail. The older court form is carved from one board 28.5 cm wide and ends in a T-shaped pair of "sheep's ears", 165 cm in all. Each string rests on its own forked bridge, and the bridges form a slanting line, like geese in flight; moving one tunes its string. The traditional instrument has 12 strings tied to rows of cords at the tail, with the spare cord coiled on top. Modern instruments have 18, 21 or more strings and do without the cords. The player sits on the floor with the head across the right knee, plucking with the right hand and pressing and shaking the strings with the left. The art has been on China's national intangible heritage list since 2011 (Yanji City). Widths of the modern forms and their tuning pins are inferred here.
