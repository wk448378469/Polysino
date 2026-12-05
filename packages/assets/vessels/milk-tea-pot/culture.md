# 铜奶茶壶 · Copper milk-tea pot

- 本民族名称：ᠳᠣᠮᠪᠣ（拼写待核实） / домбо / dombo（高身带盖的壶）；奶茶 сүүтэй цай / suutei tsai
- 民族：蒙古族；藏族也有形制相近的「多穆壶」（盛酥油茶），两者的渊源和区别待考据，本模型只表现蒙古族用法
- 类别：饮食器具

> 状态：v0.1 初稿。下面标注「待核实」的条目，在 1.0 之前要找到可靠出处。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 壶身 | 东布壶：高身、近直筒、略收分；提梁壶：矮圆身 | `shape`：`dombo` / `kettle` |
| 材质 | 铜（红铜、黄铜），讲究的镶银 | `bodyColor`，预设 `copper` / `brass` / `silverBands` |
| 饰带 | 壶身箍数道金属饰带，常錾刻花纹 | `bands` 0–4 |
| 壶嘴 | 从壶身下部伸出，有弯嘴，也有直嘴；有的做成龙头、兽头等形状（本模型未做） | `spout` |
| 把手 | 东布壶为侧把，提梁壶为顶上提梁 | `handle` / `bail` |
| 壶盖 | 圆顶盖，顶上有钮 | `lid`、`lid_knob` |

錾花纹样（盘肠、卷草等）用顶点色表现不出来，所以模型只做出饰带的位置和颜色。

## 奶茶与待客

- 蒙古族一天离不开奶茶：用砖茶熬煮，加入鲜奶和盐，有的还加炒米、黄油、奶豆腐、肉干等。
- 客人进门，主人先敬奶茶。双手递上，或右手递上、左手托住右肘以示尊敬；客人也用双手或右手接。
- 新熬好的第一碗茶（德吉 дээж）常先敬天地、敬火，或敬给长辈（待核实细节）。

## 地区差异（待补）

内蒙古、蒙古国、卫拉特各地的壶形和装饰风格不同；东布壶在宗教和节庆场合使用较多，日常多用铝壶、搪瓷壶（待核实）。

## 来源

- 维基百科：多穆壶 — <https://zh.wikipedia.org/wiki/多穆壶>（藏式同类器物，可作对比）
- Wikipedia: Suutei tsai — <https://en.wikipedia.org/wiki/Suutei_tsai>
- 参考图片：待补

模型依据的是通用形制，不复刻任何一件具体的藏品。

---

## English summary

Milk tea (suutei tsai) is the daily drink of Mongolian households: brick tea boiled with milk and salt, sometimes with roasted millet, butter or dried curd. The tall lidded copper jug (dombo) and the round bail-handle kettle are used to serve it, often banded with brass or silver. Guests are first offered milk tea, handed over with both hands or the right hand (the left hand supporting the right elbow), and receive it the same way. Engraved ornament cannot be shown with vertex colors, so the model shows the bands' placement and color only.
