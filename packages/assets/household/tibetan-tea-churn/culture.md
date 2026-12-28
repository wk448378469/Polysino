# 酥油茶桶 · Butter-tea churn

- 本民族名称：མདོང་མོ（汉语称「酥油茶桶」）
- 民族：藏族
- 类别：生活用具 · 炊饮具

> 状态：v0.2，2026-12-26 按维多利亚与艾尔伯特博物馆（V&A）的一件拉达克茶桶和色拉寺照片改正铜箍、铜边、桶盖和木柄。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 桶身 | 木板围成，上下口径大致相同，多用红松、红桦；墨脱等地用一节粗竹 | `staves_*` 或 `bamboo_tube`；`material` |
| 大小 | 家用的高 60 厘米到 1 米左右，直径约 16 厘米；外出用的只有 30 多厘米高。V&A 的一件高 82、直径 13 厘米，按照片比例看，这个高度连露出的木柄在内，桶身约 68 厘米 | `height` 默认 0.68 m，`diameter` 默认 13 cm；「粗桶」预设用 16 cm |
| 箍和铜边 | 外围用金属皮箍紧，上下两端用铜做花边。照片里的箍都压出几道凸棱；两端铜边靠桶身的一侧剪成云头，上面錾花 | `hoops`、`collar_*`；每只云头跨两个面，上方錾一对卷钩（2026-12-28 照色拉寺照片里最大的一只改）；细密的錾花没有做。照片里另外几只桶的铜边是平直的，只有凸棱 |
| 搅拌器 | 比桶口稍小的圆木板，凿四个孔；中心装一根比桶长的木柄，把手处箍铜；V&A 那件上半截包铜，顶端收尖。桶盖可以取下，盖住整个桶口 | `plunger_board`、`plunger_stick`、`plunger_ferrule` |
| 皮带 | 照片中的桶侧有皮带，两头系在上下铜边上，中间松垂 | `strap`，固定方式是推定的 |

## 容易做错的地方

- 铜边是云头花边，不是一排铆钉；箍是带棱的宽铜皮，不是细铁圈。
- 桶身细长，不是矮胖的水桶。
- 搅拌器是上下抽打的，不是旋转的；圆板上的四个孔让茶汁和气体通过。
- 提炼酥油的大桶（高约 1.3 米、口径约 33 厘米）是另一种桶，这里没有做。

## 用途与礼俗

- 把熬好的茶汁滤进桶里，加酥油和盐，反复抽打到水乳交融，再倒进壶里温着。
- 酥油茶是藏族家庭日常饮用和待客的饮料；如今不少人家改用电动搅拌机。

## 来源

- 百度百科：酥油桶 — <https://baike.baidu.com/item/%E9%85%A5%E6%B2%B9%E6%A1%B6/6776395>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-sera-monastery.jpg` | 拉萨色拉寺的几只酥油茶桶 | John Hill | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Butter_tea_churns,_Sera,_Tibet.JPG) |
| `refs/02-monk-churning.jpg` | 僧人打酥油茶 | John Hill | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Monk_churning_butter_tea.JPG) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 中国西藏新闻网：藏族人民生活必需品——酥油桶 — <https://www.xzxw.com/lyrw/2015-03/21/content_1175333.html>
- 新浪转载西藏信息港：藏族的日常用具 — <https://news.sina.com.cn/c/2002-07-03/0040623313.html>
- V&A 馆藏：拉达克茶桶 IS.4:1 to 3-2000（2026-12-26 读，已看图） — <https://collections.vam.ac.uk/item/O56609/>
- 维基百科（英文）：酥油茶（打茶过程、藏文写法） — <https://en.wikipedia.org/wiki/Butter_tea>

分歧：家用桶的高度，一说 1 米左右，一说二尺左右（约 67 厘米）；木柄比桶长出的部分，一说 30 厘米，一说半尺。模型的 `height` 覆盖两种高度。

---

## English summary

Tibetan households make butter tea in this tall, narrow churn. Staves of pine or birch are bound with metal hoops and finished with brass collars cut into a scalloped edge; in Medog a length of thick bamboo may serve as the barrel. The plunger is a stick longer than the barrel with a round board at its foot, pierced by four holes so that liquid and air can pass. Strained tea, butter and salt are worked up and down until blended. Household churns are about 60 cm to 1 m tall and 13 to 16 cm across, and travel churns a little over 30 cm tall. The much larger churn used to make butter from milk is a different object. The scalloped collars and the fixing of the strap are simplified here.
