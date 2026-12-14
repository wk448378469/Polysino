# 狗拉雪橇（拖日乞） · Hezhen dog sled

- 本民族名称：赫哲族有自己的语言、没有本民族文字，这里只写汉语音译：「拖日乞」（也写作「拖日气」「拖日科衣」）
- 民族：赫哲族
- 类别：交通 · 雪橇

> 状态：v0.1，形制依据的网页都读过原文，个别尺寸只见于搜索摘录（见文末）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 滑木 | 《黑龙江志稿》：「形如小车而无轮，以细木性软者削两辕，前半翘起上弯，后半贴地」 | `runner_*` |
| 柱与框 | 同上：后半贴地处「置四柱与四框，铺以板」；中国民族文化资源库也记每侧两根柱，有横木固定，两侧再架横梁 | `post_*`、`cross_beam_*`、`side_rail_*` |
| 铺面 | 木板（《黑龙江志稿》）或简单铺设柳条（中国民族文化资源库） | `deck` 可选 |
| 大小 | 高约 0.5 米、宽约 0.6 米（中国民族文化资源库）；另有一件著录为长 270、宽 58、高 36 厘米（黑龙江史志网，只见摘录）；《西伯利东偏纪要》记长一丈二尺、宽一尺余 | `length` 2–3.8 m，默认 2.7；`width` 默认 0.6；`height` 0.36–0.55，默认 0.5 |
| 停车棍 | 要停时，驾橇人用两根木棍交叉撑地 | `poles`；棍长是推定值 |
| 套绳 | 少则套三四只狗，多则几十只，前面有领头狗 | `traces`；绳和颈套的样式没有查到图样，是推定的 |

## 容易做错的地方

- 没有靠背和扶手，不是北美那种人站在后面的狗拉雪橇。
- 只有前端翘起，后端贴地。
- 没有查到滑木包铁的记载，不要加铁条。

## 用途与礼俗

- 冬天打猎、运柴草和货物、接送往来的人，一天能走一二百公里（各书数字不一）。
- 赶橇人手持树条，靠口令指挥领头狗前进、停止、转弯。
- 元明时期，这一带设过「狗站」，用狗拉雪橇传递信件、接送人员。
- 旧时送魂仪式上，也用雪橇把代表死者的木偶送走。

## 来源

- 中国民族文化资源库：赫哲族交通 — <http://www.minwang.com.cn/mzwhzyk/674771/682221/682222/613404/index.html>
- 《黑龙江志稿》（据下列澎湃新闻文章的引文）

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

Wikimedia Commons 上没有找到赫哲族狗拉雪橇的开放授权照片，待补。

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 中国民族文化资源库：赫哲族交通（见上）
- 澎湃新闻：冰雪民族赫哲族（《黑龙江志稿》引文、停车方法） — <https://www.thepaper.cn/newsDetail_forward_25967935>
- 光明日报：赫哲族的衣食住行 — <https://epaper.gmw.cn/gmrb/html/2023-06/18/nw.D110000gmrb_20230618_2-10.htm>
- 西南大学西南民族教育与心理研究中心：赫哲族（套狗数量、送魂仪式） — <https://epc.swu.edu.cn/info/1078/3982.htm>

下面两篇打不开原文，只看到搜索结果里的摘录：

- 黑龙江史志网（长 270、宽 58、高 36 厘米） — <https://www.hljszw.org.cn/home/book/info/get_id/111302.html>
- 清华体育产业研究（《西伯利东偏纪要》的尺寸） — <https://www.163.com/dy/article/J3F08VDH0529DBLQ.html>

---

## English summary

In winter the Hezhen traveled by dog sled. An old provincial gazetteer describes it as "like a small cart without wheels": two runners shaved from supple wood curve upward in their front half and lie flat behind, where four posts and a frame carry a deck of boards. Other accounts describe a deck of willow rods and give a height of about 0.5 m and a width of about 0.6 m; one recorded piece is 2.7 m long. Teams ranged from three or four dogs to dozens, following a lead dog trained to obey spoken commands, and the driver stopped by bracing two crossed poles against the ground. The sleds carried hunters, firewood, goods and travelers, and in Yuan and Ming times they served the region's dog relay stations. The shape of the traces and collars here is inferred.
