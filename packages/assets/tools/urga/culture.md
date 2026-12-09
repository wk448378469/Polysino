# 套马杆 · Lasso pole

- 本民族名称：ᠤᠷᠭ᠎ᠠ（传统蒙古文）
- 民族：蒙古族（内蒙古各牧区、蒙古国）。达斡尔族、哈萨克族、柯尔克孜族等更常用不带杆的套马索
- 类别：生产工具 · 马具

> 状态：v0.1，资料经过联网检索并与百度百科对照（见文末「复核来源」）。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 长度 | 开阔草原常用 5–8 米，个别长达 9 米；山地林区、驱赶畜群或冬季那达慕比赛用 3–4.5 米的短杆 | `length` 3.5–8 m，默认 6 m |
| 主杆 | 首选白桦木，也用柳木、白蜡木、榆木、稠李等；剥皮后泡软、夹直，用羊油擦拭，颜色浅黄褐到深褐。由粗渐细，杆尾直径约 5–6 厘米 | `main_pole`、`middle_pole` |
| 节数 | 长杆多由两节或三节接成：粗硬的主杆（加中段）接细柔的梢杆。被马踩断时往往只断容易更换的梢杆 | `sections`：`two` / `three` |
| 接头 | 两节各削出约 20 厘米的斜面，胶粘后缠上浸湿的皮条，皮条干后收缩，箍得很紧 | `splice_binding_*` |
| 杆梢 | 1.5–1.7 米的柔韧柳条，「颤而不折、弯而不断」，套马时会被绳套压弯 | `tip`（带下垂弧度） |
| 杆尾 | 留出或加装一个木疙瘩（也有牛角的），防止杆子从手里滑脱 | `buttKnob` |
| 绳套 | 生牛皮或羊皮搓成的皮绳，也有马鬃、驼毛绳，粗 1–1.5 厘米。两端都系在柳梢上：前端死结拴在梢尖的刻槽上，后端约 1.5 米处用活扣；两点之间留出余量，形成半月形的绳套 | `loop`、`tie_tip`、`tie_slip` |
| 装饰 | 通体朴素。有的年轻牧民在杆梢编一小缕马尾；不缠彩绸（缠满彩绸的短杆是舞台道具） | `tipBraid` |

## 容易做错的地方

- 不是一根等粗的直棍：要有明显的粗细变化、接头的皮条箍和杆尾疙瘩。
- 杆梢没有金属环或滑轮。
- 绳套不是牛仔套索那样从杆尖垂下一个大活套，而是两端都系在柳梢上。
- 电影《蒙古精神》（1991）里把套马杆插在草地上作标记的情节，不代表实际习俗；不要把套马杆竖插在野外。

## 使用与礼俗

- 套马时，骑手骑着训练过的「杆子马」冲进马群，用长杆把绳套挑扣到马头上，再拧转杆子绞紧皮绳。「套马」是那达慕的传统项目，已列入非遗名录。套马杆也用来驱赶畜群、冬季拨雪找草。
- 套马杆被视为男子随身的吉祥物，**不能跨过或踩踏**，也不能未经允许拿别人家的套马杆或进别人的马群套马。
- 不用时斜靠在蒙古包西侧或西北侧（男主人和马具的方位），或插在蒙古包外的围绳里；尽量不平放在地上，免得有人跨过。一般不带进包里。

**给游戏/场景使用者的建议**：放在蒙古包西侧斜靠着（`pose: leaning`），不要平放在通道上；不要把它做成打狗、抽打牲畜的道具，也不要让角色跨过它。

## 来源

- 百度百科：套马 — <https://baike.baidu.com/item/%E5%A5%97%E9%A9%AC/4456561>
- 参考图片：见下方「参考图片」一节

模型依据的是通用形制，不复刻任何一位制作者的具体作品。

## 参考图片

参考图片都在本目录的 `refs/` 里，来自 Wikimedia Commons，**保留各自原来的许可证**（不适用本项目的 CC BY 4.0）。使用或转载时请按各自许可证署名。

| 文件 | 内容 | 作者 | 许可证 | 来源 |
|---|---|---|---|---|
| `refs/01-horse-catching.jpg` | 蒙古国牧民持套马杆套马（远景） | Laika ac | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Mongolia_(22963865042).jpg) |

Commons 上能找到的合适图片很少，建议补充自己拍摄或其他开放授权的照片，尤其是杆梢和绳套的近景。

## 复核来源

2026-12-09 编写时做过联网检索，并与百度百科对照。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- 呼和浩特民族学院：套马杆专题研究发表于 Journal of Material Culture — <https://www.imnc.edu.cn/news/info/1002/6263.htm>
- 长长的套马杆 - 北方新报 — <https://szb.nmgnews.com.cn/bfxb/html/2023-07/04/content_42805_210771.htm>
- Catching animals: the lasso-pole horse and its rider - EASA 2014 — <https://nomadit.co.uk/conference/easa2014/paper/22730>
- Mongolian Horse Tools: Uurga - Amicus Travel Mongolia — <https://www.amicusmongolia.com/mongolian-horse-tools-uurga.html>

---

## English summary

The lasso pole is the Mongolian herder’s tool for catching horses: a tapering pole of birch (or willow, ash, elm), usually 5–8 m long on the open steppe, spliced from two or three pieces with rawhide-bound joints, ending in a supple 1.5–1.7 m willow tip. A twisted rawhide loop is tied at both ends to the tip, hard at the very end and with a slip knot about 1.5 m back, so it hangs as a half-moon rather than a cowboy noose. A knob at the butt keeps it from slipping out of the hand. The pole is regarded as a man’s auspicious companion: it must never be stepped over, is stored leaning against the west side of the ger rather than lying on the ground, and is not taken into the ger.

**For games and scenes:** lean it against the west side of a ger (`pose: leaning`), never leave it lying across a path, never use it to beat dogs or livestock, and never have characters step over it.
