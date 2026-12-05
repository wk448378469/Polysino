# 蒙古包 · Ger

- 本民族名称：ᠭᠡᠷ（传统蒙古文，拼写待核实） / гэр / ger，意为「家、房屋」。汉语「蒙古包」中的「包」据说来自满语 boo（家）（待核实）
- 民族：蒙古族；哈萨克、柯尔克孜等民族也有相近的毡房，但形制不同（例如哈萨克毡房的椽子是弯的），本模型不代表这些毡房
- 类别：居所

> 状态：v0.1 初稿。下面标注「待核实」的条目，在 1.0 之前要找到可靠出处。

## 形制要点（建模依据）

| 部位 | 蒙古语 | 传统形制 | 模型里的处理 |
|---|---|---|---|
| 墙架 | 哈那 khana | 可伸缩的菱形木格栅，按片计数；片数决定包的大小 | `walls` 4–12；夏季露出的格栅 `khana_*` |
| 椽子 | 乌尼 uni | 从墙顶斜伸到天窗的直木杆（喀尔喀蒙古包的乌尼是直的） | 外观模型只体现屋顶坡度，不建乌尼 |
| 天窗 | 陶脑 toono | 圆形木圈，上面有拱起的十字形横梁 | `toono`、`toono_bar_*` |
| 支柱 | 巴嘎那 bagana | 两根支撑陶脑的立柱 | 在包内，外观模型未建 |
| 门 | 哈拉嘎 khaalga | 木门，常漆成橙红色，饰有彩绘 | `door_*`、`door_frame` |
| 门槛 | 博苏嘎 bosgo | | `threshold` |
| 外罩 | | 多层毛毡，外面是白色帆布 | `wall_cover`、`roof` |
| 盖毡 | 乌日何 örkh | 方形毡，盖在陶脑上，用绳子拉开或盖上 | `flap` |
| 绳带 | büslüür | 围在墙外、捆住毡层的绳带 | `belt_*` |

尺寸参考：5 片哈那的蒙古包直径约 6 米；墙高约 1.5–1.6 米；陶脑中心高约 2.5–3 米（随大小变化，待核实）。

## 围毡（`felt` 参数）

- **放下**（`down`）：默认状态。
- **掀起**（`rolledUp`）：夏天把围毡下沿掀起卷好通风，露出哈那。
- **加厚**（`doubled`）：冬天加盖毡层保暖。

## 方位与礼俗

- 门一般朝南或东南（朝阳）。在场景里，请让模型的 +Z 指向南方或东南。
- 进门不踩门槛；不要倚靠门框或支柱。
- 包内布局：正对门的北侧是尊位（供佛龛、贵重物品，接待长者）；进门后面朝北，西侧（左手边）为男子、马具一侧，东侧（右手边）为女子、炊具一侧；炉灶在正中。（不同地区说法有差异，待核实）
- 不要跨过炉灶，不要往火里扔脏东西。

## 文化遗产

「蒙古包传统手工艺及相关习俗」（Traditional craftsmanship of the Mongol Ger and its associated customs）2013 年列入联合国教科文组织人类非物质文化遗产代表作名录（待核实年份）。

## 地区差异（待补）

- 内蒙古的蒙古包常用蓝色纹饰（云纹、回纹等）装饰外罩，对应预设 `innerMongoliaBlue`。
- 喀尔喀蒙古包外罩多为素白色。
- 布里亚特在定居化后也有木结构多边形房屋，本模型未涉及。

## 来源

- UNESCO ICH: Traditional craftsmanship of the Mongol Ger and its associated customs — <https://ich.unesco.org/en/RL/traditional-craftsmanship-of-the-mongol-ger-and-its-associated-customs-00872>（编号待核实）
- Wikipedia: Yurt — <https://en.wikipedia.org/wiki/Yurt>
- 维基百科：蒙古包 — <https://zh.wikipedia.org/wiki/蒙古包>
- 参考图片：待补（只用自拍或开放授权图片，并逐条记录作者和许可）

---

## English summary

The ger is the portable felt dwelling of Mongolian herders: expanding lattice walls (khana), straight roof poles (uni), a crown ring (toono) and two posts (bagana), covered with felt layers and white canvas and tied with ropes. Its size is counted in khana sections. The `felt` param shows the lower felt rolled up for summer airflow or doubled for winter. The door traditionally faces south or south-east. Do not step on the threshold. The north side opposite the door is the place of honor.
