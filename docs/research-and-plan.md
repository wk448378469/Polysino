# Polysino 调研与计划

> 目标：做一个开源的参数化低多边形 3D 模型库，把**中国各少数民族的器物和物质文化遗产**模型化。蒙古族是第一个，不是全部。
>
> 由此带来的设计约束：资产按**类别**组织（乐器 / 居所 / 交通 / 服饰 / 饮食器具 / 宗教礼俗 / 生产工具 / 建筑 …），民族作为**多值标签**（`ethnicGroups: ['mongol', 'daur']`），因为很多器物是几个民族共有的，地区变体用参数表达。
> 日期：2026-12-04

## 1. 对标项目：Polyfork 调研

来源：polyfork.dev、github.com/lucas-martinic/polyfork-catalog、AppSumo 等公开页面（数字以官网为准，各页面不一致）。

| 方面 | Polyfork 的做法 | 对我们的启示 |
|---|---|---|
| 资产本质 | 每个模型是一段 ES 模块程序，`createAsset(params)` 返回 `THREE.Group`，不是固定网格 | 照搬：**模型 = 代码 + 参数 schema** |
| 参数 | 带类型的 "knobs"：配色、比例、部件数量、状态等，拖动实时重建 | 加入文化维度的参数：季节、地区流派、节庆/日常、新旧程度 |
| 风格 | flat-shaded、顶点色、单材质、每模型 1 次 draw call | 统一低多边形风格，移动端友好 |
| 分发 | CDN 上的 `.mjs` + `.glb`；网页编辑器导出 GLB/FBX/USDZ/OBJ | 先做 `.mjs` + GLB，其他格式后补 |
| 组织 | 单资产 + 主题 kit（39 个），程序化地形可无缝拼接 | 以「蒙古草原 kit」为第一个 kit |
| AI 接入 | MCP 端点、REST API（搜索/变体/kit）、`llms.txt` | 一开始就做好元数据，后期 MCP 成本很低 |
| 开源程度 | **只有模型（GLB）以 CC BY 4.0 开放；生成代码要注册账号才能下载，并非完全开源** | 差异化点：**生成代码本身完全开源** |
| 商业 | 免费层 + 付费 HD/PBR 版本 | 可参考：社区版免费，未来可做高精度/定制服务 |

### 1.1 一手资料补充（2026-12-04 读了 polyfork.dev/llms.txt 和 catalog 仓库）

- **模块导出**：`createAsset(params?)`（同时也是默认导出）、`params`（参数 schema）、`presets`（配色方案名 → 参数值）、`rig`（可动部件 `{name:{axis,range}}`）、`detach`（可拆卸部件）、`night`（夜间发光区域）、`decals`（可贴 logo 的区域）。不传参数调用 `createAsset()` 时，必须**得到和发布版完全一样的模型**。
- **参数 schema**（`/cdn/{id}-params.json`）：`type` 只有 4 种：`color | choice | toggle | range`。每个参数都有 `default`、`label`、`describe`（一句自然语言说明，写给 AI 看的）和 `affects: "geometry"`（标明哪些参数会改变几何、哪些只改颜色）。另外有一个 `colorway` 选项，可以一键切换整套配色。示例见 `chinese-octagonal-pagoda-e8d7aa`：层数 3/5/7、收分、翼角起翘、檐角风铃。
- **颜色区**：每个 color 参数就是一个「颜色区」。导出 FBX/USD 时，会把顶点色转换成**按颜色区命名的材质**。原因是 Unity/Unreal 不读 GLB 里的顶点色，自己转换的话模型会变成一片白，这点必须照做。
- **Kit = 一个场景**，不只是一堆模型：`LAYOUT.json`（每个摆放位置的部件 key、坐标、旋转、参数）、地形程序、光照预设（`stage.mjs`：noon/golden/dusk/night…）、`merge.mjs`（把整个场景合并成一次 draw call）。全局参数（比如 `season`）可以传给整个 kit。
- **人物**：所有人物共用一套 Mixamo 命名的骨骼（31 根骨），动画用 Quaternius Universal Animation Library（**CC0，我们也能直接用**）。492 个人物里，有 207 个是用一个「人物引擎」从配置生成的（年龄、体型、表情、14 个服装槽位）。这个引擎没有公开。
- **物理和元数据**：`mass_kg`、凸包碰撞体、`origin_y`、尺寸，与 NVIDIA SimReady 字段兼容。
- **AI 接入**：MCP 工具有 search_assets / get_asset / find_matching / get_variant / list_kits / report_need 等；还有一个面向「搭场景」的精简入口 `/mcp/world`；`get_variant?want=` 能把自然语言映射成参数。
- **catalog 仓库**只是索引（catalog.json、kit 的 md 文件和封面，共 9MB），**不包含任何生成代码**。
- **许可证**：`.mjs` 源码用的是 Polyfork 自有许可证，不是开源许可，**禁止拿来复刻他们的流水线做成商业产品**。所以我们只借鉴公开文档里的**设计思路**，代码全部自己写，不复制、不改写他们的 `.mjs`。
- **蒙古内容是空白**：yurt、mongolian、morin khuur、nomad 全部搜不到，只有一个 steppe-pony（草原小马）。汉族园林有一个系列（八角塔、牌坊、六角亭、太湖石、冰裂纹铺地等）。所以**少数民族方向在他们那里完全空白**。

**我们的差异化**：① 代码 + 模型全开源；② 聚焦中国各民族文化，有文化考据（每个模型附来源、名称的蒙/汉/英三语、文化说明）；③ 由本民族成员主导，更真实。

## 2. 蒙古族首批候选清单

按「辨识度 × 建模难度 × 参数化空间」排序。

### 第一优先级（MVP，6–8 个）
| 模型 | 蒙古语 | 可调参数举例 |
|---|---|---|
| 马头琴 | ᠮᠣᠷᠢᠨ ᠬᠤᠭᠤᠷ / morin khuur | 琴箱梯形比例、马头样式（写实/抽象）、木色、琴弦数(2)、是否带弓、雕花开关 |
| 蒙古包 | ger / гэр | 哈那（墙架）数量 4–12、门的朝向与颜色、顶毡开合（季节：夏掀起/冬加厚）、外罩花纹、烟囱 |
| 勒勒车 | хасаг тэрэг | 车轮辐条数、篷车/敞车、载物（水桶/毡包） |
| 蒙古马 + 马鞍 | морь / эмээл | 毛色、鬃毛长度、马鞍银饰、季节毛长 |
| 敖包 | овоо | 石堆层数、哈达颜色、经幡数量、苏力德杆 |
| 苏力德 | сүлд | 黑/白苏力德、缨子颜色、三叉/单叉 |
| 蒙古袍（人物） | дээл | 季节（单/夹/皮袍）、颜色、腰带颜色、帽子样式、地区（喀尔喀/布里亚特/鄂尔多斯等，需考据） |
| 草原地形块 | — | 起伏、草色（季节：春绿/秋黄/冬雪）、可无缝拼接 |

### 第二批
- 器物：银碗、奶茶壶（铜壶）、木碗、马奶桶/搅拌器、火撑子（灶）、箱柜（彩绘木箱）、套马杆、弓箭、蒙古靴、摔跤服（召德格）、鼻烟壶
- 乐器：四胡、托布秀尔、雅托噶（蒙古筝）、潮尔、口簧
- 场景：那达慕场地（赛马、摔跤、射箭）、驼队（双峰驼）、羊群/牛/牦牛、勒勒车队
- 建筑：寺庙（藏式/汉藏结合）、蒙古包营地 kit

### 之后扩展到其他民族
藏族（帐篷、转经筒、唐卡框）、维吾尔族（都塔尔、热瓦普、馕坑）、苗族（银饰、吊脚楼）、汉族（四合院、灯笼、古琴）……每个民族一个 kit，最好由该民族的贡献者主导或审核。

## 3. 文化与合规要点

- **考据**：每个模型都要有 `culture.md`（来源、地区差异、禁忌）。比如：蒙古包门的朝向（传统上朝南或东南）、敖包要顺时针绕行、苏力德是神圣的象征，在游戏里的用法要谨慎（不要做成可破坏的道具），这些都写进使用说明。
- **地区差异**：内蒙古各盟与蒙古国（喀尔喀）、卫拉特、布里亚特之间差异很大，用参数 `region` 来体现，不要只做一个笼统的「标准版」。
- **知识产权**：只参考传统形制，不复刻某位工匠或博物馆的具体作品；参考照片使用自拍的或开放授权的（Wikimedia Commons），并记录来源。
- **非遗背景**：蒙古族长调民歌、马头琴音乐都是 UNESCO 非物质文化遗产，可以作为项目叙事。
- **许可证**：代码用 MIT（或 Apache-2.0），模型/导出物用 CC BY 4.0，和 Polyfork 生态兼容，方便传播。

## 4. 技术方案

```
packages/
  core/          # 共用工具：低多边形几何辅助、顶点色调色板、参数 schema 校验、合并为单 mesh
  assets/
    mongolian/
      morin-khuur/
        index.js        # export const meta, params; export function createAsset(params)
        culture.md      # 文化考据
        thumb.png
  viewer/        # Vite + three.js 网页：浏览、拖动参数、导出 GLB
  exporter/      # Node 脚本：批量生成 GLB（three/examples GLTFExporter + headless）
  mcp/           # MCP server：search_assets / get_asset / create_variant / export_glb
```

**资产约定（参考 Polyfork）**
- `createAsset(params) => THREE.Group`，纯函数，相同参数 → 相同几何（需要随机时用带 seed 的 PRNG）
- `params` schema（与 Polyfork 的形状兼容）：`{ type: 'color'|'choice'|'toggle'|'range', default, min?, max?, step?, options?, affects?: 'geometry', label: {zh, mn, en}, describe: {zh, en} }`，另外导出 `presets`（配色方案），以及可选的 `rig` 和 `night`
- 单位为米，Y 轴向上，原点在底部中心，正面朝 +Z
- 顶点色 + `MeshStandardMaterial({ vertexColors: true, flatShading: true })`，单材质
- 部件命名有语义（`soundbox`、`horse_head`、`strings`），方便动画和替换
- 三角面预算：道具 < 2k，建筑 < 5k，地形块 < 20k

**导出**：GLB 用 three.js `GLTFExporter`；FBX/USD 先用 Blender 命令行转换（`blender -b --python convert.py`），不必自己实现。

## 5. 路线图

| 阶段 | 时间（参考） | 交付 |
|---|---|---|
| M0 骨架 | 第 1 周 | monorepo、core 工具、资产约定、viewer 能加载一个资产并出现参数面板 |
| M1 马头琴 | 第 2 周 | 第一个完整资产 + culture.md + GLB 导出；用它验证整套流程 |
| M2 草原 kit | 第 3–6 周 | MVP 的 8 个资产，季节参数打通（一个全局 `season` 能同时驱动地形、蒙古包、服饰） |
| M3 发布 | 第 7 周 | GitHub 开源、在线 viewer（GitHub Pages）、README 中英双语、npm 包 |
| M4 AI 接入 | 第 8 周 | MCP server + `llms.txt`，让 Claude/Cursor 能「放一个冬季的蒙古包营地」 |
| M5 社区 | 之后 | 贡献指南、资产模板、其他民族 kit，邀请各民族贡献者 |

## 6. 已定 / 待定

- ✅ 语言：TypeScript，发布时编译成 `.mjs`
- ✅ 建模方式：**纯代码程序化**。低多边形风格对曲面的要求很低，用 three.js 的 `Shape` + `ExtrudeGeometry`（剪影挤出，适合马头琴的马头、琴箱）、`LatheGeometry`（车削，适合碗、壶、苏力德杆头）、加噪声的低细分网格（适合地形、毡面），就能覆盖绝大多数器物。只有动物这类高度有机的造型，才考虑「Blender 基础网格 + 代码改参数」。这条先用马头琴验证。
- ✅ 人物：MVP 不做。以后如果做，就沿用 Polyfork 的思路：共用 Mixamo 命名骨骼 + CC0 动画 + 服装槽位配置引擎（引擎自己写）
- ✅ 动机（按优先级）：① 学习，深入了解各民族的物质文化；② 为开源世界做贡献；③ 能挣钱更好，但不指望。**因此**：每个模型的 `culture.md` 认真写；运维要尽量为零（纯静态站、本地 MCP），不为变现提前做复杂设计。对外不强调作者个人背景，项目只讲文化本身
- ✅ 语言：仓库文档、网站界面、参数标签都只做**中文 + 英文**。器物在本民族语言里的名字（例如蒙古语 morin khuur），作为 `meta.nativeName` 的可选字段和 culture.md 里的内容保留，不进 UI 的多语言体系
- ✅ 仓库：单一 monorepo，GitHub public
- ✅ 许可证：代码 MIT，模型导出物和文化文本 CC BY 4.0
- ✅ 网站：kaizephyr.top 已备案，用子域名，托管在国内（对象存储 + CDN，或自有服务器）；可以另开一个 GitHub Pages 镜像给海外用户
- ✅ 项目名：**Polysino**（GitHub 仓库、npm 包、网站都用这个名字，本地目录名无所谓）。poly 一语双关，既是「多」（多民族、多传统），也是 low-poly 的 poly；Sino 是英语里表示「中国」的词根。目标受众：**主要面向外国人，展示中国的多民族、多传统**。仓库 `README.md` 用中文（主），另附英文版 `README.en.md`；GitHub 仓库简介（description）保留英文
- 📝 README / 网站「关于」页可以用的故事：Cathay（西方对中国的古称）、俄语 Китай，都来自契丹（Khitan）这个北方民族
- ✅ 范围收窄（2026-12-05）：只做**器物与物质文化遗产**。
  - 删掉草原地形块：与民族、非遗无关。
  - 删掉蒙古马：辨识度低，纯代码做动物的质量也不够；马文化改由马鞍、套马杆等器物来体现。
  - 删掉蒙古袍：单独的衣服应用面窄，等以后有人物系统再作为换装部件做；饰品（银饰、鼻烟壶、蒙古刀、头饰等）属于器物，照做。
  - 去掉全局 `season` 和场景 kit：季节主要只是换颜色和加雪，价值低。真实的习俗状态改成按习俗命名的单个资产参数，例如蒙古包的 `felt`（放下 / 夏季掀起 / 冬季加厚）。
  - 现有资产：马头琴、蒙古包、勒勒车、敖包、苏力德。下一批候选：马鞍、铜奶茶壶、银碗/木碗、彩绘木箱、火撑子、鼻烟壶、蒙古刀、托布秀尔。
