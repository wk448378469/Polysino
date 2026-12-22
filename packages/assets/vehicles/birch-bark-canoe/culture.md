# 桦皮船 · Birch-bark canoe

- 本民族名称：鄂伦春族有语言、没有本民族文字，这里只写汉语音译：鄂伦春语叫「奥木鲁钦」（鄂温克语「佳乌」，赫哲语「乌末日沉」）
- 民族：鄂伦春族、鄂温克族；赫哲族也造桦皮船，形制有差别
- 类别：交通 · 船

> 状态：模型 v0.2，2026-12-23 按黑龙江省民族博物馆一条船的记录和传承人的说法重做骨架；资料经过联网检索并与百度百科对照（见文末「复核来源」）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 尺寸 | 一般长 4–6 米（小的两三米，大的七八米甚至 10 米），宽 0.7–0.8 米、不到 1 米；中部船帮只有 20 厘米左右高；馆藏一条记为长 770、宽 72、高 20 厘米；重十几到三十几千克，一个人能扛 | `length` 3–8 m，`width` 0.6–1 m，默认 5 × 0.72 m，中部深 0.2 m；「长船」预设用馆藏那条的长和宽 |
| 外形 | 俯视两头尖、像柳叶或梭子；侧视扁平低矮，两头尖细、微微上翘；前后完全对称，不分头尾；通体敞口，没有甲板 | 柳叶形平面，船底在两头上扬，`tipRise` |
| 骨架 | 樟子松：船底铺纵向顺条（传承人说 9 根），上面横排肋条（馆藏那条 72 块，传承人说 80 根左右），两侧船帮，两帮之间 4 根横撑，船头也用樟子松。不用铁钉，用松木钉 | `floor_strip_*`（简化为 4 根）、`rib_*`（受面数限制，最多 17 根）、`thwart_1`…`4`、`tip_a`/`tip_b` |
| 船皮 | 一整张或几大张白桦树皮包住船底和船帮，馆藏那条用 4 张套接；口沿内外用松木板夹紧 | `hull`、`gunwale_*` |
| 接缝 | 涂松脂（或松油加桦树皮油）用火烤化，渗实接缝和钉眼 | `seams`，4 张桦皮之间三道 |
| 桨 | 一根中段握持、两头有桨叶的双叶桨，配一根浅滩撑船的撑杆（也有记作单桨的）；馆藏那条的桨长 260 厘米，另有两根撑竿 | `paddle`，桨长不超过 2.6 m，撑杆只做一根 |

## 容易做错的地方

- **不是北美桦皮独木舟**：没有高高卷起的船头，船舷不是大弧度下凹，外面也没有密密的粗缝线。
- 船底外面没有突出的龙骨；舱里只有贴着船帮的横撑，没有高座椅。
- 没有铁钉、铁包角，不刷油漆；颜色是刮去白皮后的米黄到浅褐，接缝处是深色松脂。

## 尺寸来源与估计

- 馆藏记录（1962 年在十八站乡征集，现藏黑龙江省民族博物馆）来自黑龙江史志网的方志条目；传承人郭宝林的「9 根竖条、80 根左右肋条、4 个横撑」来自一篇新闻报道。2026-12-23 这两页都没能打开，数字取自搜索摘录，**待核实**。
- 顺条、肋条和船帮板的宽厚，桨叶大小，船头木块的长短是按照片估计的。

## 用途与礼俗

- 夏秋（约 5–9 月）用来渡河、捕鱼，也在夜里悄悄划近河泡，猎取来饮水的犴、鹿、狍。陆上用马驮着走。
- 「桦树皮制作技艺」2006 年列入第一批国家级非遗名录；「鄂伦春族桦树皮船制作技艺」2008 年作为扩展项目列入（黑龙江大兴安岭地区）。

## 来源

- 百度百科：桦皮船 — <https://baike.baidu.com/item/%E6%A1%A6%E7%9A%AE%E8%88%B9/3016895>
- 黑龙江史志网：桦皮船馆藏记录（搜索摘录，未能打开原页） — <https://www.hljszw.org.cn/home/book/info/get_id/111302.html>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一位制作者的具体作品。

## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-heilongjiang-ethnic-museum.jpg` | 黑龙江省民族博物馆陈列的桦皮船（渔猎场景） | Huanokinhejo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E6%A1%A6%E7%9A%AE%E8%88%B9_%E9%BB%91%E9%BE%99%E6%B1%9F%E6%B0%91%E5%8D%9A.jpg) |
| `refs/02-heilongjiang-museum.jpg` | 黑龙江省博物馆陈列的船，来源页题为桦皮船；从木纹和方头看更像木板船，**不作为建模依据** | Huanokinhejo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E6%A1%A6%E7%9A%AE%E8%88%B9_%E9%BB%91%E9%BE%99%E6%B1%9F%E7%9C%81%E5%8D%9A%E7%89%A9%E9%A6%86.jpg) |
| `refs/03-hezhe-comparison.jpg` | 赫哲族桦皮船（对照用） | Huanokinhejo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E8%B5%AB%E5%93%B2%E6%97%8F%E6%A1%A6%E7%9A%AE%E8%88%B9.jpg) |

前两张没有注明是哪个民族的船。

## 复核来源

2026-12-09 编写时做过联网检索，并与百度百科对照。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- 桦树皮制作技艺（鄂伦春族桦树皮船制作技艺） - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14423/>
- 桦树皮制作技艺 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14421.html>
- 鄂伦春族的手工艺 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/11214.html>
- 中国新闻网（2021-03-01）桦皮船制作技艺报道 — <https://www.chinanews.com/sh/2021/03-01/9421571.shtml>

---

## English summary

The birch-bark canoe of the Oroqen and Evenki is a light, open boat, usually 4–6 m long and 0.7–0.8 m wide, only about 20 cm deep amidships, weighing a few dozen kilograms so one person can carry it. Seen from above it is leaf-shaped, pointed at both ends; from the side it is low and flat, the ends rising only slightly; it is the same fore and aft. A frame of Mongolian pine, with lengthwise floor strips, dozens of ribs and four thwarts, is covered with one or a few large sheets of birch bark clamped between gunwale strips with pine pegs, no iron; seams are sealed with pine resin melted in by fire. It is paddled with a double-bladed paddle and poled in shallows, for crossing rivers, fishing and silently approaching moose and deer at the water’s edge. Birch-bark craftsmanship is on China’s national intangible heritage list (2006; Oroqen canoe building added 2008).
