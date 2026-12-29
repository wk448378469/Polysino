# 奥伦 · Raised storehouse

- 本民族名称：鄂伦春族有语言、没有本民族文字，这里只写汉语音译「奥伦」，也写作「欧伦」
- 民族：鄂伦春族。鄂温克族、赫哲族、达斡尔族也有高脚仓库，名称和形制不同（例如赫哲族晒网的「鱼楼子」），不要混用
- 类别：建筑 · 仓储

> 状态：v0.1，资料经过联网检索并与百度百科对照（见文末「复核来源」）。百度百科没有这个词条。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 立柱 | 四根，呈长方形四角分布。传统上选四棵正好呈四角分布的活树，在离地三四米的树杈处截断，带根当柱子；近营地的也有另立木柱的。柱子剥光树皮、磨光，野兽爬不上去 | `posts`：`trees`（带根部和树杈）/ `stakes` |
| 高度 | 仓底离地 2–4 米，常见 3 米左右 | `height` 2–4 m |
| 底座 | 柱顶树杈上架两根粗横梁，横梁上一根挨一根铺满木杆 | `beam_*`、`floor_pole_*` |
| 仓体 | 两种：用原木垒成的小木仓，顶上盖桦树皮或松树皮；或用树枝弯成半圆拱架，外覆桦树皮 | `store`：`cabin` / `arch` |
| 仓体尺寸 | 文献没有统一尺寸，随四棵树的间距而定 | 按人体尺度取约 2 × 1.4 米（推定值，待核实） |
| 门 | 在仓体侧面开一个小门，只够探身取物 | 木仓门朝 +Z，拱棚门在 +X 一端 |
| 梯子 | 一根原木砍出踏脚凹口的独木梯（也有两根并绑的）；平时取下放倒，免得野兽顺梯爬上去 | `ladder`：`down`（默认）/ `up` |

木仓的屋顶是人字坡还是平顶，文献没有说清；模型用了人字坡（兴安岭多雨雪，推定），待核实。

## 容易做错的地方

- 地板木要压在梁上，屋顶要落在墙顶的木头上，中间不能留空（2026-12-29 改正）。
- 不是架在高台上的圆锥形斜仁柱，而是四柱方形底座上的小木仓或拱棚。
- 立柱是剥光的裸木，不包桦树皮；没有铁钉、铁皮防鼠盘和门锁。
- 无人取物时，梯子应放倒在地上；靠在门前只表示有人正在取东西。

## 用途与规矩

- 存放暂时吃不完的肉干、粮食、干菜，过季的衣物被褥、马具和备用的枪弹。斜仁柱随猎场搬迁，奥伦留在原地，有时相距两三天的路。
- **不上锁，也无人看守**。猎人在外断粮时，可以不经主人同意，从任何一家的奥伦里取用，事后告诉主人、日后归还；还不上，主人也不追究。这是森林里互助求生的规矩。

**给游戏/场景使用者的建议**：可以表现「取用后归还」的互助规矩，但不要把奥伦设计成可以随意洗劫的宝箱或可破坏的物体。

## 来源

- 维基百科：鄂伦春族 — <https://zh.wikipedia.org/zh-cn/%E9%84%82%E4%BC%A6%E6%98%A5%E6%97%8F>
- 参考图片：Commons 上没有找到开放授权的奥伦照片，建议补充自己拍摄或其他开放授权的照片

模型依据的是通用形制，不复刻任何一座具体的建筑。

## 复核来源

2026-12-09 编写时做过联网检索。下列来源网址抽查过能打开，但没有逐页人工核对内容。

- 鄂伦春族居住习俗 - 中国民族文化资源库 — <http://www.minwang.com.cn/mzwhzyk/663688/686533/686536/633193/index.html>
- 鄂伦春族居住习俗 - 黑河市人民政府 — <https://www.heihe.gov.cn/hhs/c102672/tt.shtml>
- 鄂伦春民居 - 大众网 — <https://www.dzwww.com/2011/dqmjzgh/cfzz/nmgelc/gk/201112/t20111227_6839411.htm>
- 一家人、四代房：见证鄂伦春族 70 年生活之变 - 新华网 — <http://www.news.cn/2023-10/14/c_1129916164.htm>

---

## English summary

The oren is the Oroqen raised storehouse. Four trees standing in a rough rectangle are cut off at a fork some 3 m up and peeled smooth, roots left in the ground; two beams on the forks carry a floor of poles, and on it stands either a small store of stacked logs roofed with birch or pine bark, or a hoop frame of bent branches covered with birch bark. A small door in the side is reached by a notched log ladder, which is laid on the ground when not in use so that bears and other animals cannot climb up. It holds dried meat, grain, clothing, tack and spare ammunition, and stays put while the lodges move with the hunt. It is never locked or guarded: a hunter out of food may take what he needs from anyone’s oren, tell the owner and repay it later, and the owner will not press for repayment.
