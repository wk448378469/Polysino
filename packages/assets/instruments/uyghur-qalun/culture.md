# 维吾尔族卡龙琴 · Uyghur qalun

- 民族：维吾尔族
- 地区：新疆喀什、和田及刀郎木卡姆相关地区
- 类别：乐器 · 横置拨弦乐器

> 状态：v0.1，模型采用十六组双弦的常见结构，并提供十八组变体。不同资料也记录三十至四十二根弦或十六至四十根弦，这些数字通常对应不同年代、地区和成组方式，因此模型把“弦组”作为参数，而不是把单一数量写成唯一标准。

## 形制要点（建模依据）

| 部位 | 传统形制 | 模型里的处理 |
|---|---|---|
| 琴箱 | 桑木制扁梯形共鸣箱，常见左曲右直、前宽后窄 | `resonator`、`body` 参数 |
| 面板 | 横置木质面板，琴弦平行排列 | `soundboard` |
| 琴弦 | 十六至十八组，两根一组的钢丝或丝弦 | `strings`，默认 16 组、32 根弦 |
| 琴枕 | 面板左侧有一排琴枕，承托每一组弦线 | `nut` |
| 琴码 | 琴枕右侧一条固定琴码，所有弦线在此获得支撑 | `bridge` |
| 弦轴 | 左侧两层菱形木质弦轴，分别对应每组双弦 | `tuning_pegs`、`left_peg_rail` |
| 弦栓 | 右侧设置弦栓，弦线从琴码通向右端固定点 | `tail_posts`、`tail_anchors`、`right_string_rail` |
| 演奏附件 | 右手用拨片，左手用金属古希塔特揉弦、滑弦 | `pick`、`guxitat` |

## 用途与文化语境

卡龙琴是维吾尔族木卡姆、刀郎木卡姆中的重要拨弦乐器，演奏时琴箱横置在身前，右手用木质或牛角拨片弹弦，左手用金属古希塔特在弦上压揉、滑动。模型把每一根弦从左侧弦轴经过琴枕、固定琴码，连接到右侧弦栓。这样可以检查横置乐器最容易被忽略的端部承托和成组弦路。

模型依据通用形制，不复刻任何一件馆藏或任何一位制作者的作品。

## 来源

- [喀什地区行政公署 · 中国维吾尔十二木卡姆乐器简介](https://www.kashi.gov.cn/ksdqxzgs/c106706/202011/5acebe1c503b44cf9518e0bf1a2e23b7.shtml)
- [国立传统艺术中心典藏网 · 卡龙琴](https://collections.culture.tw/Object?RNO=MTEyMDA2MTUxMjI%3D&SYSUID=17)
- [Wende Museum · Traditional Central Asian Musical Instruments](https://wendemuseum.org/traditional-central-asian-musical-instruments-from-the-collection-of-ian-price/)
- [人民网 · 维吾尔族的民间乐器之卡龙琴和手鼓](https://sh.people.com.cn/n2/2020/0825/c134768-34250094.html)

## English summary

The Uyghur qalun is a horizontal zither used in Uyghur muqam and Dolan muqam. This model uses a flat trapezoidal mulberry-wood box, sixteen paired courses by default and an eighteen-course variant. Each string runs from the two-tier peg bank on the left, across the left nut and fixed bridge, to its own right-side tail post. A pick and a metal guxitat slide are included as playing accessories. The model expresses common structural logic across regional variants rather than copying a single museum object.
