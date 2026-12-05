# Polysino

**中国各民族器物与物质文化遗产的参数化低多边形 3D 模型库。** [English](README.en.md)

Polysino 里的每个模型都是**一段程序，而不是一个固定的网格**：一个 three.js ES 模块，根据带类型的参数（颜色、形制、地区、季节、状态……）重新生成几何体。同一把马头琴，可以是写实马头或简约马头、蒙皮或木面板、带弓或不带弓。

- **poly**：多民族、多传统，也是 low-poly 的 poly
- **Sino**：中国

第一批内容是蒙古族器物：马头琴、蒙古包、勒勒车、敖包、苏力德、蒙古袍、草原地形。之后会扩展到其他民族。

## 特点

- **代码和模型都开源**：生成代码用 MIT 许可证，导出的模型用 CC BY 4.0
- **有文化考据**：每个模型都附一份 `culture.md`，写明形制依据、地区差异、使用礼俗和资料来源
- **统一的低多边形风格**：flat shading、顶点色、每个模型一个材质，可以合并成 1 次 draw call
- **方便进游戏引擎**：可以导出 GLB；另有「分区材质」导出模式，把每个颜色区变成一个命名材质，供 Unity / Unreal 使用

## 当前资产

第一批是蒙古族的 8 个资产，加 1 个场景。所有带 `season` 参数的资产共用同一套季节取值，一个全局开关就能让整个场景一起变化。

| 模型 | 类别 | 主要参数 |
|---|---|---|
| 马头琴 morin khuur | 乐器 | 全长、琴箱收分、马头样式、面板（木/皮）、装饰、琴弓 |
| 蒙古包 ger | 居所 | 哈那数（4–12）、季节、天窗盖毡、烟囱、装饰带 |
| 勒勒车 lele cart | 交通 | 车型（敞车/篷车/水车）、载物、车轮直径、辐条数 |
| 蒙古马 Mongolian horse | 动物 | 肩高、季节（冬毛）、鞍具、银饰；毛色预设用蒙古语名称 |
| 敖包 ovoo | 宗教礼俗（神圣） | 层数、树枝束/木杆、哈达数、经幡绳、季节 |
| 苏力德 sülde | 宗教礼俗（神圣） | 高度、三叉/单矛、石座、哈达；黑/白苏力德预设 |
| 蒙古袍 deel | 服饰 | 季节（单袍/夹袍/皮袍）、蒙古靴 |
| 草原地形块 steppe | 地形 | 边长、精度、起伏、地貌尺度、种子、地块坐标（可无缝拼接）、季节 |
| **场景：草原营地** | kit | 蒙古包、勒勒车、马群、苏力德、远处的敖包，由全局季节统一驱动 |

标为「神圣」的资产（敖包、苏力德）带有使用礼俗说明：请不要把它们设计成可破坏、可拾取或用于嘲讽的道具。

## 快速开始

需要 Node 22+ 和 pnpm。

```bash
pnpm install
pnpm dev          # 打开浏览器预览，拖动参数，导出 GLB
pnpm test         # 资产约定测试（确定性、三角面预算、参数 schema……）
pnpm export:glb   # 批量导出 GLB 到 dist/glb（--zones 分区材质，--merge 合并网格）
pnpm build:mjs    # 打包成独立的 .mjs 模块 + {id}-params.json 到 dist/modules
```

在自己的 three.js 项目里使用：

```js
import { createAsset } from './morin-khuur.mjs';

const khuur = createAsset({ headStyle: 'carved', soundboard: 'skin', bow: true });
scene.add(khuur);
```

## 资产约定

- `createAsset(params) => THREE.Group`，是纯函数：相同参数一定得到相同几何；`createAsset()` 不传参数时得到默认模型
- 参数类型只有 4 种：`color | choice | toggle | range`，每个参数都有中英文的 `label` 和 `describe`
- 单位为米，Y 轴向上，原点在模型底部中心，正面朝 +Z
- 部件按语义命名（`soundbox`、`horse_head`、`strings`……）
- 三角面预算：道具 < 2k，建筑 < 5k，地形块 < 20k

## 目录结构

```
packages/
  core/       共用工具：几何辅助、上色、参数校验、合并网格、分区材质
  assets/     资产，按类别组织：instruments/morin-khuur/{index.ts, culture.md}
  viewer/     Vite + three.js 预览网站
  exporter/   批量导出 GLB、打包 .mjs
docs/         调研与路线图
```

## 参与贡献

欢迎各民族的朋友参与建模、补充考据、指出错误。文化方面的修正和模型代码一样重要。

## 许可证

- 代码：MIT
- 生成的模型和文化说明文本：CC BY 4.0
