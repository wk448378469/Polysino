# 蒙古包 · Ger

- 本民族名称：ᠭᠡᠷ（传统蒙古文），意为「家、房屋」。汉语「蒙古包」中的「包」来自满语「家」一词
- 民族：蒙古族；哈萨克、柯尔克孜等民族也有相近的毡房，但形制不同（例如哈萨克毡房的椽子是弯的），本模型不代表这些毡房
- 类别：居所

> 状态：2026-12-23 按规格计量研究的比例和三张外观照片重做屋顶、陶脑和内部；文字已经过一轮联网复核（见文末「复核记录」）。

## 形制要点（建模依据）

| 部位 | 蒙古语名称（汉语音译） | 传统形制 | 模型里的处理 |
|---|---|---|---|
| 墙架 | 哈那 | 可伸缩的菱形木格栅，按片计数；片数决定包的大小 | `walls` 4–12；夏季露出的格栅 `khana_*` |
| 椽子 | 乌尼 | 从墙顶斜伸到天窗的直木杆（喀尔喀蒙古包的乌尼是直的） | 外观模型只体现屋顶坡度，不建乌尼 |
| 天窗 | 陶脑 | 圆形木圈，上面有拱起的弯梁。喀尔喀常见的是轮形：中间一个小圈，八根弯梁连到外圈；也有十字形横梁的 | `toono`、`toono_inner`、`toono_spoke_*`（轮形） |
| 支柱 | 巴嘎那 | 两根支撑陶脑的立柱 | `post_l`、`post_r`，从天窗能看到 |
| 炉子 | | 铁炉在正中，烟囱从陶脑伸出 | `stove`、`chimney`，简化 |
| 门 | 哈拉嘎 | 木门，常漆成橙红色，饰有彩绘 | `door_*`、`door_frame` |
| 门槛 | 博苏嘎 | | `threshold` |
| 围毡 | 陶日嘎 | 围在哈那外面的毛毡 | `wall_cover` |
| 顶毡 | 德布日 | 盖在乌尼上的毛毡，边沿顺着墙肩垂下来，不挑檐 | `roof`；压住顶毡的绳子 `roof_ropes` |
| 外罩 | | 最外层防水的白色帆布罩 | `wall_cover`、`roof` 的白色 |
| 盖毡 | 乌日何 | 方形毡，盖在陶脑上，用绳子拉开或盖上 | `flap` |
| 绳带 | （汉语资料叫鬃绳、毛绳，蒙古语意为「腰带」） | 用马鬃或驼毛拧成，捆在毡墙外面 | `belt_*` |

比例依据（乌恩宝力格的研究，转述蒙古国学者的统计和实测）：

- 一片哈那以十五个哈那头最常见，门头另加六根乌尼。实测皮钉间距 15 厘米时，每格宽 21.21 厘米，五片包周长 21.21 × 81 = 1718 厘米，直径约 5.47 米（原文写作 574.13 厘米，但 1718 ÷ 3.14 = 547，应是笔误）。模型的直径按这个算法随片数变化。
- 包的直径约为陶脑直径的 4 倍；乌尼长约为陶脑直径的 1.6 倍；柱高约为门高的 1.6 倍；门高约等于陶脑直径。模型的陶脑和屋顶坡度按前两条算，五片包中心高约 2.3 米。
- 哈那高：该研究写约 1.3 米，青海河南县的项目写 1.3–1.6 米，模型取 1.55 米。

尺寸参考：标准 5 片哈那的蒙古包直径约 5.8–6 米，墙高约 1.5 米，中心高约 2.3–2.35 米，陶脑直径约 1.5 米。6–8 片哈那的大包或加高墙的改良包，中心可到 2.5–3 米。百度百科列出的常见规格是四、六、八、十片哈那（偶数），蒙古国则以五片哈那为标准包，两地习惯不同。

## 围毡（`felt` 参数）

- **放下**（`down`）：默认状态。
- **掀起**（`rolledUp`）：夏天把围毡下沿掀起卷好通风，露出哈那。
- **加厚**（`doubled`）：冬天加盖毡层保暖。

## 方位与礼俗

- 门一般朝南或东南（朝阳）。在场景里，请让模型的 +Z 指向南方或东南。
- 进门不踩门槛；不要倚靠门框或支柱。
- 包内布局：正对门的北侧是尊位（供佛龛、贵重物品，接待长者）；进门后面朝北，西侧（左手边）为男子、马具一侧，东侧（右手边）为女子、炊具一侧；炉灶在正中。（各地细节有差异）
- 不要跨过炉灶，不要往火里扔脏东西。

## 文化遗产

「蒙古包传统手工艺及相关习俗」（Traditional craftsmanship of the Mongol Ger and its associated customs）2013 年列入联合国教科文组织人类非物质文化遗产代表作名录。

## 地区差异

- 内蒙古的蒙古包常用蓝色纹饰（云纹、回纹等）装饰外罩，对应预设 `innerMongoliaBlue`。
- 喀尔喀蒙古包外罩多为素白色。
- 布里亚特在定居化后也有木结构多边形房屋，本模型未涉及。

## 来源

- 乌恩宝力格：关于蒙古包规格的计量方法 — <http://www.artanthropology.com/show.aspx?id=895&cid=39>
- 中国非物质文化遗产网：蒙古包营造技艺（2026-12-31 读过原文；西乌珠穆沁旗的做法是围两三层羊毛毡，再用马鬃或驼毛拧成的绳子捆在外面） — <https://www.ihchina.cn/project_details/14689.html>
- UNESCO ICH: Traditional craftsmanship of the Mongol Ger and its associated customs — <https://ich.unesco.org/en/RL/traditional-craftsmanship-of-the-mongol-ger-and-its-associated-customs-00872>
- Wikipedia: Yurt — <https://en.wikipedia.org/wiki/Yurt>
- 维基百科：蒙古包 — <https://zh.wikipedia.org/wiki/蒙古包>
- 参考图片：见下方「参考图片」一节


## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-steppe.jpg` | 草原上的蒙古包（1994） | Japanese Wikipedia user Yosemite | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Mongolia_Ger.jpg) |
| `refs/02-exterior.jpg` | 蒙古包外观 | Mark Fischer | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongolian_Ger.jpg) |
| `refs/03-museum.jpg` | 蒙古国国家博物馆展出的蒙古包 | Gary Todd | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongolian_Traditional_Home_-_Ger_(Yurt).jpg) |
| `refs/04-toono.jpg` | 陶脑（天窗）与彩绘木构 | David Berkowitz from New York, NY, USA | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ger_Yurt_Dornogovi_Province_-_Mongolia_(6246876035).jpg) |
| `refs/05-interior.jpg` | 蒙古包内部布局（展览复原） | Silver Dovelet | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongolian_yurt_(ger)_display_interior_(1)_-_Toronto_Zoo.jpg) |
| `refs/06-interior-stove.jpg` | 蒙古包内的炉子与支柱（东戈壁省） | David Berkowitz from New York, NY, USA | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ger_-_Yurt_-_Dornogovi_Province_-_Mongolia_(6246873937).jpg) |

## 复核来源

2026-12-08 对本文做过一轮联网复核，并与百度百科对照：原标「待核实」的条目，证实的去掉了标记，有出入的按来源改正，说法不一的并列写出。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- Clear Script - Wikipedia — <https://en.wikipedia.org/wiki/Clear_Script>
- Mongolic and Tungusic Wordlist: 243 Words in 7 Languages - Geonames.de — <https://www.geonames.de/wl-mongolic.html>
- tsomtsog.mn — <https://tsomtsog.mn/en/medeelel/ugiin-san>
- 蒙古包营造技艺 - 中国非物质文化遗产网（青海河南蒙古族自治县） — <https://www.ihchina.cn/project_details/23800.html>
- 蒙古包营造技艺 - 中国非物质文化遗产网（内蒙古） — <https://www.ihchina.cn/project_details/20371.html>
- 文物 - 中国民族博物馆 — <https://www.cnmuseum.com/cn/category/2509/0258-1.htm>
- mn.wikipedia.org — <https://mn.wikipedia.org/wiki/%D0%93%D1%8D%D1%80>
- www.travelhubmongolia.com — <https://www.travelhubmongolia.com/about/traditions/mongol-geriin-burdel-khesguud>
- CCTV 旅游频道（草原寻踪节目实录） — <http://www.cctv.com/travel/20040723/100934_3.shtml>
- Ways of Forming Household Vocabulary of The Khalkha-Mongolian, Buryat  — <https://agora.edu.es/descarga/articulo/8175515.pdf>
- 5-Walled Yurt - Mongolian Yurt Center — <https://mongolianyurt.mn/yurts/5-wall-yurt>
- Utilization of Mongolian Traditional Ger's Spatial Configuration in Mo — <https://dergipark.org.tr/en/download/article-file/826348>
- Groovy Yurts Product Catalogue — <https://cdn.prod.website-files.com/64b16a147091fa60e74d1e17/668fe11d83775bad6df948b5_Product%20Catalogue%20240711.pdf>
- Inside a Traditional Mongolian Ger: Meaning & Design - Unveil Mongolia — <https://unveilmongolia.com/blogs/inside-a-traditional-ger/>
- 百度百科：蒙古包 — <https://baike.baidu.com/item/%E8%92%99%E5%8F%A4%E5%8C%85/467676>

---

## English summary

The ger is the portable felt dwelling of Mongolian herders: expanding lattice walls, straight roof poles, a wheel-shaped crown and two posts, covered with felt layers and white canvas and tied with ropes. Its size is counted in lattice wall sections. The `felt` param shows the lower felt rolled up for summer airflow or doubled for winter. The door traditionally faces south or south-east. Do not step on the threshold. The north side opposite the door is the place of honor.
