# 朝鲜族长鼓 · Janggu

- 本民族名称：장고（汉语称「长鼓」，古称「杖鼓」）
- 民族：朝鲜族；瑶族等民族也有叫「长鼓」的乐器，形制不同
- 类别：乐器 · 打击乐器

> 状态：v0.2，2026-12-29 照三张参考照片改正皮套位置和鼓腔轮廓；主要尺寸读过原文，并与开放授权照片对照。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 鼓身 | 中间细、两头粗的木制共鸣筒，刷木纹漆或紫红漆；两端鼓腔大小略有不同 | `body`；低音一侧略大 |
| 大小 | 鼓长 45–51 厘米，鼓面直径 39–45 厘米，鼓身圆口 23–30 厘米；独奏用约 48 × 42，伴奏用约 51 × 45 | `length`、`headDiameter`、`bodyDiameter`，默认取独奏用的 |
| 鼓面 | 牛皮、马皮或狗皮，绷在比鼓身宽的铁圈上；中间对着鼓身圆口的部分稍稍外凸 | `low_head`（左）、`high_head`（右） |
| 鼓绳 | 每边铁圈上均匀装八个铁钩，粗绳来回交叉穿连 | `hooks`、`lacing` |
| 调音 | 相邻两条绳上套着活动皮套，往高音面推则绷紧。照片上两股绳从低音面同一个钩出发，到高音面分开挂两个钩，皮套都在靠近分开的那一头 | `tuning_sleeves`、`tension` |
| 鼓槌鼓鞭 | 左手鼓槌约 33 厘米，竹柄木头；右手鼓鞭是薄竹片，约 41 厘米、厚约 3 毫米 | `mallet_*`、`whip` |

## 容易做错的地方

- 鼓面比鼓身大一圈，铁圈悬在鼓身外面，不是蒙在鼓口上。
- 绳子不是平行的，而是「之」字形来回穿。
- 两手的器具不同：一手圆头槌，一手薄竹鞭。

## 用途与礼俗

- 用于独奏、四物乐、散调和民谣伴奏，也是长鼓舞的道具。给器乐和民谣伴奏时，左手不用槌，直接用手掌拍。
- 天气干湿会改变音色，鼓手常要移动皮套重新调紧。
- 朝鲜族长鼓舞是国家级非物质文化遗产（吉林省图们市）。

## 来源

- 百度百科：朝鲜族长鼓舞 — <https://baike.baidu.com/item/%E6%9C%9D%E9%B2%9C%E6%97%8F%E9%95%BF%E9%BC%93%E8%88%9E/3447313>

模型依据的是通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 参考图片

照片拍自韩国和德国的展览，同类乐器形制相通；没有找到中国朝鲜族长鼓的开放授权照片。

| 文件 | 内容 | 作者 | 许可 | 来源 |
|---|---|---|---|---|
| `refs/01-ethnological-museum-berlin.jpg` | 红漆长鼓，红绳、蓝皮套 | FA2010 | 公有领域 | [Commons](https://commons.wikimedia.org/wiki/File:Janggu_EthnM.jpg) |
| `refs/02-busan-exhibit.jpg` | 鼓面和鼓绳 | Visviva | 公有领域 | [Commons](https://commons.wikimedia.org/wiki/File:Janggu.jpg) |
| `refs/03-national-folk-museum-korea.jpg` | 20 世纪的长鼓，带鼓槌鼓鞭 | Ethan Doyle White | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Janggu_on_Display_in_the_National_Folk_Museum_of_Korea.jpg) |

## 复核来源

2026-12-14 编写时读过下列网页的原文：

- 韩国学中央研究院《韩国民族文化大百科》：长鼓（2026-12-26 读；八个铁钩、鼓面比鼓身宽、左面皮厚右面皮薄，与本模型一致；古籍《乐学轨范》记鼓身长 54、宽 28 厘米，舞蹈用的较小较轻） — <https://encykorea.aks.ac.kr/Article/E0048298>
- 华音网：朝鲜族长鼓之今昔（尺寸、铁钩、皮套、槌鞭、用途） — <https://www.huain.com/article/zonghe/2025/1111/3389.html>
- 朝鲜族长鼓（两端鼓腔大小不一、蒙皮有别） — <https://old.hongxiao.com/YQKU/86CHAOXIANGU.HTM>

分歧：演奏时哪只手敲哪一面、鼓长多少，各书说法不一（有记全长 56–70 厘米或 70–80 厘米的），这里以专文为准。

---

## English summary

The hourglass drum of China's Korean community. The wooden body, lacquered purplish red or in a wood-grain finish, is 45–51 cm long; its skins are mounted on iron hoops 39–45 cm across, much wider than the 23–30 cm mouths of the body. Eight hooks on each hoop hold a rope laced back and forth in zigzag, and leather sleeves slid along pairs of rope tighten or loosen the skins. The left hand strikes the low head with a wooden-headed mallet, or with the palm when accompanying singers; the right hand strikes the high head with a thin bamboo whip. The drum serves solo pieces, percussion quartets, sanjo and folk song, and the janggu dance, a national intangible heritage item.
