# 桦皮器 · Birch-bark vessel

- 本民族名称：鄂伦春族有语言、没有本民族文字，这里不写音译。盒类统称「毛力春」，这是汉语音译
- 民族：鄂伦春族；鄂温克族、赫哲族、达斡尔族等北方森林民族都做桦皮器，器型和纹样各有侧重
- 类别：生活器具 · 盛器

> 状态：v0.1，资料经过联网检索并与百度百科对照（见文末「复核来源」）。

## 形制要点（建模依据）

鄂伦春族过去不做陶器，桦皮器就是日常的盛器。每年农历五六月剥取桦树皮，去掉粗糙的外皮，煮软或熏软后压平，再剪裁、成型、缝合、装饰。

| 器型 | 传统形制 | 模型里的处理 |
|---|---|---|
| 桦皮桶 | 一块桦皮卷成圆筒，竖缝搭接缝合，另缝底；打水、盛奶、采果；采果的小桶底大口小，挂在腰间不易洒。口沿夹木圈，加木提梁或系耳 | `form: bucket`，高约 35 厘米 |
| 桦皮盒 | 圆形、椭圆形、方形等，平底直壁，配套扣的双层活盖；盖面压花，中间有团花，盖上可穿皮襻 | `form: box`，椭圆，约 20 厘米长 |
| 桦皮碗 | 一整块方形桦皮，四角折起缝在两侧，不另拼底，不漏水；方口，高约 6 厘米、长约 12 厘米 | `form: bowl` |
| 桦皮篓 | 方底圆口的深腹篓，四角折收；采集、盛干菜，可背可挂 | `form: basket`，高约 40 厘米 |
| 缝线 | 马鬃、马尾线和狍筋、鹿筋线，近代也用麻线；接缝处抹松脂火烤密封 | — |
| 口沿 | 口沿最容易裂，外面包一圈桦皮条，或内外夹一圈约 2 厘米宽的薄木圈、柳条圈，再穿线缝牢 | `rim_hoop` |

## 纹样

- **做法**：压花用鹿、犴、狍腿骨磨成的多齿骨锥，抵在湿软的桦皮上，用刀背轻敲，压出连成线的凹点和浅浮雕；剪贴是把薄桦皮剪成花样缝或粘在器面上。
- **母题**：云卷纹最有代表性；还有回纹、水波纹、点刺纹、三角纹等几何纹，由杜鹃花等变化来的植物纹，以及鹿、鹿角、马等动物纹。
- **排布**：口沿和底边是一圈连续的几何饰带，器身中部是主纹饰带，盒盖中央是团花。模型用凸起的饰带和菱形纹样块简化表现，没有刻出具体的云卷纹。
- **颜色**：本色是浅黄到橙褐，用久了变深褐。花纹凹槽常填红、黄、黑三色：红为姑娘之喜，黄为男子之喜，黑作勾边；蓝、白与丧偶、守寡等不幸有关，喜庆器物不用（`patternColor` 的说明里写了这一点）。

「桦树皮制作技艺」2006 年列入第一批国家级非遗名录（Ⅷ-83，内蒙古鄂伦春自治旗、黑龙江省）。

## 来源

- 百度百科：桦树皮制作技艺 — <https://baike.baidu.com/item/%E6%A1%A6%E6%A0%91%E7%9A%AE%E5%88%B6%E4%BD%9C%E6%8A%80%E8%89%BA/3205732>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一位制作者的具体作品。

## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-hanging-bucket.jpg` | 鄂伦春族桦皮吊桶（博物馆陈列） | Huanokinhejo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E5%90%8A%E6%A1%B6_%E9%84%82%E4%BC%A6%E6%98%A5.jpg) |
| `refs/02-bark-case.jpg` | 鄂伦春族压花桦皮夹 | Huanokinhejo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E6%A1%A6%E7%9A%AE%E5%A4%B9_%E9%84%82%E4%BC%A6%E6%98%A5.jpg) |
| `refs/03-national-museum-box.jpg` | 中国国家博物馆藏鄂伦春族椭圆桦皮盒，满布压花 | Gary Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Qing_Birch_Bark_Box_(9834785126).jpg) |

## 复核来源

2026-12-09 编写时做过联网检索，并与百度百科对照。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- 桦树皮制作技艺 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/14421.html>
- 鄂伦春族的手工艺 - 中国非物质文化遗产网 — <https://www.ihchina.cn/project_details/11214.html>
- 民族风采：鄂伦春族 - 新华网内蒙古频道 — <http://www.nmg.xinhuanet.com/mzfc/elc/elc-fus.htm>

---

## English summary

The Oroqen made no pottery; their everyday containers were of birch bark, stripped in early summer, steamed soft and flattened. Buckets are rolled into cylinders (berry buckets wider at the base so they do not spill) with a wooden bail; boxes, round, oval or square, have fitted double-walled lids; square bowls are folded up from a single sheet at the corners so they do not leak; deep baskets rise from a square base to a round mouth. Seams are sewn with horsehair or sinew and sealed with pine resin, and rims are stiffened with a thin wooden hoop. Decoration is punched into the damp bark with multi-toothed bone tools or cut out and appliquéd: cloud scrolls above all, key and wave borders, flowers, deer and antler motifs, in borders at rim and base, a frieze around the body and a rosette on lids. Red, yellow and black fill the patterns; blue and white, tied to mourning, are kept off festive pieces. Birch-bark craftsmanship has been on China’s national intangible heritage list since 2006.
