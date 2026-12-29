# 托布秀尔 · Tovshuur

- 本民族名称：ᠲᠣᠪᠰᠢᠭᠤᠷ（传统蒙古文）；汉语也写作「托布舒尔」「陶布秀尔」。名称来源有几种说法：语言学上多认为来自蒙古语「弹、敲」一词；新疆一带另有「托布（弹拨）＋秀尔（潮尔的方言音变）」的解释
- 民族：蒙古族，主要流传在卫拉特蒙古（西部蒙古）各部（土尔扈特、和硕特、杜尔伯特、阿尔泰乌梁海等）中：中国新疆（巴音郭楞、博尔塔拉、伊犁、塔城地区和布克赛尔等）、内蒙古阿拉善，以及蒙古国西部（科布多、乌布苏、巴彦乌列盖等省）
- 类别：乐器 · 弹拨乐器

> 状态：模型 v0.2，2026-12-23 按新疆博尔塔拉匠人的琴和凤凰城乐器博物馆的一件重做；文字已经过一轮联网复核（见文末「复核记录」）。仍标「待核实」「待补」的条目还没有可靠结论。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 琴箱 | 形状不一。新疆博尔塔拉的琴肩窄底宽，当地报道形容为「酸奶壶」；也有椭圆、梨形、梯形等。传统用胡杨木、樟木、榆木等整木挖成，今天也有用侧板、面板和背板拼合的 | `body`：`jar`（默认）/ `oval` / `pear` / `trapezoid` / `waisted`。`waisted` 照 `refs/01` 那把（2026-12-28 补）：圆底、收腰，靠近琴杆有一对尖肩，面板中间一个小圆孔、四周四道弧孔，轮廓比例从照片量取；展签写明用料为木和牛骨，照片里骨白色的琴马按牛骨处理。箱体中空 |
| 面板 | 两种做法：木面板，中部开一个圆形或三个「品」字形音孔；或蒙山羊皮，底面开四个圆形音孔 | `soundboard`：`wood`（默认）正面一孔，`skin` 背板四孔；「品」字形三孔没有做 |
| 花纹 | 博尔塔拉的琴在音孔外画轮形和回纹圈，下面两角画卷草 | `sound_hole_wheel`、`trim`；回纹简化为两道圆圈 |
| 琴杆 | 上细下粗，无品，正面有深色指板 | `neck`、`fingerboard` |
| 琴头 | 样式很多：博尔塔拉的琴多为简单外展的琴头；另有天鹅头、马头、卷头，额济纳的资料还列出羊头、骆驼头、狼头 | `head`：`flared`（默认）/ `swan` / `scroll` / `horse`；马头照 `refs/01` 改成向前勾、长吻朝下对着弦轴（2026-12-29） |
| 弦 | 两根，传统用秋季山羊的细肠风干制成，也有马尾、丝线或钢丝的；常见四度或五度定弦 | `string_low` / `string_high` |
| 弦轴 | 常见弦轴箱两侧各一个（百度百科说有两个或三个，分置两侧）；部分地区也有从琴头正面或背面插轴的 | `peg_l`、`peg_r` 横穿开槽的弦轴箱，弦绕在槽内的轴上 |
| 长度 | 约 0.8–1.15 米。博尔塔拉的琴全长约 90 厘米，琴头约 10 厘米，琴箱长约 40 厘米、厚约 7–8 厘米 | `length` 0.78–1.15 m，默认 0.90；琴箱随全长等比缩放 |

琴箱宽度（默认 24.8 厘米）、琴杆粗细、音孔和琴马的大小没有查到实测数，按照片比例估计。

鄂尔多斯市博物院那件有品、四根弦，是现代改良琴，这里只参考它的梨形琴箱，不照搬品和弦数。

## 音乐与表演

- 演奏时用手指弹拨或扫弦，常带有敲击般的节奏。
- 为卫拉特民歌和「萨吾尔登」舞蹈伴奏（「蒙古族萨吾尔登」2008 年列入第二批国家级非遗名录，Ⅲ—94，新疆和静县申报）。萨吾尔登以摇肩、弯腰、手腕动作为特点，是比伊勒格（西蒙古肩臂舞）体系的一个分支。
- 为英雄史诗《江格尔》（Jangar）的说唱伴奏。《江格尔》是卫拉特蒙古的英雄史诗，2006 年列入第一批国家级非物质文化遗产名录。
- 相关的 UNESCO 急需保护的非遗项目：蒙古比伊勒格舞（Mongol Biyelgee）、蒙古史诗（Mongol Tuuli），均于 2009 年列入。

## 来源

- Wikipedia: Tovshuur — <https://en.wikipedia.org/wiki/Tovshuur>
- UNESCO ICH: Mongol Biyelgee — <https://ich.unesco.org/en/USL/mongol-biyelgee-mongolian-traditional-folk-dance-00311>
- UNESCO ICH: Mongol Tuuli — <https://ich.unesco.org/en/USL/mongol-tuuli-mongolian-epic-00310>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一位制作者的具体作品。


## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-museum.jpg` | 乐器博物馆藏托布秀尔（美国凤凰城） | Andrew Russeth from New York, New York | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Topshuur.jpg) |
| `refs/02-ordos-museum.jpg` | 鄂尔多斯市博物院藏托布秀尔 | Liuxingy | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E5%BA%B7%E5%B7%B4%E4%BB%80_%E9%84%82%E5%B0%94%E5%A4%9A%E6%96%AF%E5%B8%82%E5%8D%9A%E7%89%A9%E9%99%A2%E4%B9%8B%E6%89%98%E5%B8%83%E7%A7%80%E5%B0%94.jpg) |
| `refs/03-performance.jpg` | 杭盖乐队演奏托布秀尔 | Thesupermat | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Festival_du_bout_du_Monde_2011_-_Hanggai_en_concert_le_6_ao%C3%BBt-_009.jpg) |
| `refs/04-statue.jpg` | 托布秀尔演奏者与舞者雕塑 | Eric Feng | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E8%81%86%E5%90%AC%E6%89%98%E5%B8%83%E7%A7%80%E5%B0%94%E7%9A%84%E5%A3%B0%E9%9F%B3.jpg) |

## 复核来源

2026-12-08 对本文做过一轮联网复核，并与百度百科对照：原标「待核实」的条目，证实的去掉了标记，有出入的按来源改正，说法不一的并列写出。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- Tovshuur - Wikipedia — <https://en.wikipedia.org/wiki/Tovshuur>
- mn.wikipedia.org — <https://mn.wikipedia.org/wiki/%D0%A2%D0%BE%D0%B2%D1%88%D1%83%D1%83%D1%80>
- 托布秀尔 - 维基百科 — <https://zh.wikipedia.org/zh-cn/%E6%89%98%E5%B8%83%E7%A7%80%E5%B0%94>
- ar.culture.ru — <https://ar.culture.ru/en/subject/topshuur>
- 丝绸之路上的潮尔音乐 - 中国社会科学院 — <https://www.cass.cn/xueshuchengguo/wenzhexuebulishixuebu/202008/t20200817_5170313.shtml>
- 蒙古族托布秀尔音乐 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/12808/>
- 托布秀尔简介 - 和静县人民政府网 — <https://www.xjhj.gov.cn/xjhjx/c110850/202606/250d46770f3c44eeb7ca5b4b0a6d0ff8.shtml>
- Representing Russia's Orient: From Ethnography to Art Song (Oxford Uni — <https://dokumen.pub/representing-russias-orient-from-ethnography-to-art-song-0190051361-9780190051365.html>
- Topshuur - The Metropolitan Museum of Art（美国大都会艺术博物馆） — <https://www.metmuseum.org/art/collection/search/503993>
- 《博尔塔拉的非遗回响》| 第一集《天山弦歌——托布秀尔制作技艺》 — <https://news.qq.com/rain/a/20250930A07WW300>
- 陶布秀尔 - 内蒙古自治区非物质文化遗产网 — <https://www.ichnmg.cn/nmfyjc/detail.shtml?nrpjId=767&classType=>
- 江格尔 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/12229.html>
- 国务院关于公布第一批国家级非物质文化遗产名录的通知 - 中华人民共和国文化和旅游部 — <https://www.mct.gov.cn/whzx/bnsj/fwzwhycs/201111/t20111128_765124.html>
- Mongol Biyelgee, Mongolian traditional folk dance - UNESCO Intangible  — <https://ich.unesco.org/en/USL/mongol-biyelgee-mongolian-traditional-folk-dance-00311>
- 百度百科：托布秀尔 — <https://baike.baidu.com/item/%E6%89%98%E5%B8%83%E7%A7%80%E5%B0%94/2041084>
- 百度百科：蒙古族萨吾尔登 — <https://baike.baidu.com/item/%E8%92%99%E5%8F%A4%E6%97%8F%E8%90%A8%E5%90%BE%E5%B0%94%E7%99%BB/12614779>

---

## English summary

The tovshuur is the two-string plucked lute of the Oirat (Western Mongols) in Xinjiang, Alxa in Inner Mongolia, and western Mongolia. It has a small body of varying shape covered with hide (some have a wooden face), a long fretless neck, usually side pegs, and a carved head, among them a plain flared shape, a swan, a horse and a scroll. In Bortala, Xinjiang, the body narrows at the shoulder and spreads at the base like a yogurt jar, with a wheel drawn around the sound hole. Played with a rhythmic strum, it accompanies Oirat songs, the shoulder-and-arm dance known in China as savardan, and the epic Jangar.
