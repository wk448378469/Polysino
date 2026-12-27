# 达甫（手鼓） · Dap

- 本民族名称：داپ（汉语称「达甫」「达卜」「手鼓」）
- 民族：维吾尔族；新疆其他一些民族也使用形制相近的手鼓
- 类别：乐器 · 打击乐器

> 状态：v0.2，形制和尺寸读过原文，并与开放授权照片对照。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 鼓框 | 桑木，扁圆形 | `frame` |
| 大小 | 大型直径 44–52 厘米、框高 5–5.5 厘米；中型 32–40、4–4.5 厘米；小型 20–28、3–3.5 厘米 | `diameter`，框高随直径变化 |
| 鼓皮 | 单面蒙羊皮、小马皮或驴皮；20 世纪 50 年代以后也多用蟒皮 | `skin` |
| 铁环 | 框内侧缀三十余枚小铁环 | `rings`、`staples`，默认 32 枚；鼓竖起时铁环向下垂，两侧的贴着木框，平放时垂向鼓皮 |
| 装饰 | 有的鼓框镶骨片 | `frame_inlay`，图案是自拟的 |

## 容易做错的地方

- 只有一面蒙皮，另一面敞开。
- 铁环挂在鼓框里面，不是像铃鼓那样嵌在框上的小钹。

## 馆藏尺寸

- 大都会艺术博物馆 1986.467.87，20 世纪后期的维吾尔族手鼓，直径 41.3、厚 5.7 厘米。
- 直径落在中型和大型之间，鼓框比上表的中型厚约 1.2 厘米，可见各地做法不一。模型按上表取值，44 厘米的大鼓框高约 5.1 厘米。

## 用途与礼俗

- 双手托住鼓框，用手指击打鼓心和鼓边；摇动时铁环作响。
- 用于歌舞、麦西热甫和木卡姆，在乐队里掌握节奏和速度。
- 蟒皮来自受保护的动物，模型只做出花纹。

## 来源

- 民族网：维吾尔族的达甫 — <https://www.minzu56.net/wy/yq/3388.html>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-meshrep-yarkand.jpg` | 莎车麦西热甫上的乐手，左侧一人持手鼓 | travelingmipo（Flickr） | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Uyghur_Meshrep.jpg) |
| `refs/02-mashrap-kashgar.jpg` | 喀什的麦西热甫，多人举手鼓 | Flickr 用户 90987386@N05 | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Uyghurs-performing-Mashrap-Kashgar.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 民族网（见上）
- 求真百科：达卜（尺寸、铁环、蒙皮） — <https://www.factpedia.org/index.php?title=%E8%BE%BE%E5%8D%9C(%E6%89%8B%E9%BC%93)&variant=zh-hans>
- 维基词典：维吾尔文写法 — <https://en.wiktionary.org/wiki/%D8%AF%D8%A7%D9%BE>

2026-12-27 补充：

- 大都会艺术博物馆 · Frame Drum（开放数据接口中的尺寸，没有看到照片） — <https://www.metmuseum.org/art/collection/search/504461>

分歧：同一篇资料里，44 厘米的鼓一处算大型，一处算中型。

---

## English summary

The dap is a shallow frame drum of mulberry wood with skin on one side and thirty-odd small iron rings hung inside the frame. Large drums are 44–52 cm across, medium ones 32–40 cm and small ones 20–28 cm. Goat, colt or donkey skin is traditional; python has been common since the 1950s and is shown here only as a pattern. The drum is held up in both hands and struck with the fingers at the center and the rim, and it sets the beat at dances, at community gatherings and in the muqam suites. A late 20th-century example in the Metropolitan Museum is 41.3 cm across and 5.7 cm deep. The inlay on the frame is our own simplified pattern.
