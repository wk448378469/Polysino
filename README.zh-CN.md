# Polysino

**139 件低多边形 3D 模型，来自中国 55 个民族的器物和建筑。每一件都是一小段程序，可以随手改样子。**

**[打开在线图鉴](https://wk448378469.github.io/Polysino/zh/)** · [全部模型](docs/catalog.zh-CN.md) · [下载](https://github.com/wk448378469/Polysino/releases/latest) · [English](README.md)

[![部分模型：马头琴、蒙古包、靖西绣球、侗族鼓楼、苗族银角、哈尼族蘑菇房、铜鼓、达悟人拼板舟等](docs/media/collection.jpg)](https://wk448378469.github.io/Polysino/zh/)

侗族鼓楼可以是五重檐，也可以是十五重。蒙古包能从四片哈那加到十二片，夏天把围毡掀起来。能调的地方都跟着实物的做法和用法来，每件模型还附一份说明，写明形制依据、地区差异、礼俗和资料来源。

![在图鉴里调整鼓楼的檐层、蒙古包的大小、风雨桥的桥孔和马头琴的面板](docs/media/customize.zh.gif)

- **poly**：多民族、多传统，也是 low-poly 的 poly
- **Sino**：中国

## 特点

- **全部开源**：生成代码用 MIT 许可证，模型和文化说明用 CC BY 4.0
- **有考据**：每件模型都有一份 [`culture.md`](packages/assets/dwellings/ger/culture.md)，把资料里写明的和我们估计的分开
- **轻量**：道具不到 2000 个三角面，建筑不到 5000 个。每件模型只用一个顶点色材质，可以合并成一次绘制
- **方便进引擎**：可以导出顶点色 GLB，也可以把每个颜色变成一个命名材质，供 Unity 和 Unreal 使用
- **方便分享**：链接会保留你调好的样式，比如[这座八片哈那、掀起围毡的蒙古包](https://wk448378469.github.io/Polysino/zh/ger/?walls=8&felt=rolledUp)

## 使用模型

### 下载文件

在[在线图鉴](https://wk448378469.github.io/Polysino/zh/)里打开一件模型，调好样式，点“导出模型”。[最新发布](https://github.com/wk448378469/Polysino/releases/latest)里有全部模型和预设的 GLB 压缩包。

### 在 three.js 里

```bash
npm install polysino three
```

```js
import { createAsset } from 'polysino/morin-khuur';

const fiddle = createAsset({ headStyle: 'carved', soundboard: 'skin', bow: true });
scene.add(fiddle);
```

参数带类型，编辑器会提示可选值和范围。合并网格、分区材质和检索的用法见[包说明](packages/exporter/npm/README.md)。

网页也可以不安装，直接引用模型：

```html
<script type="importmap">
  { "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js",
    "three/": "https://cdn.jsdelivr.net/npm/three@0.187.0/"
  } }
</script>
<script type="module">
  import { createAsset } from 'https://wk448378469.github.io/Polysino/modules/ger.mjs';

  scene.add(createAsset({ walls: 6 })); // 完整例子见英文版 README
</script>
```

### 给 AI 助手用

包里带一个 MCP 服务，可以检索模型、试参数、把 GLB 存到你的电脑上：

```json
{ "mcpServers": { "polysino": { "command": "npx", "args": ["-y", "polysino"] } } }
```

不支持 MCP 的助手可以读 [`llms.txt`](https://wk448378469.github.io/Polysino/llms.txt)。

## 部分模型

| 模型 | 民族 | 可以调整 |
|---|---|---|
| [侗族鼓楼](https://wk448378469.github.io/Polysino/zh/dong-drum-tower/) | 侗族 | 檐层数、平面（四角/八角/四角变八角）、蜂窝斗拱 |
| [蒙古包](https://wk448378469.github.io/Polysino/zh/ger/) | 蒙古族 | 哈那数、围毡（放下/掀起/加厚）、天窗盖毡 |
| [马头琴](https://wk448378469.github.io/Polysino/zh/morin-khuur/) | 蒙古族 | 马头样式、面板（木/皮/彩绘）、琴弓 |
| [苗族银角](https://wk448378469.github.io/Polysino/zh/miao-silver-horns/) | 苗族 | 角宽、角高、龙纹、银扇、羽毛、银冠 |
| [壮族铜鼓](https://wk448378469.github.io/Polysino/zh/zhuang-bronze-drum/) | 壮族、侗族、苗族、水族 | 高鼓或矮鼓、青蛙和骑士 |
| [哈尼族蘑菇房](https://wk448378469.github.io/Polysino/zh/hani-mushroom-house/) | 哈尼族 | 屋顶（四面坡/两面坡/平顶）、晒粮、揭开屋顶看里面 |
| [达悟人拼板舟](https://wk448378469.github.io/Polysino/zh/tao-plank-boat/) | 高山族（达悟人） | 大小、彩绘或素船、船桨 |
| [朝鲜族长鼓](https://wk448378469.github.io/Polysino/zh/janggu/) | 朝鲜族 | 长度和直径、调音皮套的位置、鼓槌 |
| [扎木聂](https://wk448378469.github.io/Polysino/zh/tibetan-lute/) | 藏族 | 面板（山羊皮/蟒皮）、龙头或素面琴头、彩绘 |
| [满族高底鞋](https://wk448378469.github.io/Polysino/zh/manchu-platform-shoes/) | 满族 | 鞋底形状和高度、鞋面、绣花 |

[查看全部 139 件](docs/catalog.zh-CN.md)。

## 请尊重这些器物

敖包、苏力德和手持转经筒等是神圣物品，请不要把它们做成可破坏的道具、战利品或笑料。有些器物有使用上的礼俗，例如套马杆不可跨越，鄂尔多斯头饰只给已婚妇女佩戴。图鉴里每件器物旁边都能看到这些提示。

## 参与开发

需要 Node 22 以上和 pnpm。

```bash
pnpm install
pnpm dev             # 打开图鉴，地址 http://localhost:5173
pnpm test            # 检查每件模型：几何、三角面预算、参数、说明
pnpm export:glb      # 全部 GLB 导出到 dist/glb（--zones 分区材质，--merge 合并网格，--only <id> 单件）
pnpm build:npm       # npm 包和 MCP 服务，输出到 dist/npm
```

```
packages/
  core/       几何工具、上色、参数、合并网格
  assets/     每件模型一个文件夹：<类别>/<id>/{index.ts, culture.md, refs/}
  viewer/     在线图鉴（Vite + three.js）
  exporter/   导出 GLB、模块、npm 包和发布压缩包
  mcp/        MCP 服务
docs/         目录、调研、建模规则和路线图
```

`createAsset(params)` 对同样的参数总是生成同样的几何。参数只有四种：`color`、`choice`、`toggle`、`range`。单位为米，Y 轴向上，原点在底部中心，正面朝 +Z。

## 参与贡献

文化上的更正和代码一样重要。如果发现某件器物说错了或者漏了什么，请[告诉我们](https://github.com/wk448378469/Polysino/issues/new?template=correction.yml)，尤其欢迎本民族的朋友。也可以[推荐一件器物](https://github.com/wk448378469/Polysino/issues/new?template=object.yml)，或者直接提交 PR。部分说明里还有标着“待核实”的条目，很适合从这里入手。

## 许可证

代码用 [MIT](LICENSE)。模型和文化说明用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh-hans)，使用时请署名“Polysino”并附链接。参考照片和字体保留各自的许可证，详见 [NOTICE.md](NOTICE.md)。
