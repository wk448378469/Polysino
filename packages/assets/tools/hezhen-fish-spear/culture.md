# 赫哲鱼叉 · Hezhen fish spear

- 本民族名称：赫哲族有自己的语言、没有本民族文字；这件器物的赫哲语名称没有查到可靠写法，暂缺
- 民族：赫哲族
- 类别：工具 · 渔具

> 状态：v0.3，结构读过原文；柄长和大叉的尺寸只见于搜索摘录，默认叉头尺寸是推定值（见文末）。2026-12-23 按《吉林日报》的记述把叉头改成中齿长、边齿短，并补足倒须。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 种类 | 叉大鱼用「活柄叉」，叉小鱼用「连柄叉」 | `type` |
| 叉头 | 铁制，两到三个带倒钩的叉刺，根部合为一体。三齿叉呈「山」字形，中齿长、边齿短；中齿有二至四个倒须，边齿有一至三个；倒须朝里 | `tines`；`barbs` 选「多」是中齿四个、边齿三个，选「少」是中齿两个、边齿一个；中齿两侧都有倒须，边齿约为中齿的四分之三长；`refs/01` 的三齿叉目测约八成 |
| 馆藏叉头 | 博物馆陈列的两齿、三齿铁叉头各一件（`refs/01`）：两侧的齿从根部弯出宽圆的肩；齿尖长，下面只有一道倒须，三齿叉的边齿倒须朝外；根部是锥形铁筒，留有钉孔 | 齿形和肩部都照此做（2026-12-29 改）；`barbs` 选「少」是这种倒须；`type` 选「连柄叉」用铁筒套柄、加钉 |
| 连接 | 活柄叉的叉头活插在木柄上，叉头与木柄有绳相连 | `tang`、`line` |
| 脱开 | 叉中后铁叉头留在鱼身上，木柄脱开浮在水面，指出鱼逃的方向 | `released` |
| 尺寸 | 木柄约四尺（约 1.3 米）；叉大鱼的活柄叉，叉头约 70 厘米，柄长约 4 米、粗约 4 厘米，绳长约 6 米 | `shaftLength` 默认 1.3 m；`headLength` 默认 30 cm 是推定值；预设「大活柄叉」取 4 m 和 70 cm，绳子只画出连接的一段 |

## 容易做错的地方

- 倒须的朝向有两种：文字资料说朝里，馆藏的三齿叉头边齿朝外。模型「多」照文字，「少」照实物。
- 活柄叉的叉头不能钉死在柄上，绳子也不能省，这是它和普通三股叉的区别。
- 「叉草球」游戏用的是木叉（现代比赛用约 2 米长的三齿木叉），不是这种铁鱼叉。

## 用途与礼俗

- 赫哲人能凭水面的波纹和气泡分辨水下是哪种鱼，再决定怎么叉；冬天在冰上凿眼、搭小草屋，守着冰眼叉鱼。
- 叉到鳇鱼这样的大鱼，要乘船跟着「溜鱼」，等它力竭再牵到岸边。鳇鱼如今是受保护的物种，这里只记述旧时的做法。
- 旧时打鱼有禁忌：不说怪话、谎话，认为会触犯神灵，捕不到鱼。
- 孩子们玩「叉草球」练习叉鱼和使扎枪的本领，这项游戏 2007 年列入黑龙江省级非遗名录。

## 来源

- 西南大学西南民族教育与心理研究中心：赫哲族 — <https://epc.swu.edu.cn/info/1078/3982.htm>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

照片来自 Wikimedia Commons，保留原来的许可，不适用本项目的 CC BY 4.0。

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-iron-heads.jpg` | 赫哲族两齿、三齿铁叉头，右边是大掠钩；博物馆陈列 | Huanokinhejo | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:%E8%B5%AB%E5%93%B2%E6%97%8F%E9%B1%BC%E5%8F%89%E3%80%81%E5%A4%A7%E6%8E%A0%E9%92%A9.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 西南大学：赫哲族（活柄叉与连柄叉、禁忌）（见上）
- 文物里的古代中国：渔猎两用工具（叉头与木柄的连接） — <https://article.xuexi.cn/html/257110760520363.html>
- 中新网转载《吉林日报》：赫哲族的渔具（山字形叉头、倒须数目、柄用松木或硬木，2026-12-23 读） — <https://www.chinanews.com.cn/qxcz/2011/12-29/3569904.shtml>
- 赫哲族捕鱼方式与渔具很奇特（三根叉刺、向里的倒须） — <http://www.chinawenhua.com.cn/zminzu/2018/1566.html>
- 中国体育博物馆：叉草球 — <https://www.olympic.cn/museum/tyjypt/2020/0512/324749.html>

下面两篇打不开原文，只看到搜索结果里的摘录：

- 中国科普博览：民族博物馆（大活柄叉的叉头、柄和绳的尺寸） — <http://www.kepu.net.cn/gb/civilization/nation/feeling/fee2202.html>
- 黑龙江史志网：抚远地区渔具（柄长四尺、木柄浮出水面） — <https://www.hljszw.org.cn/home/book/info/get_id/336373.html>

---

## English summary

The Hezhen of the Amur, Sungari and Ussuri rivers were famous spear fishers, reading ripples and bubbles to tell which fish lay below. Their spear has an iron head of two or three barbed tines joined at the root, the middle one longest. The middle tine has two to four barbs and the outer ones one to three. For big fish the head sits loosely in the wooden shaft and is tied to it by a line: when the struck fish struggles, the head stays in it and the shaft floats free, showing where it has gone. Small fish are taken with a spear whose head is fixed. Two heads photographed in a museum have a conical socket with a nail hole, wide rounded shoulders and a single set of barbs below each point. One county record gives the shaft as four Chinese feet, about 1.3 m; the size of the default head is our estimate. A search excerpt, whose page we could not open, gives about 70 cm for the head and 4 m for the shaft of the largest kind. Children practiced by spearing a thrown ball of grass, a game now on the Heilongjiang intangible heritage list.
