<p align="center"><img src="docs/images/logo.png" alt="杂盒 ZaBox" width="180"></p>

# 杂盒 ZaBox

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-2.0.17-blue.svg)](package.json)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**打开新标签页，你常用的网站、待办和日程已经整齐摆好——杂，而有序。**

杂盒 ZaBox 是免费开源的新标签页工作台：一只盒子，收齐你搜集的网页、整理的信息和日程计划。数据默认存在你自己的浏览器里，不用注册账号。

**[安装 Edge 扩展](https://microsoftedge.microsoft.com/addons/detail/kkjkajpmbplfkbjicconehklkaocmijg) · [安装 Chrome 扩展](https://chrome.google.com/webstore/detail/mfceakoacgbocmghhomlooadnkdabpnc) · [打开网页版](https://zahe.hiitun.top)**

联系维护者：微信 **waitgoo** · 邮箱 **379941321@qq.com**

![杂盒 ZaBox 主页](docs/images/homepage.png)

<!-- 以下三张截图待补：计划全窗页、浏览器扩展新标签页、桌面计划应用 -->
<!-- ![计划全窗页](docs/images/plan.png) -->
<!-- ![浏览器扩展](docs/images/extension.png) -->
<!-- ![桌面计划应用](docs/images/plan-desktop.png) -->

- **没有开发者账号，本地优先**。编组、站点、计划、设置默认存在你自己的浏览器里；可选同步走你自己的文件或 GitHub/Gitee 私有仓库，可选 AI、点按显示粗略位置等联网细节见[隐私政策](https://zahe.hiitun.top/privacy.html)。
- **网站一多也不怕找不到**。编组加拼音搜索，几百个站点也能一眼定位。
- **不止是导航**。计划、资讯、文件工具都在同一页，不用来回切换。
- **装好就能用**。内置设计师、程序员、娱乐电影预设导航，之后按自己的习惯改；界面支持中文、English、日本語、한국어、Español。

## 功能亮点

**网站编组（核心）**

- 两种形态随时互换：详细列表（图标加名称加说明）与文件夹式（图标瓷砖堆叠卡）。
- 组合卡：把两张文件夹卡拖拽合并成一张双 tab 卡，tab 可以拖出解组。
- 站点管理：置顶、标签（1–4 个英文字母）、右键编辑与删除、卡片拖拽排序、宽度与高度可调。

**搜索**

顶部搜索框支持中文、拼音首字母与别名直达，下拉即时预览，回车打开。

**计划**

- 待办：勾选完成、分组、子任务、已完成折叠。
- 长期计划：按次数推进（比如健身打卡 12/30 次）或按截止日期（显示剩余天数、逾期提醒）。
- AI 整理：把一句杂事自动拆成待办与计划，确认后落库。网站版是本地规则拆分，不联网、不需要 Key；桌面版可以接 DeepSeek、OpenAI 或你自己的 API。

**资讯**

AI 资讯、热门话题。

**文件工具（全部本地运行，文件不上传）**

PDF 转图片、PDF 转长图、图片转 PDF、PDF 转 TXT、PDF 合并、PDF 拆分。

**外观**

- 暗夜、白天、液态玻璃三档，可调卡片透明度。
- 预设导航：设计师、程序员、娱乐电影，装好就能用；改动会自动保存为「我的」预设。
- 背景：星云紫、斑驳光影、深海蓝（可自选纯色），也可以上传本地图片作背景，图片只存本机。

**小组件**

中式色卡（158 色，可收藏）、资讯、热门话题、计划、文件工具，都可以自由排布。

**时间小组件（新）**

实时时钟、日期、星期、农历、公网 IP 与一句话提醒，都在一张卡上。两种风格随时切换：海报（黑底白字大字报）与气泡（白气泡日期＋蓝气泡时间，像聊天一样错开排布，带轻微浮动动画）。点 IP 行复制「时间＋IP」；提醒句存在本机，刷新还在。默认预设里它是 2 栏 × 2 行，放在主页中间。

![时间小组件 · 气泡风格](docs/images/time-bubble.png)

**多端**

- 网站版：在线即用，也支持安装为 PWA。
- 浏览器扩展：新标签页扩展，[Edge](https://microsoftedge.microsoft.com/addons/detail/kkjkajpmbplfkbjicconehklkaocmijg) 与 [Chrome](https://chrome.google.com/webstore/detail/mfceakoacgbocmghhomlooadnkdabpnc) 商店均已上架。
- 桌面计划应用：Windows 客户端，置顶小窗、贴边收起、V 收起只留顶栏、系统托盘、GitHub 同步、AI 拆分。在 [Releases](https://github.com/0waitgoo/zabox/releases/tag/plan-desktop) 下载安装包。

## 快速上手

### 装扩展（推荐）

[Edge 扩展商店](https://microsoftedge.microsoft.com/addons/detail/kkjkajpmbplfkbjicconehklkaocmijg) · [Chrome 应用商店](https://chrome.google.com/webstore/detail/mfceakoacgbocmghhomlooadnkdabpnc) —— 装好后打开新标签页就是杂盒。

### 在线用

直接打开 https://zahe.hiitun.top，不用注册，不用装东西。

### 自己部署到 Vercel（一键）

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/0waitgoo/zabox)

1. Fork 本仓库。
2. 在 Vercel 导入你 Fork 的仓库，框架选 Vite。仓库已带 `vercel.json`，构建命令与输出目录都配好了。
3. 部署完成即得到一个可用站点。根目录 `api/` 下的函数提供资讯、话题、榜单接口，`vercel.json` 里的 Cron 会每天定时预热资讯接口。

基础功能不需要任何环境变量。GitHub 同步需要你自己的 OAuth 应用：在 GitHub 新建一个 OAuth App，把回调地址填成你部署好的站点根地址，再在 Vercel 项目里配 `GITHUB_OAUTH_CLIENT_ID` 与 `GITHUB_OAUTH_CLIENT_SECRET` 两个环境变量。

### 本地运行

```bash
npm install
npm run dev        # 开发服务器，打开终端输出的地址
npm run build      # 构建到 dist/
npm run lint       # 类型检查
```

构建出的 `dist/` 是纯静态文件，可以托管到任意静态服务（Nginx、GitHub Pages、Cloudflare Pages 等）。注意：资讯、热门话题两个组件依赖 `/api` 接口；纯静态托管时这三个组件无数据，但导航、搜索、计划、同步等本地功能全部正常。

## 更新日志

按时间倒序，只写已落地的变化。不写没有的版本号。

**2026-12**

- 浏览器扩展在 Edge 与 Chrome 商店均已上架，可直接安装。
- 界面支持 5 种语言：中文、English、日本語、한국어、Español，首次打开自动读取浏览器语言。

**2026-11-21**

- 时间小组件上线：实时时钟、日期、星期、农历、公网 IP、一句话提醒；海报与气泡两种风格，气泡带轻微浮动动画；默认预设里 2 栏 × 2 行放主页中间。
- 主页截图换成最新实拍（海报风格主页、气泡风格时间卡）。

**2026-10-25**

- 桌面计划应用连续迭代到第 6 轮：托盘、贴边收起、V 收起只留顶栏、标题栏图标统一、GitHub 登录修复（授权范围补齐、Device Flow 开启）。
- 网站 GitHub 登录回调迁至新域名并实测通过。
- 网站生产环境已是最新提交，隐私页已是新版。

**2026-10-24**

- 主域名迁至 zahe.hiitun.top，旧域名不断线。
- 浏览器扩展提交 Edge 扩展商店审核。
- 网站支持安装为 PWA。
- 外观并进预设：改动自动保存为「我的」预设；默认预设换成维护者布局。

**近期**

- GitHub OAuth 登录同步上线：不用生成、粘贴令牌，点一次登录授权即可。
- 计划全窗页、文件工具并入主页、中式色卡小组件、组合卡拖拽合并上线。
- 背景与底色自定义：双色渐变、斑驳光影、深海蓝纯色自选、本地图片背景。

## 路线图

- [x] GitHub OAuth 登录同步（免令牌）
- [x] 计划全窗页、文件工具并入主页、组合卡拖拽合并
- [x] 外观预设、PWA、主域名迁移
- [x] 浏览器扩展：Edge 与 Chrome 商店上架
- [ ] 桌面计划应用：继续修登录与稳定性；应用内自动更新在计划中（需要签名）
- [ ] 同步：WebDAV、Gitee 适配器在计划中
- [ ] 组内站点拖动排序、小组件 8 色渐变模板

## 数据与同步

**本地优先**：工作台数据默认保存在浏览器 `localStorage`/IndexedDB，没有开发者账号或工作台数据库；可选同步、AI、公共资讯与点按显示粗略位置会按[隐私政策](https://zahe.hiitun.top/privacy.html)所述联网。换浏览器或清缓存会回到初始数据，请用下面的方式备份或同步。

在页面右上角「数据」菜单里，有四种方式（可叠加使用）：

| 方式 | 说明 | 门槛 |
| --- | --- | --- |
| 导出 / 导入 JSON | 一键把全部数据导出为一个 JSON 文件，换设备时导入即可恢复 | 无 |
| 本地文件保存 | 指定一个本地 JSON 文件，数据变化后自动写回（也支持手动点保存） | Chrome / Edge（File System Access API）；其他浏览器退化为下载 |
| GitHub 同步 | 把数据存进你自己的一个私有 GitHub 仓库，多设备自动拉取、写回 | GitHub 账号（点一次登录授权） |
| 恢复默认 | 回到内置初始数据 | 无 |

**GitHub 同步设置（点一次登录）**

1. 打开本站「数据 → GitHub 同步」，点「使用 GitHub 登录」。
2. 在 GitHub 官方授权页确认授权。本站走 OAuth 登录，不接触你的 GitHub 密码，不用生成、粘贴任何令牌。
3. 登录成功后，会自动在你的账号下创建一个**私有**仓库 `ainav-data` 并开启同步：每次打开页面自动拉取最新数据，你的修改会在几秒后自动写回仓库（每次写回是一个 commit，历史可查可回滚）。
4. 其他设备打开同一站点，同样点一次 GitHub 登录即完成配对。

**冲突处理**：两台设备同时改动时，按数据自带的更新时间裁决，较新的胜出；实在裁不下，菜单里会让你选「以云端为准」或「以本地为准」，不会静默丢数据。

**安全说明**：登录凭证只保存在你本机的浏览器里，不会进入同步的 JSON，也不会出现在导出文件里；同步仓库是你的私有仓库，你随时可以在 GitHub 设置里撤销本站的授权。

## 社区

杂盒欢迎大家一起添砖加瓦。仓库备有 Issue 模板与 PR 模板，Discussions 已开启。

**四种参与方式（详细规则见 [CONTRIBUTING.md](CONTRIBUTING.md)）**

- **小工具**：给文件工具加一个新工具，或改进现有工具。先开 Issue 说说想做什么，对齐后再写代码。
- **视觉效果**：新的背景预设、动态效果、卡片视觉点子，附一张截图就能聊。
- **网站收录**：发现好网站想让它进内置导航？用「推荐网站收录」Issue 模板填一下就行，**不会写代码也能参与**。
- **代码优化**：性能、重构、修 Bug 这类不改变功能和外观的改进，直接欢迎。

**PR 流程**

1. 先开 Issue 对齐要做的事。
2. Fork 仓库，改完提 PR，写清楚改了什么、测过什么。
3. 维护者会跟进，不会石沉大海。

先把话说在前面：**主页布局与卡片体系、产品定位、本地优先的数据架构、开源协议这些「大方向」由维护者把控**，不接受改变方向的 PR。拿不准算不算方向类改动，先开 Issue 聊一句，不吃亏。

**联系维护者**

维护者平时较少上 GitHub，不过 Issue 与 PR 都有人跟进。如需直接联系：微信 **waitgoo** · 邮箱 **379941321@qq.com**。

## 常见问题

**换浏览器或清缓存，数据没了怎么办？**

数据默认只存本机浏览器，这是本地优先的设计。用「数据」菜单导出 JSON 备份，或者开 GitHub 同步，换设备登录即恢复。

**资讯、热门话题没有数据？**

这两个组件依赖 `/api` 接口。纯静态托管（比如只丢 `dist/` 到静态空间）时没有接口，自然无数据；官方站与正常 Vercel 部署不受影响。

**GitHub 登录失败怎么办？**

先确认部署站点的回调地址与 OAuth 应用里填的回调地址一致；授权页需要放行 repo 权限。仍失败时，把页面上的报错原文贴到 Issue 里。

**桌面版安装时出现 SmartScreen 提示？**

安装包目前未签名，点「仍要运行」即可安装。签名与应用内自动更新在路线图里。

## 技术栈

React 19 + Vite 6 + TypeScript + Tailwind CSS 4；资讯接口为 Vercel Serverless Functions（根目录 `api/`），另有等价的 Express 实现（`server/`）供自托管；排行榜数据由 GitHub Actions 每周更新（需配 `PRODUCT_HUNT_TOKEN` 才有真实数据）。

## 维护者与许可证

由 [@0waitgoo](https://github.com/0waitgoo) 创建并维护。欢迎 Issue 与 Pull Request，参与前请先读 [CONTRIBUTING.md](CONTRIBUTING.md)。

本项目采用 [MIT](https://opensource.org/licenses/MIT) 授权：可以自由使用、复制、修改、合并、发布、分发、再授权及**商用**，只需保留版权与许可声明。完整法律文本见 [LICENSE](LICENSE)。
