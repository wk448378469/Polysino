# 侗族风雨桥 · Dong wind-and-rain bridge

- 民族：侗族（广西三江，贵州黎平、从江，湖南通道等地）
- 类别：建筑 · 廊桥

建模参考程阳桥的开放授权照片。桥亭的封檐板沿翘角转折，檐底跟随板边收口，亭壁上接下一重屋檐。亭顶收尖处与最上层瓦面共用高度。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 桥墩 | 青石砌成的六角尖头船形墩，迎水面有分水尖 | `piers_*`；两端桥台做成方块 |
| 梁 | 「密式悬臂托架简支梁」：墩上用连排的杉木圆木一层层挑出，再架长梁 | `cantilever_logs` 两层挑梁，`span_beams` 一层跨孔长梁，每层 4 根。六边形截面保留水平承面，长梁在墩台上方相接 |
| 长廊 | 桥面盖长廊，宽三米多，两侧设长凳，供行人避雨歇息 | `deck`、`posts`、`railings`、`benches`、`gallery_roof` |
| 桥亭 | 每个墩台上建一座多重檐的塔式桥亭；程阳桥中亭六角攒尖，其余四角攒尖，两端为歇山顶 | `pavilion_*`：居中的桥亭六角、多一层，其余四角；两端为歇山顶，山花朝向桥头（2026-12-29 照 `refs/02` 改）。亭檐宽约为孔跨的一半，按照片比例估计；中间几座的尖顶刷白，可用 `whiteTops` 关掉 |
| 披檐 | 照片中栏杆外侧有一道向下的披檐，护住木梁 | `skirt` |
| 构造 | 全用榫卯，不用钉子 | 只表现外形 |

模型按桥墩顶到桥面板底的净距分配三层木梁的高度。六角墩顶面承托下层挑梁，第二层向外伸出更远，上层长梁托住桥面。桥柱上方另设顺桥向的木梁承接长廊屋面。这些尺寸和截面是低多边形示意。

## 容易做错的地方

- 桥身是木结构，只有桥墩是石砌的；不是石拱桥。
- 挑梁是层层挑出的圆木，不是斗拱。
- 桥亭和鼓楼一样涂白封檐板与屋脊，但层数少得多。

## 用途与礼俗

- 风雨桥是交通要道，也是寨民歇息、乘凉、对歌和迎客的地方。
- 程阳永济桥由侗族工匠于 1912–1924 年建成，1982 年列为全国重点文物保护单位。
- 营造技艺属于「侗族木构建筑营造技艺」（国家级非遗，Ⅷ-30，2006 年）。

## 来源

- [中国非物质文化遗产网 · 侗族木构建筑营造技艺](https://www.ihchina.cn/project_details/14313)，参看广西三江风雨桥和鼓楼的木构营造。
- 三江侗族自治县人民政府：全国文物保护单位——程阳永济桥 — <http://www.sjx.gov.cn/zjsj/sjfq/202102/t20210207_2520367.shtml>

模型依据的是通用形制，桥长、孔跨、层数都可调，不复刻任何一座真实的桥。默认的「四孔五亭」只是借用了程阳桥这种常见格局。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-chengyang-bridge.jpg` | 程阳永济桥全景 | mhblatt2 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Chengyang%27s_main_bridge_-_chengyang.jpg) |
| `refs/02-chengyang-piers.jpg` | 程阳桥的桥亭与桥墩 | Anja Disseldorp | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:China_Chengyang_-_Wind_and_Rain_bridge.jpg) |
| `refs/03-guangxi-bridge.jpg` | 广西的一座风雨桥与远处的鼓楼 | Moreven | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Guangxi,_China,_annual_traditional_songs_and_dances_of_the_Miao_ethnic_group,_rare_buildings_of_ethnic_minorities_01.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 三江县人民政府：程阳永济桥（两台三墩四孔，长 77.76 米、宽 3.75 米、桥道高 10.70 米，五座桥亭，十九间桥廊） — 链接见上
- 维基百科（中文）：程阳永济桥（船形桥墩、两层各 7 根的正梁、各桥亭的屋顶形式） — <https://zh.wikipedia.org/zh-hans/%E7%A8%8B%E9%98%B3%E6%B0%B8%E6%B5%8E%E6%A1%A5>

分歧：程阳桥的桥长，一说 77.76 米，一说约 64 米。

推定的部分：模型的桥面高度、孔跨默认值、挑梁根数、披檐的样式、两端的桥台。

---

## English summary

Dong villages cross their rivers on roofed timber bridges, called wind-and-rain bridges for the shelter they give, and also known as flower bridges. Stone piers shaped like boats point into the current. On them, layers of fir logs reach out one above another to carry long beams, all joined without nails. A gallery with benches covers the deck, and a pavilion of several tiers rises over each pier. The Chengyang Yongji Bridge in Sanjiang, built by Dong craftsmen between 1912 and 1924, is the best known; this model borrows its common layout of four spans and five pavilions but follows no real bridge, and its length, spans and tiers can be changed.
