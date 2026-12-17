# Urban Building Dashboard · 城市楼宇三维大屏

以武汉光谷为产业背景，使用 Vue 3、Three.js 与 Blender MCP 制作的三维空间展示：城市区域 → 示范园区 → A1 科创大厦。

**[在线体验 →](https://urban-building-dashboard.pages.dev/)** · [本地运行](#本地运行) · [项目结构](#项目结构) · [技术参考](#技术参考)

> 园区、建筑、坐标与经营指标均为演示设定；城市区域为概念示意，不是测绘成果或真实运营数据。

## 设计效果图

以下为已确认的 **AI 设计终稿与视觉目标**。当前实时页面的写实程度仍有差异，实际运行画面在下一节单独展示；详见 [实现状态](docs/implementation-status.md)。

![园区总览 · AI 设计终稿](design/final/campus.png)

<details>
<summary>查看区域总览与重点楼宇的 AI 设计终稿</summary>

| 区域总览 · 设计目标 | 重点楼宇 · 设计目标 |
| --- | --- |
| ![区域总览 AI 设计终稿](design/final/city.png) | ![重点楼宇 AI 设计终稿](design/final/building.png) |

三张唯一有效终稿及确认记录见 [design/final](design/final/README.md)。

</details>

## 实际运行效果

以下图片均来自当前代码在真实浏览器中的运行页面，使用同一演示规划。点击图片可查看完整画面。

| 区域总览 | 园区总览 | 重点楼宇 |
| --- | --- | --- |
| [![区域总览实际运行画面](docs/images/city.jpg)](docs/images/city.jpg) | [![园区总览实际运行画面](docs/images/campus.jpg)](docs/images/campus.jpg) | [![重点楼宇实际运行画面](docs/images/building.jpg)](docs/images/building.jpg) |
| 区域边界、路网水系与园区入口 | 楼宇分布、产业构成与经营摘要 | A1 建筑细节与空间利用 |

### 加载与对象联动

| 资源准备 | 楼宇选择 |
| --- | --- |
| [![实际资源加载界面](docs/images/loading.jpg)](docs/images/loading.jpg) | [![C1 浮卡与经营摘要同步](docs/images/interaction.jpg)](docs/images/interaction.jpg) |
| 建筑线稿动效、真实下载量与三阶段反馈 | 同一楼宇身份同步浮卡、摘要与指标 |

加载截图通过本地限速的真实资源请求采集。下载完成后继续构建空间，首帧画面就绪再淡出；失败时提供重试入口。园区摘要中的 A1 缩略图展示完整楼顶与裙房。

## 交互体验

- **城市区域**：连续城市环境、湖泊、道路和带柔光的区域边界；产业楼宇与配套服务可点击查看。
- **示范园区**：八栋楼宇、喷泉、廊架、座椅、行人与混合树种；六项产业构成横向柱状图。
- **楼宇选择**：浮卡与左侧摘要同步面积、出租率和入驻企业；选择其他楼宇保持相机，A1 可进入近景。
- **空间切换**：城市入场描边、城市到园区的连续镜头、楼宇近景与返回；支持旋转、缩放、复位和巡览。
- **资源加载**：轻量建筑线稿动效；按真实字节显示下载进度，区分资源载入、空间构建与首帧准备，支持失败恢复和减弱动效。
- **动态细节**：黑白红灰轿车、SUV、货车沿道路行驶；喷泉水流持续运动；信息卡按对象位置避让。
- **数据状态**：同一规划源驱动模型身份与指标，演示和无数据状态分别呈现。

## 本地运行

Node.js 20.20.2、npm 10.8.2；依赖由根目录 `package-lock.json` 锁定。

```sh
git clone https://github.com/Xxcool/urban-building-dashboard.git
cd urban-building-dashboard
npm ci
npm run dev
```

打开终端显示的 HTTP 地址。模型和贴图随源码提供，运行网页无需安装 Blender 或配置 API 密钥。

```sh
npm test
npm run format:check
npm run build
npm run preview -- --port 4175
```

## Blender MCP 与烘焙

`planning/project.json` 是工程参数和演示数据的唯一来源。三维制作使用真实 Blender MCP，保留打包 `.blend` 工程、MCP 操作记录和导出清单。

- 园区：地面颜色与静态光照烘焙；A1、裙房及静态设施的 UV2 AO 和间接光。
- 城市：静态地表 AO、湖岸和地表色调；树冠共用透明材质图集。
- 车辆、人物和喷泉保持实时运动。园区总览与 A1 近景分配不同渲染细节。
- 实际 GLB 约为园区 **18.6 MB**、城市 **24.2 MB**，按层级加载；园区和楼宇共用同一模型。

日常前端开发直接使用仓库内的现有资产，无需重复执行目录迁移脚本。`scripts/migrate_asset_paths.py --previous-planning <旧规划文件>` 仅用于本次 `app/public` 到 `public` 的一次性迁移，拒绝模型或业务规划变化。

加载已保存工程、通过 MCP 再导出与独立目录重建的方法见 [制作与复验记录](docs/restoration-v27.md)。历史操作记录表达各次修改上下文，不应对任意当前场景直接重放。

## 项目结构

```text
src/App.vue           Vue 单文件根组件与三层展示协调
src/components/       图标、经营摘要等界面组件
src/scenes/           Three.js 容器、入场与场景运动
src/composables/      Vue 组合式逻辑
src/data/             同一规划快照与数值口径
src/utils/            浮卡布局等纯计算工具
src/styles/           展示样式
public/assets/        网页运行模型、贴图与派生配置
tests/                前端契约测试
planning/             统一规划源
assets/               打包 Blender 工程、材质、MCP 操作和导出清单
design/final/         唯一有效的三场景设计终稿
docs/images/          README 使用的实际网页截图
docs/                 当前规格、实现说明与历史记录
scripts/              配置派生、MCP 通信、核对及重建工具
checks/               实际对照、交互、性能与重建证据
```

前端直接在仓库根目录开发和构建，使用 Vue 3 单文件组件与 Vite 的 Vue 插件。编辑器建议安装 Vue - Official 扩展；格式化使用 `npm run format`。

线上站点使用 Cloudflare Pages。自动部署由 `.github/workflows/deploy.yml` 驱动，推送到 `main` 后构建并发布，构建命令为 `npx vite build`，输出目录为 `dist`。工作流需要仓库 Secrets `CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID`。也可手动触发 workflow_dispatch。

## 验证

包含前端契约测试、道路避水与景观净空检查、模型对象和楼层绑定检查、实际浏览器交互与重复切层检查，以及独立目录通过 MCP 重导两份工程并重建网页。

[当前实现状态](docs/implementation-status.md) · [逐项修正与验证](docs/restoration-v27.md) · [终稿与实际对照](checks/v27-comparison.html)

当前为演示项目；目标展厅硬件、长时运行、完整跨浏览器矩阵与真实接口接入未验证。依赖与第三方声明见 [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt)。

---

## 技术参考

> 以下为项目代码结构、模块职责、关键函数与依赖关系的完整技术说明。

### 目录

1. [技术栈与依赖](#技术栈与依赖)
2. [核心架构](#核心架构)
3. [规划源：project.json](#规划源projectjson)
4. [启动流程](#启动流程)
5. [Vue 组件层](#vue-组件层)
6. [Three.js 场景层](#threejs-场景层)
7. [工具模块](#工具模块)
8. [数据层](#数据层)
9. [坐标系统](#坐标系统)
10. [渲染管线](#渲染管线)
11. [模型资产与校验](#模型资产与校验)
12. [Python 构建脚本](#python-构建脚本)
13. [扩展与维护指南](#扩展与维护指南)

### 技术栈与依赖

#### 核心运行时依赖

| 包名 | 版本 | 用途 |
|---|---|---|
| `vue` | 3.5.44 | UI 框架，使用 Composition API (`<script setup>`) |
| `three` | 0.186.1 | WebGL 三维引擎 |

#### Three.js 关键子模块

| 模块 | 用途 |
|---|---|
| `GLTFLoader` | 加载 `.glb` 模型 |
| `OrbitControls` | 相机轨道控制（旋转/缩放） |
| `EffectComposer` + RenderPass | 后处理管线框架 |
| `GTAOPass` | 屏幕空间环境光遮蔽 |
| `UnrealBloomPass` | 辉光泛光（城市边界） |
| `SMAAPass` | 抗锯齿 |
| `OutputPass` | 色调映射输出 |
| `PMREMGenerator` | 环境贴图预过滤 |
| `CubeCamera` | 环境探针（玻璃反射） |

#### 开发依赖

| 包名 | 版本 | 用途 |
|---|---|---|
| `vite` | 8.3.4 | 构建工具 |
| `@vitejs/plugin-vue` | 6.0.10 | Vue 单文件组件编译 |
| `prettier` | 3.9.10 | 代码格式化 |

#### Python 工具链

| 模块 | 用途 |
|---|---|
| Blender MCP Client | 与 Blender 通信执行建模/烘焙/导出 |
| `build_scene.py` / `build_city.py` | 从 `project.json` 生成几何 |
| `prepare_runtime.py` | 派生 `runtime.json` 并校验规划版本 |

### 核心架构

#### 整体分层

```
┌─────────────────────────────────────────────────────────┐
│                     用户交互层                            │
│         键盘事件 / 全屏 / 设置面板 / 层级切换            │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                     App.vue (协调层)                      │
│   - 管理 level / selected / mode 状态                     │
│   - 编排城市入场 / 城市→园区过渡时间线                     │
│   - 协调 CityView 和 SceneView 的显隐与接力               │
│   - 派生经营快照 snapshot(config, mode)                   │
└───────┬──────────────────────┬───────────────────────────┘
        │                      │
┌───────▼───────────┐ ┌───────▼───────────────────────────┐
│    CityView.vue     │ │        SceneView.vue               │
│  (城市区域 LOD)     │ │   (园区 + 楼宇 共用 GLB)          │
│                     │ │                                   │
│  Three.js 渲染      │ │  Three.js 渲染                    │
│  - 路网/水系/楼宇   │ │  - 园区 8 栋楼宇                   │
│  - 辉光后处理       │ │  - 喷泉/车辆/廊架                  │
│  - POI 标签         │ │  - 玻璃折射/环境探针               │
│  - 入场动画         │ │  - 拾取/轮廓/标签                  │
└────────────────────┘ └───────────────────────────────────┘
        │                      │
┌───────▼──────────────────────▼───────────────────────────┐
│                  Three.js 运行时层                         │
│  WebGLRenderer / Scene / Camera / OrbitControls          │
│  EffectComposer + PostProcessing Passes                  │
│  GLTFLoader → 场景图 Traverse                            │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│                     数据与配置层                           │
│   planning/project.json ──► scripts/prepare_runtime.py    │
│                            │                              │
│                            ▼                              │
│                   public/assets/runtime.json              │
│                   (Vue App 通过 fetch 加载)                │
└─────────────────────────────────────────────────────────┘
```

#### 设计原则

1. **单一事实源**：`planning/project.json` 是模型、配置、指标的唯一来源
2. **规划驱动运行时**：前端从 `project.json` 派生 `runtime.json`
3. **不伪造默认数据**：配置缺失时明确报错，不显示占位数据
4. **设计约束优先**：视觉终稿锁定后，实现必须按终稿逐层对齐

#### 状态模型

```javascript
// App.vue 中的核心状态
level: ref('city')          // 当前层级：'city' | 'campus' | 'building'
selected: ref('A1')         // 当前选中楼宇 ID
mode: ref('demo')           // 数据模式：'demo' | 'no-data'
journey: ref(null)          // 城市→园区过渡状态（null 或 { phase: ... }）
tour: ref(false)            // 自动巡览开关
campusReady: ref(false)     // 园区 GLB 加载完成
sceneLevel: ref('campus')   // SceneView 实际渲染层级
```

#### 数据流

```
planning/project.json
        │
        ▼ scripts/prepare_runtime.py
public/assets/runtime.json  ──►  main.js fetch()
                                     │
                                     ▼
                            App.vue props.config
                                     │
                          ┌──────────┼──────────┐
                          ▼          ▼          ▼
                   CityView    SceneView    DashboardSidebar
                   (config)     (config)     (config + data)
                                     │
                                     ▼
                          snapshot(config, mode)
                                     │
                          byBuilding / campus / industryComposition
```

### 规划源：project.json

`planning/project.json` 是整个项目的唯一事实源。

#### 顶层字段

| 字段 | 类型 | 说明 |
|---|---|---|
| `schemaVersion` | number | 规划格式版本 |
| `project` | object | 项目元数据（标题、用途、视口尺寸） |
| `levels` | array | 三层展示的定义 |
| `demoDesign` | object | 演示数据与设计假设（楼宇指标、产业构成、布局） |
| `design` | object | 设计参数（布局比例、色板、字体、相机入场时间线） |
| `production` | object | **核心制作规格**（几何、相机、渲染、资产路径） |
| `selectedVisual` | object | 设计终稿引用（路径 + SHA256） |
| `decisions` | array | 用户确认记录 |
| `exclusions` | array | 明确不做的功能 |

#### production 子模块

```
production/
├── version                    "v27-final-polish"
├── coordinateSystem           Blender ↔ Three 坐标映射规则
├── geometryById/              每栋楼宇的几何参数
│   ├── A1/                    退台裙房 + 矩形塔楼（重点楼宇）
│   ├── B1~B2/                 塔楼
│   └── A2~C3/                 低层研发办公楼
├── site/                      园区场地（尺寸、树量、道路宽度）
├── cameras/
│   ├── campus/                园区总览相机
│   └── building/              A1 近景相机
├── render/                    渲染参数（光照、阴影、AO、天空）
├── assets/                    GLB 路径
├── materialInputs/            树叶图集、幕墙贴图
├── traffic/                   示范交通（车队规格、速度、路线规格）
├── city/                      城市区域完整规格
│   ├── camera                 城市相机
│   ├── outline                区域边界坐标（像素）
│   ├── poi                    POI 锚点
│   ├── buildings              城市楼群生成参数
│   ├── boundary/              区域边界辉光层参数
│   └── restorationV27/        城市景观/树冠细节
└── campusEntry/               城市→园区过渡时间线（关键帧范围）
```

### 启动流程

#### main.js

```javascript
// 1. fetch runtime.json（由 project.json 派生）
const config = await fetch('./assets/runtime.json').then(r => r.json())

// 2. 创建 Vue App，传入 config 作为 prop
createApp(App, { config }).mount('#app')

// 3. 失败处理：显示错误文本，不伪造默认数据
```

#### 场景加载链路

```
用户点击导航 / 园区 POI
        │
        ▼
  showLevel() / beginEntry()
        │
        ▼
  campusEntryFrame() 计算时间线帧
        │
        ▼
  campusEntryCameras() 计算城市/园区双相机位姿
        │
        ▼
  cityView.applyCampusEntry(cameras.city, frame)
  campusView.applyCampusEntry(cameras.campus, frame)
        │
        ▼
  过渡完成 → commitLevel('campus')
```

### Vue 组件层

#### App.vue — 应用根组件

**文件**: `src/App.vue`（418 行）

**职责**: 三层展示的协调中心，管理全局状态和过渡时间线。

**核心函数**:

| 函数 | 说明 |
|---|---|
| `commitLevel(next)` | 切换层级，更新 level/selected/sceneLevel |
| `showLevel(next)` | 层级切换入口，判断是否需要触发过渡动画 |
| `beginEntry()` | 启动城市→园区过渡时间线（requestAnimationFrame 驱动） |
| `clearEntry()` | 清理过渡状态，恢复相机控制 |
| `interruptEntry()` | 用户打断过渡 |
| `failEntry()` | 园区加载失败，回退到 city |

**关键事件监听**:

| 事件 | 处理 |
|---|---|
| `Escape` | building → campus → city 逐级返回 |
| `Home` | 复位视角 |

#### CityView.vue — 城市区域场景

**文件**: `src/scenes/CityView.vue`（952 行）

**Props**: `config`, `active`, `resetTick`, `tour`, `replayTick`, `data`

**Emits**: `enter`, `stats`, `status`, `entrance`, `interrupt`

**职责**:
- 加载 `city.glb`（约 24MB）
- 渲染区域边界、路网、水系、城市楼群
- 城市入场动画（边界描边 + 材质渐显 + 园区脉冲环）
- POI 标签交互
- 辉光 + AO 后处理

**暴露方法**:

| 方法 | 说明 |
|---|---|
| `beginCampusEntry()` | 开始城市→园区过渡前的准备 |
| `applyCampusEntry(pose, frame)` | 应用过渡时间线帧 |
| `finishCampusEntry({restore})` | 完成或取消过渡 |

#### SceneView.vue — 园区与楼宇场景

**文件**: `src/scenes/SceneView.vue`（883 行）

**Props**: `active`, `config`, `level`, `selected`, `buildingData`, `mode`, `resetTick`, `tour`, `loadingTarget`

**Emits**: `select`, `focus`, `stats`, `status`, `ready`, `interrupt`

**职责**:
- 加载 `campus.glb`（约 18.6MB），园区和楼宇共用同一模型
- 根据 `level` 切换相机：`campus` → 园区总览，`building` → A1 近景
- 楼宇拾取、轮廓线框、标签锚定
- 示范交通（3 种车型 InstancedMesh）
- 园区水景/喷泉动态
- 玻璃环境探针反射 + A1 近景折射
- 烘焙间接光贴图应用

**暴露方法**:

| 方法 | 说明 |
|---|---|
| `applyCampusEntry(pose, frame)` | 应用过渡帧（锁定相机、隐藏控件） |
| `finishCampusEntry()` | 恢复控件 |

**关键内部 Map**:

```javascript
roots: Map<string, THREE.Object3D>       // 业务根节点（GLB userData.objectId）
anchors: Map<string, THREE.Object3D>     // 标签锚点（GLB anchor_* 命名）
highlights: Map<string, THREE.Group>     // 轮廓高亮组
trafficMeshes: THREE.InstancedMesh[]     // 示范交通实例
```

#### DashboardSidebar.vue — 数据摘要面板

**文件**: `src/components/DashboardSidebar.vue`（261 行）

**职责**: 左侧固定面板，根据 `level` 显示不同内容：

| 层级 | 显示内容 |
|---|---|
| `city` | 品牌标题 + 产业方向标签 + 园区卡片 + 进入园区按钮 |
| `campus` | 品牌标题 + KPI 指标 + 产业构成横向柱状图 + 选中楼宇摘要卡 |
| `building` | 面包屑 + A1 标题 + 空间利用 + 入驻产业 + 配套服务 |

#### 其他组件

| 组件 | 文件 | 职责 |
|---|---|---|
| `Icon.vue` | `src/components/Icon.vue` | 24x27 SVG 图标集合（solid / line 两种风格） |
| `SceneLoading.vue` | `src/components/SceneLoading.vue` | 三阶段加载反馈界面，带进度条、字节数、线稿动效 |
| `useDashboardViewport.js` | `src/composables/useDashboardViewport.js` | 等比画布适配：1920×1080 设计尺寸缩放到任意窗口 |

### Three.js 场景层

#### 场景初始化流程

```
onMounted 执行：
├── 创建 WebGLRenderer（ACES 色调映射 + PCF 阴影 + 半分辨率折射）
├── 创建 Scene（天空纹理背景 + Fog）
├── 添加光源（HemisphereLight + DirectionalLight sun + fill）
├── PMREMGenerator → 环境贴图
├── PerspectiveCamera + OrbitControls
├── EffectComposer + PostProcessing Passes
│   ├── RenderPass
│   ├── GTAOPass（60% 分辨率）
│   ├── OutputPass
│   └── SMAAPass
├── fetch build-info.json → 校验 planningSha256
├── fetch GLB → sha256 校验 → GLTFLoader.parseAsync
├── scene.add(model) → shadowMap.needsUpdate = true（仅一次）
├── CubeCamera 环境探针（玻璃反射）
├── 遍历 scene.traverse → 注册 roots / anchors / 材质处理
└── requestAnimationFrame(render) 启动循环
```

#### 相机参数

| 参数 | 园区 | 楼宇 | 城市 |
|---|---|---|---|
| `maxPolarAngle` | π×0.46 | π×0.46 | π×0.43 |
| `minPolarAngle` | 0.2 | 0.2 | 0.15 |
| `maxDistance` | 1000 | 500 | 7500 |
| `minDistance` | 100 | 55 | 1200 |
| `enableDamping` | 0.07 | 0.07 | 0.07 |

相机过渡使用 smoothstep 缓动在 `transition` 中插值 eye/target/fov。

#### 拾取与选择

```javascript
pointerUp(event)
  → Raycaster.setFromCamera()
  → ray.intersectObjects([roots])
  → 向上遍历找到 userData.objectId
  → choose(id) → emit('select', id)
```

#### 动画系统

所有动画统一在 `requestAnimationFrame(render)` 循环中驱动：

| 动画 | 驱动变量 | 说明 |
|---|---|---|
| 交通 | `trafficSeconds += delta` | `createRoute.sample()` 沿路线采样 |
| 喷泉 | 同 `trafficSeconds` | `createCampusLandscape.update(seconds)` |
| 城市入场 | `elapsed += visibleDelta` | `entranceFrame()` → shader uniform |
| 城市→园区过渡 | `run.seconds += advanceEntryClock()` | `campusEntryFrame()` + 双相机插值 |
| 标签位置 | 每帧 `anchor.project(camera)` | CSS transform 跟随 |

#### 玻璃反射与折射（A1 近景）

```javascript
// 场景载入后生成 CubeCamera 环境探针
const probe = new THREE.CubeCamera(0.5, 1800, 128)
focusRoot.visible = false
probe.update(renderer, scene)
focusRoot.visible = true
facadeEnvironment = pmrem.fromCubemap(cubeTarget.texture)

// 玻璃材质应用 envMap + 近景启用 transmission
glass.material.envMap = facadeEnvironment.texture
glass.material.transmission = close && authored.owner === 'A1' ? authored.transmission : 0
```

#### 示范交通

```javascript
routes = [createRoute(site, traffic, 1), createRoute(site, traffic, -1)]
for type in traffic.fleet:  // sedan×9, suv×6, truck×3
  InstancedMesh(geometry, material, type.count)
  mesh.setMatrixAt(index, matrix)  // 每帧更新
traffic.colors = ['#20282c', '#ecece7', '#983c39', '#727d82']
```

### 工具模块

#### campus-entry.js — 过渡时间线

**文件**: `src/scenes/campus-entry.js`（92 行）

| 导出函数 | 说明 |
|---|---|
| `campusEntryFrame(seconds, spec, {repeat, reduced}) → Frame` | 计算当前时间的过渡帧 |
| `entryGateSeconds(spec, {reduced, repeat}) → number` | handoff 时间点（园区未就绪时的等待门） |
| `advanceEntryClock(seconds, delta, ready, spec, options) → number` | 推进过渡时钟 |
| `campusEntryCameras(start, production, frame, {reduced}) → {city, campus}` | 计算双相机位姿 |

**Frame phase**: `locate → approach → waiting → handoff → settle → reveal → complete`

#### entrance.js — 城市入场

**文件**: `src/scenes/entrance.js`（37 行）

```javascript
entranceFrame(seconds, spec, {reduced, returning}) → {
  city, material, boundary, park, labels, panel, camera, pulse, done
}
```

从 `project.json → design.motion.cityEntrance` 读取关键帧时间范围。

#### daylight-environment.js — 程序化天空

**文件**: `src/scenes/daylight-environment.js`（60 行）

生成 1024×512 equirectangular DataTexture，用于 `scene.background`（天空背景）和 `scene.environment`（环境反射）。算法：FBM 噪声生成云层 + 地平线→天顶渐变。

#### floating-card.js — 浮卡避让

**文件**: `src/utils/floating-card.js`（131 行）

核心函数 `placeFloatingCard({anchor, card, bounds, obstacles, previous, gap})`

候选策略：四向偏移 → 四角偏移 → 视口边缘槽位 → 障碍物边缘空位。评分公式：

```
score = Σ(obstruction × weight) + distance + (switching ? 55 : 0)
```

#### sha256.js — 完整性校验

**文件**: `src/utils/sha256.js`（64 行）

`sha256Hex(buffer) → Promise<string>`：优先 `crypto.subtle.digest`，fallback 到纯 JS（确保 http://IP 部署也能工作）。

**校验链**：GLB → sha256Hex() → 与 build-info.json.assetSha256 比对 → 校验 planningSha256 一致。

### 数据层

#### state.js — 快照与格式化

**文件**: `src/data/state.js`（60 行）

| 导出 | 签名 | 说明 |
|---|---|---|
| `snapshot` | `(config, mode) → Snapshot` | 生成经营数据快照 |
| `number` | `(value, decimals) → string` | 数字格式化（null → '—'） |
| `area` | `(value, precision, trim) → string` | 平方米 → 万㎡ |
| `occupancy` | `(source) → number\|null` | 出租率计算 |
| `vacant` | `(source) → number\|null` | 空置面积计算 |
| `toThree` | `([x,y,z]) → [x,z,-y]` | Blender 坐标 → Three.js 坐标 |

**Snapshot 结构**：

```javascript
{
  industryComposition: [{ id, label, enterprises, share }],
  campus: { buildings, grossAreaM2, rentableAreaM2, rentedAreaM2, enterprises },
  building: { /* focusBuilding A1 指标 */ },
  byBuilding: { [id]: { floors, grossAreaM2, ... } },
  quality: 'demo' | 'missing'
}
```

**no-data 模式**: 所有数值字段 → `null`，前端渲染为 `—`。

#### 资产加载链

```
public/assets/runtime.json         ← project.json 的完整镜像 + planningSha256
public/assets/build-info.json      ← 园区模型清单（asset, bytes, assetSha256, planningSha256, triangles, bakingComplete）
public/assets/city-build-info.json ← 城市模型清单（同结构）
```

### 坐标系统

#### 三套坐标系

| 系统 | 原点 | X | Y | Z | 单位 | 用途 |
|---|---|---|---|---|---|---|
| Blender | 园区地面中心 | 向右 | 后排（园区后） | 向上 | m | 建模 |
| Three.js | 同上 | 向右 | 向上 | **-后排** | m | 渲染 |
| CSS 像素 | 设计画布左上角 | → | ↓ | — | px | UI |

#### 转换公式

```javascript
// Blender → Three.js
function toThree([x, y, z]) {
  return [x, z, -y]
}
```

**重要**: `toThree` 只应用于坐标数组 [x,y,z]，**向量旋转需手动**。

#### 城市场景额外变换

城市模型使用两种输入：
1. **米制坐标** (`production.city.*.M`)：直接 Blender 风格
2. **像素坐标** (`production.city.alignment.*.Pixels`)：从终稿反投影，需 `city_layout.py` 生成的 `mapFit` 转换

#### 园区→城市相机接力

```
城市相机位姿（城市原点） + 园区位置偏移 / campusScale = 园区相机位姿
origin = [campusPositionM.x, campusPositionM.z, -campusPositionM.y]
campus.pose = (city.pose - origin) / campusScale
```

### 渲染管线

#### 园区/楼宇后处理链

```
WebGLRenderer → EffectComposer
    ├── RenderPass(scene, camera)
    ├── GTAOPass (AO, 60% 分辨率)
    ├── OutputPass (ACES 色调映射)
    └── SMAAPass
```

透明叶簇和小型设施（`layers.set(1)`）排除在 AO 通道外，避免透明物体的法线失效。

#### 城市后处理链（两段合成）

```
Bloom Composer (离屏) → bloomTexture
主 Composer
    ├── RenderPass
    ├── GTAOPass (45% 分辨率)
    ├── ShaderPass (mixPass: 主画面 + bloomTexture × boundaryBloomMix)
    ├── OutputPass
    └── SMAAPass
```

边界辉光单独渲染，不混入主画面，避免描边冲白。

#### 烘焙 vs 实时

| 对象类型 | 光照方式 | 说明 |
|---|---|---|
| 园区地面、静态地表 | **烘焙**（间接光 + AO） | `bakedLighting.enabled && bakingComplete` |
| 园区楼宇 | 实时 AO + 可选烘焙 AO | 玻璃部分实时反射/折射 |
| 城市地表/湖岸/楼群 | 烘焙 AO + 实时间接光 | `ambientOcclusion` pass |
| 车辆、喷泉、行人 | **实时**（无阴影烘焙） | 每帧运动 |
| 玻璃 | 实时环境探针反射 | A1 近景启用 transmission 折射 |

### 模型资产与校验

#### 文件清单

| 文件 | 大小 | 内容 |
|---|---|---|
| `campus.glb` | ~18.6 MB | 园区完整场景（8 栋楼宇、喷泉、廊架、车辆模板） |
| `campus-indirect-v27.png` | — | 园区静态间接光烘焙贴图（UV2 通道） |
| `city.glb` | ~24.2 MB | 城市区域（楼群、路网、水系、树簇、园区） |

#### 对象命名约定

```
// 业务根节点（含 userData.objectId）
building_A1    building_B1    ...    building_C3

// 锚点（用于标签跟随）
anchor_A1    anchor_B1    ...    anchor_C3
anchor_PARK-DEMO

// 城市场景
city_PARK-DEMO
city_anchor_PARK-DEMO   city_anchor_INDUSTRY-DEMO   city_anchor_SERVICE-DEMO
regional_terrain_zoneGreen   regional_terrain_zoneCyan   ...
regional_roads_*   regional_context_*   regional_campus_*

// 景观与设施
landscape_water   landscape_wood   landscape_metal   landscape_skin
landscape_flower   fountain_*   traffic_vehicle_template
leavesCard_*   city_leafCard_*
```

#### 五层校验机制

```javascript
// 1. planningSha256 版本一致性
if (info.planningSha256 !== config.planningSha256) throw new Error('模型与规划版本不一致')

// 2. assetSha256 内容一致性
const digest = await sha256Hex(bytes)
if (digest !== info.assetSha256) throw new Error('模型内容与构建清单不一致')

// 3. 业务绑定完整性（roots + anchors）
const expected = ['A1', 'B1', 'B2', 'A2', 'B3', 'C1', 'C2', 'C3']
if (expected.some(id => !roots.has(id) || !anchors.has(id))) throw new Error('绑定不完整')

// 4. 烘焙接收面完整性（UV2 + AO）
if (!obj.geometry.getAttribute('uv1') || !obj.material.aoMap) throw new Error('烘焙接收面缺 UV2 或 AO')

// 5. 车队数量一致性
if (vehicleOffset !== traffic.vehicleCount) throw new Error('车队数量与规划不一致')
```

### Python 构建脚本

| 脚本 | 职责 |
|---|---|
| `prepare_runtime.py` | 核心：从 `project.json` 派生 `runtime.json`，校验 planningSha256 |
| `build_scene.py` | 园区几何程序化生成 |
| `build_city.py` | 城市几何程序化生成 |
| `blender_mcp_client.py` | 与 Blender MCP 通信（载入/烘焙/导出） |
| `verify_*.py` | GLB 完整性、城市几何与规划一致性、终稿对照等 |

### 扩展与维护指南

#### 添加新楼宇

1. 在 `planning/project.json → production.geometryById` 添加新楼宇几何参数
2. 在 `demoDesign.buildingIdentities` 和 `demoDesign.buildingMetrics` 添加身份与指标
3. 用 Blender MCP 在场景中创建对应 mesh，设置 `userData.objectId`
4. 导出 GLB，更新 `assets/build-info.json`
5. 前端代码**不需要修改**（roots/anchors 在 scene.traverse 中自动注册）

#### 修改相机

直接修改 `project.json → production.cameras.{campus, building}` 或 `production.city.camera`。前端运行时自动读取。

#### 调整过渡时间线

修改 `project.json → production.campusEntry`（城市→园区）和 `design.motion.cityEntrance`（城市入场）。关键帧格式：

```json
{ "approach": [0.0, 0.6], "handoff": [1.4, 1.9], "settle": [1.9, 2.5], "panel": [0.4, 2.8] }
```

#### 更换终稿

1. 新图放入 `design/final/` 目录
2. 更新 `project.json → selectedVisual.concepts.*.path` 和 `.sha256`
3. 记录决策到 `decisions` 数组
4. 前端代码**不需要修改**

#### 常见问题排查

| 症状 | 可能原因 | 排查方法 |
|---|---|---|
| 模型加载失败 | GLB 路径错误 / planningSha256 不匹配 | 检查 build-info.json 和 runtime.json 的 planningSha256 |
| 楼宇无标签 | anchors Map 中缺少对应 key | 检查 GLB 中的 `anchor_*` 命名 |
| 玻璃不反射 | CubeCamera 环境探针未生成 | 检查 GLB 中 glass material 名称 |
| 车辆不动 | trafficSeconds 不推进 / 路线采样失败 | 检查 `traffic.js → createRoute()` |
| 城市→园区过渡失败 | campusEntry 时钟卡住 | 检查 `App.vue → beginEntry()` 的 requestAnimationFrame 循环 |
| no-data 仍显示数字 | snapshot 函数未正确 blank | 检查 `src/data/state.js → blank()` |

### 附录

#### 设计终稿 SHA256

| 终稿 | SHA256 |
|---|---|
| `city.png` | `9dd4553d0742a27cd7934201aa6949cdd014b652fe35e2b999451cf439aa593a` |
| `campus.png` | `3f4a06ae77ce177366d4f1f041c38238430e597cc95fe716f727a1c518bba345` |
| `building.png` | `71db605990c7bb73dd9aa7642cc7167c1dc03e8d345ad97d23942a5e18c638ce` |

#### 生产约束

> - 视觉、UI 与建模唯一依据是 `design/final/` 三张终稿
> - `planning/project.json` 是唯一规划/模型/数据事实源
> - 当前模型与网页尚未完全对齐终稿；先读 `docs/implementation-status.md`
> - `assets/materials/` 仅存重建必需的幕墙与树叶贴图
> - `docs/history/`、`checks/`、`state.json` 历史数据不作为当前依据
> - 修改终稿必须先展示新图并取得用户确认

---

## 👨‍💻 作者 (Author)

- **Xxcool** - [GitHub (@Xxcool)](https://github.com/Xxcool) · [掘金技术主页](https://juejin.cn/user/4265760845468296/posts)

---

## 📄 开源许可 (License)

本项目遵循 [MIT License](LICENSE) 开源协议。
