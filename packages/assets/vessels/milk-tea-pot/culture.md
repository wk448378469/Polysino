# 铜奶茶壶 · Copper milk-tea pot

- 本民族名称：ᠳᠣᠮᠪᠣ（传统蒙古文，拼写有分歧：文献里还有第二个元音写作 ᠤ、以及中间写作 ᠩ 的拼法，待核实），指高身的盛茶器，汉语音译「东布壶」。矮圆身的提梁壶在蒙古语里是另一个词，不是东布壶
- 民族：蒙古族；藏族有形制相近的「多穆壶」（原为木胎箍铜、用来打酥油茶的桶形器），清宫也大量制作金属、瓷质多穆壶。两者谁影响谁，学界有两说（藏语起源说、蒙古经中亚传入说），尚无定论；百度百科的说法是东布壶源于元代的多穆壶。蒙古族的铜东布壶只用来盛放、保温和斟倒，不用来打茶。本模型只表现蒙古族用法
- 类别：饮食器具

> 状态：已经过一轮联网复核（见文末「复核记录」）。仍标「待核实」「待补」的条目还没有可靠结论。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 壶身 | 东布壶：高身，直筒或上细下粗的圆台形；提梁壶（另一种器物）：矮圆身 | `shape`：`dombo` / `kettle` |
| 材质 | 铜（红铜、黄铜），讲究的镶银 | `bodyColor`，预设 `copper` / `brass` / `silverBands` |
| 饰带 | 壶身箍数道金属饰带，常錾刻花纹 | `bands` 0–4，中段条数；底箍和口箍总是有。箍做成双棱 |
| 壶嘴 | 卫拉特、布里亚特一带的传统东布壶多**无嘴**，直接从壶口倒；喀尔喀和内蒙古多见带嘴的，壶嘴从壶身中上部或腹部伸出，常做成兽头、龙头（本模型未做） | `spout`：弯嘴 / 直嘴 / 无嘴 |
| 把手 | 东布壶为侧把，也有可活动的竖把、环链把；提梁壶为顶上提梁 | `handle`：带状把手 / 环链；提梁壶是 `bail`。环链照 `refs/01`，从口箍垂到下腹，链环数是估计（2026-12-28 补） |
| 壶口 | 参考图片里的三件：僧帽口两件，朝前高高翘起，低处对着把手；丹麦考察队收集的两件都上细下粗，一件加扁圆盖，用绳系在把手上，另一件立着一截筒形高领，围住壶口的三分之二，前沿起一个小尖 | `mouth`：`crest` / `collar` / `lid`（没有做系盖的绳） |
| 尺寸 | 图片没有标尺寸 | 高约 40 厘米为估计，高和直径之比按照片取约 3.5 比 1 |

錾花纹样（盘肠、卷草等）用顶点色表现不出来，所以模型只做出饰带的位置和颜色。

## 奶茶与待客

- 蒙古族一天离不开奶茶：用砖茶熬煮，加入鲜奶和盐，有的还加炒米、黄油、奶豆腐、肉干等。
- 客人进门，主人先敬奶茶。双手递上，或右手递上、左手托住右肘以示尊敬；客人也用双手或右手接。
- 新熬好的第一碗茶（德吉）常先敬天地、敬火，或敬给长辈。

## 地区差异

- 卫拉特（如科布多省扎哈沁部）和布里亚特：多为无嘴、上细下粗的圆台形，木胎箍铜或铜制，认为保温好、茶料分布均匀。
- 喀尔喀：既有寺庙和贵族用的带嘴镀银铜壶（兽头嘴、龙纹箍），也有无嘴的。
- 内蒙古：多受藏式和清宫多穆壶影响，常见弯嘴、僧帽口或圆顶盖，錾刻盘肠、缠枝莲等纹样。
- 东布壶在宗教和节庆场合使用较多，日常多用其他壶。各部更细的形制谱系，还缺系统的比较研究。

## 来源

- 维基百科：多穆壶 — <https://zh.wikipedia.org/wiki/多穆壶>（藏式同类器物，可作对比）
- Wikipedia: Suutei tsai — <https://en.wikipedia.org/wiki/Suutei_tsai>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一件具体的藏品。2026-12-22 按三张参考图片重做了高身壶：改细壶身，补上僧帽口、带棱的箍、弯嘴和带铆座的把手。

2026-12-29 再照参考图片核对：`refs/01` 的壶嘴从中间一道箍的上方伸出，约在全高的一半，嘴尖高过口箍，原来的壶嘴偏低，箍也压在壶嘴上方，已改正。照 `refs/03` 右边那把加了「筒形高领」壶口和「高领无嘴壶」预设：壶身上细下粗，箍三道，没有嘴；收分按照片量，领上的錾花和绳环状的把手做了简化。

2026-12-30 再看 `refs/03` 右边那把：领的两条直边上各铆一条錾卷草的黄铜饰片，领口下有一道平箍，已补上，开口两边也改成直上直下。照片只看得到一侧，另一侧按对称做；卷草只取大意，铆钉和领前的一件小饰件没有做。


## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-inner-mongolia-museum.jpg` | 内蒙古博物院藏东布壶 | UjuiUjuMandan | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:A_dombo_displayed_in_Inner_Mongolia_Museum.jpg) |
| `refs/02-dombo.jpg` | 蒙古国的东布壶 | UjuiUjuMandan | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Dombo_1.jpg) |
| `refs/03-two-jugs.jpg` | 丹麦中亚考察队收集的两件东布壶 | Nationalmuseet | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Two_teapots,_Mongolia.jpg) |

## 复核来源

2026-12-08 对本文做过一轮联网复核，并与百度百科对照：原标「待核实」的条目，证实的去掉了标记，有出入的按来源改正，说法不一的并列写出。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- mn.wiktionary.org — <https://mn.wiktionary.org/wiki/%D0%B4%D0%BE%D0%BC%D0%B1%D0%BE>
- hiimor.com — <https://hiimor.com/blog/14402>
- 多穆壶 - 维基百科 — <https://zh.wikipedia.org/zh-cn/%E5%A4%9A%E7%A9%86%E5%A3%B6>
- rulb.org — <https://rulb.org/archive/12-72-2025-december/10.60797/RULB.2025.72.8>
- 紫漆描金缠枝莲纹皮胎多穆壶 - 故宫博物院 — <https://www.dpm.org.cn/subject_tea/detail/260472.html>
- 蒙古族饮食文化 - CCTV 民俗频道 — <http://www.cctv.com/folklore/special/C12689/20040913/101670.shtml>
- Mongolian tea set: a dombo jug and an ayag bowl - Asia and Pacific Mus — <https://muzeumazji.pl/en/obiekt-miesiaca/mongolski-komplet-do-herbaty-dzbanek-dombo-i-czarka-ajag/>
- 宣统款银镀金龙凤纹多穆壶 - 故宫博物院 — <https://www.dpm.org.cn/collection/tinware/233354.html>
- Dombo - The Fine Arts Zanabazar Museum (Google Arts & Culture) — <https://artsandculture.google.com/asset/dombo-unknown-artist/2QEVUTXP1ZdZAw?hl=en>
- Suutei tsai - Wikipedia — <https://en.wikipedia.org/wiki/Suutei_tsai>
- 蒙古奶茶 - 维基百科 — <https://zh.wikipedia.org/zh-cn/%E8%92%99%E5%8F%A4%E5%A5%B6%E8%8C%B6>
- 蒙古族以茶为贵的习俗 - 鄂尔多斯新闻网 — <https://nxw.org.cn/paper/ordosnews/rbpaper/pad/content/202408/01/content_115139.html>
- Dos, Don'ts & Cultural Etiquette in Mongolia - Far and High — <https://farandhigh.com/articles/dos-donts-cultural-etiquette-in-mongolia>
- Ger hospitality: the unwritten rules of visiting a Mongolian home - Ce — <https://centralmongoliatour.com/ger-hospitality-the-unwritten-rules-of-visiting-a-mongolian-home/>
- 百度百科：东布壶 — <https://baike.baidu.com/item/%E4%B8%9C%E5%B8%83%E5%A3%B6/22577480>
- 百度百科：多穆壶 — <https://baike.baidu.com/item/%E5%A4%9A%E7%A9%86%E5%A3%B6/7358035>

---

## English summary

Milk tea is the daily drink of Mongolian households: brick tea boiled with milk and salt, sometimes with roasted millet, butter or dried curd. It is served from the tall banded copper jug, often spoutless and tapering in Oirat and Buryat areas, sometimes with an upright collar round the mouth, and spouted in Khalkha and Inner Mongolia, or from the low round kettle with a bail handle, which Mongolian names as a different vessel. Guests are first offered milk tea, handed over with both hands or the right hand (the left hand supporting the right elbow), and receive it the same way. Engraved ornament cannot be shown with vertex colors, so the model shows the bands' placement and color only.
