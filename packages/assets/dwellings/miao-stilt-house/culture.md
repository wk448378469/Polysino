# 苗族吊脚楼 · Miao stilt house

- 民族：苗族（贵州黔东南雷公山一带）；土家、侗、布依等民族也有各自的吊脚楼
- 类别：民居 · 干栏式木楼

> 状态：v0.1，构造读过原文，并与西江的开放授权照片对照；开间、进深和层高的具体米数是推定的。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 屋基 | 建在 30–70 度的陡坡上，开出上下两级屋基；后半边坐在上级，前半边由木柱支撑，称半边楼；平地也有全吊脚的 | `site`；`terrace_*`、`footings`。不做山坡地形 |
| 木构架 | 穿斗式，榫卯连接，不用钉铆；四榀三间、五榀四间、六榀五间 | `posts`、`beams`；`bays` |
| 吊脚柱 | 前檐最外一排柱子悬空，下端雕绣球、金瓜 | `hanging_finials` |
| 三层 | 下层围栏关牲畜、放杂物；中层住人，有堂屋；上层储粮 | `pen_rails`、`walls` |
| 美人靠 | 堂屋前檐下的靠背长椅，栏杆向外弯 | `leaning_bench` |
| 屋顶 | 歇山顶，飞檐翘角，盖青瓦或杉木皮 | `roof_*`；`roof` |
| 晾挂 | 秋冬时把苞谷、辣椒成串挂在楼栏和楼柱上 | `harvest` |

## 容易做错的地方

- 前排柱子悬在半空，不落地，这是「吊脚」的由来。
- 后半边坐在石砌屋基上，不是整座房子都架空（平地全吊脚除外）。
- 底层不住人。

## 用途与礼俗

- 建房由「掌墨师」设计放线，柱、梁、檩的数量和榫眼位置都由掌墨师定。
- 美人靠是歇息、绣花、远眺的地方。
- 「苗寨吊脚楼营造技艺」列入国家级非遗名录（Ⅷ-31，2006 年，贵州省雷山县）。

## 来源

- 百度百科：苗族吊脚楼 — <https://baike.baidu.com/item/%E8%8B%97%E6%97%8F%E5%90%8A%E8%84%9A%E6%A5%BC/1281564>

模型依据的是通用形制，不复刻任何一座真实房屋。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-xijiang-house.jpg` | 西江的木楼：走廊、翘角、晾挂的苞谷（底层已改为店铺） | Popolon | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Miao.woodhouse.shop.jpg) |
| `refs/02-xijiang-village.jpg` | 西江千户苗寨全景 | Popolon | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Xijiang_Qianhu_Miaozhai.Skyline.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 中国文物网转载中国非遗网：苗寨吊脚楼营造技艺（半边楼、三层用途、歇山顶、美人靠、编号） — <http://www.wenwuchina.com/article/201715/287693.html>
- 黔东南新闻网：榫卯连接的苗寨吊脚楼（掌墨师、榀与间） — <http://www.qdnrbs.cn/whly/2024-12/31/136_280509.html>

---

## English summary

The Miao villages around Mount Leigong in southeastern Guizhou are built on slopes of 30 to 70 degrees. The back half of a house sits on a stone terrace and the front half on posts, while the outermost row of posts hangs free, its ends carved like melons or embroidered balls. The frame is joined with mortise and tenon, without nails, under the direction of a master carpenter. Animals and tools are kept on the lowest level, the family lives in the middle, and grain is stored above. The balcony bench with its outward-curving back is the place to rest, embroider and look out. The roof has gables above hipped eaves with lifted corners, covered in grey tiles or fir bark. The craft has been on China's national heritage list since 2006. Exact dimensions are inferred, and the hillside itself is not modeled.
