# Privacy Policy for 杂盒 ZaBox

**Effective date: 2026-12-14**
**Applies to:** the ZaBox browser extension (Chrome/Edge), the ZaBox website at https://zahe.hiitun.top, and, where stated, the ZaBox desktop plan app
**Contact:** 379941321@qq.com

ZaBox is a personal new-tab workspace for organizing websites, tasks, plans, notes and schedules. This policy explains what user data ZaBox handles, why, where it is stored, when it leaves your device, who receives it, and how you can delete it. “Handles” includes data processed or stored only on your device.

## 1. Data we handle, purpose, and storage

### 1.1 Content you create in ZaBox (local by default)
Website groups and entries (names, URLs, descriptions, aliases, tags, icons), Dock entries, presets, layout, appearance and language preferences, tasks, long-term plans, schedules, task notes, color favorites, time-widget note/settings, and AI daily-use count. Purpose: provide the workspace you configured. Stored in your browser's `localStorage` on your device. A previous-data snapshot may also be kept locally for rollback.

Uploaded background images and, when sync is off, note attachments (images/files/video/audio you add) are stored in your browser's IndexedDB. If you choose a local data file, a browser file handle may be stored in IndexedDB so ZaBox can save to that file again. This content stays on your device unless you use optional sync, export, or an AI feature described below.

### 1.2 Browser tab and context-menu data (extension, user-initiated)
- When you open the extension popup, ZaBox first reads the active tab in the current window **locally**. If that tab is not an http(s) web page, it reads the current window's tab list locally to identify the most recently accessed http(s) page and pre-fill its title and URL. It does not query other windows. Other tabs are not stored or transmitted. The selected title/URL is saved only if you confirm adding it.
- When you click “Add to ZaBox” in the right-click menu, ZaBox uses the clicked page's title/URL or the clicked link URL. If no ZaBox page is open, that item is queued in `chrome.storage.local` until a ZaBox page consumes it.
- ZaBox does not read your browsing history, page contents, cookies, passwords, or form data, and has no content scripts.

### 1.3 Search queries (user-initiated)
Local search of your saved sites happens on your device. If you explicitly choose web search in the extension, ZaBox passes only the query text to Chrome's Search API (`chrome.search.query`), and your browser's default search engine receives it. On the website, explicitly choosing Baidu or Google sends the query to that engine. ZaBox does not store search queries or send them to the developer.

### 1.4 Public content, icons, and network metadata
To show news and trending lists, ZaBox requests public content from `https://zahe.hiitun.top/api`. Those requests contain no ZaBox content or account identifier, but like any web request the server and its hosting provider (Vercel) necessarily receive network metadata such as IP address, user agent, time, and requested URL. Vercel may keep hosting logs under its own policies.

Site icons may be probed or loaded directly from the saved site's own origin or its stored logo URL, and news images from the news source. Those sites therefore receive your IP address and normal browser request metadata. Icon resolution results (icon URL and expiry, up to 200 entries) are cached locally, normally for 7 days on success and 1 minute on failure.

### 1.5 Approximate location in the time widget (only after you tap)
The time widget does **not** request location when it loads, and ZaBox does not remember consent for this feature. Each time the page loads, location is shown only if you explicitly tap “Show location”; you can hide it again at any time. That request goes over HTTPS to ZaBox's own API, which reads the public IP address seen by the server and the approximate city and latitude/longitude in Vercel's geolocation request headers (`x-vercel-ip-city`, `x-vercel-ip-latitude`, `x-vercel-ip-longitude`). No third-party IP-location service is called. If those headers are unavailable, only the IP address is returned. ZaBox does not use GPS or precise device location, does not save the IP/location in your ZaBox data, and keeps the result only in page memory until you hide it or leave the page.

### 1.6 Optional AI features (your own provider and API key)
AI features are off until you enter your own API key and explicitly run them. Providers are DeepSeek, OpenAI, or a custom OpenAI-compatible endpoint you specify. **AI endpoints must use HTTPS**; an HTTP address is rejected when saving and again before any request is sent. Your provider, endpoint, model, and API key are stored in local browser storage, are not included in ZaBox sync/export data, and are never sent to the developer for storage.

Depending on the feature you run, the request may contain your typed instruction and relevant website-organization data: group names/IDs, site names/IDs, URLs, short descriptions, or existing domains (for categorization, collection, icon, or tag suggestions). Testing the connection sends a fixed short prompt, and fetching the model list sends your API key to the provider. Homepage AI requests do not include tasks, notes, attachments, or browsing history.

ZaBox first tries to send the request directly from your browser to your chosen provider. If direct connection fails because of network/CORS/timeout, it falls back to an automated relay at `https://zahe.hiitun.top/api`, which receives the endpoint, model, your API key, and the messages only to forward them to that provider and return the result. The relay code does not store the key or request body and no human reads them. In the separate desktop plan app, if you explicitly run plan AI, the app sends your instruction and the selected unfinished long-term plan details (or all unfinished plans if you choose “all”: titles, mode, and target/current count or deadline) directly to your chosen HTTPS provider. It does not use the ZaBox relay. Your chosen AI provider processes AI data under its own terms and privacy policy.

### 1.7 Optional GitHub/Gitee sync and authentication data
Sync is off unless you connect it. In the extension you paste a GitHub or Gitee personal access token; on the website you may use OAuth. Tokens, refresh token (Gitee website OAuth), account username, repository settings, and sync timestamps are stored in local browser storage and are not included in the synced/exported ZaBox data.

If sync is enabled, ZaBox sends your ZaBox data (groups/sites, layout/presets/Dock, tasks, plans, notes, color favorites and related settings) directly to a private repository named `ainav-data` in **your own** GitHub or Gitee account, and note attachments to that repository's `attachments/` folder. After the first sync, changes may be uploaded automatically and newer remote data may be downloaded automatically. The developer has no access to your private repository.

Website OAuth exception: the authorization code, and for Gitee token refresh the refresh token, pass through ZaBox's server API solely to exchange/refresh tokens with GitHub/Gitee; the server code does not store them. Extension token sync connects directly to GitHub/Gitee. GitHub/Gitee process account and repository data under their own policies.

### 1.8 Files, import, and export
PDF/image file tools run locally in your browser; selected files are not uploaded. Export writes a JSON file or a local file you choose. Import reads a file you select. You control any further sharing of exported files.

### 1.9 Analytics
The browser extension contains no analytics, advertising, or tracking SDK; Vercel Analytics is replaced with a no-op in extension builds. The website uses Vercel Analytics for page-usage measurement, so Vercel processes the request and page-usage metadata needed to provide that service under its own policies. ZaBox does not sell user data or use it for personalized advertising, creditworthiness, or lending.

## 2. How we use and share data

We use user data only to provide the user-facing features described above. We do not sell user data. Data is shared only as follows:

| Recipient | Data | When / why |
|---|---|---|
| ZaBox API on Vercel (`zahe.hiitun.top`) | Network metadata; IP and Vercel approximate-location headers only after you tap “Show location”; AI relay payload only on direct-connection failure; website OAuth code/Gitee refresh token | Public content, time widget, optional AI fallback, website login |
| DeepSeek, OpenAI, or your custom HTTPS AI endpoint | API key, instruction, relevant site/group data, or desktop plan details listed above | Only when you configure and run AI |
| GitHub or Gitee (your account) | Token, username, synced ZaBox data and note attachments | Only when you enable sync |
| Your default search engine; Baidu/Google on website | Search query | Only when you explicitly web-search |
| Saved sites, logo hosts, news image hosts | IP and normal request metadata | Probing/loading icons and images |
| Vercel Analytics | Website request and page-usage metadata | Website only, never extension |

We may disclose data if required by law, but the developer normally does not possess your local or private-repository content.

## 3. Retention and deletion

Local data remains until you edit/delete it, reset ZaBox data, clear browser site/extension storage, or uninstall the extension. Resetting main data may not remove separately stored tokens, AI keys, preferences, IndexedDB attachments/backgrounds, or exported files; clear browser storage/uninstall to remove local extension data, and delete exported files yourself. Disconnecting sync removes the locally stored token/configuration as implemented, but does not delete your GitHub/Gitee repository; delete the repository or its history in that service to remove synced data (deleting a note file removes the current repository version, while Git history may retain earlier versions). AI providers, search engines, GitHub/Gitee, icon/news hosts, and Vercel retain data and hosting logs under their own policies. The ZaBox API code does not persist AI relay bodies/keys, OAuth codes/tokens, or IP-location results.

## 4. Security

ZaBox has no developer account system and no developer database of your workspace. ZaBox API, AI, and sync transmissions use HTTPS, and custom AI endpoints that are not HTTPS are rejected. Icons or images are loaded from the URLs stored for your sites or supplied by news sources. Tokens and API keys are kept in browser local storage and are not additionally encrypted by ZaBox, so protect your device and browser profile and use narrowly scoped, revocable tokens. No method of transmission or storage is completely secure.

## 5. Your choices

You can use ZaBox without sync or AI; leave time-widget location hidden (it is never requested until you tap, and consent is not remembered); disconnect sync and revoke tokens at GitHub/Gitee; remove your AI key; export, reset, or delete local data; and uninstall the extension.

## 6. Children

ZaBox is not directed to children under 13, and we do not knowingly collect personal data from children.

## 7. Chrome Web Store Limited Use

ZaBox's use of user data complies with the Chrome Web Store User Data Policy, including the Limited Use requirements: data is used only to provide or improve ZaBox's disclosed single purpose and user-facing features; transferred only where necessary for those features, legal compliance, or security; never sold or used/transferred for personalized advertising or creditworthiness/lending; and not read by humans except with your explicit consent for specific support, for security, to comply with law, or where data is aggregated and anonymized for internal operations.

## 8. Permissions

`storage`: local ZaBox data and pending right-click adds. `tabs`: identify the page to add in the current window and open ZaBox/download pages. `sidePanel`: open ZaBox in the side panel. `contextMenus`: “Add to ZaBox” menu. `search`: send an explicit web-search query to your default engine. Host permission for `https://zahe.hiitun.top/*`: public content, tap-to-show approximate location, and optional AI relay APIs. No content scripts and no browsing-history permission.

## 9. Changes and contact

We will update this policy and its effective date when data practices change, and prominently disclose material changes in the product or listing as required. Questions: 379941321@qq.com.

---

# 杂盒 ZaBox 隐私政策

**生效日期：2026-12-14**
**适用范围：** 杂盒 ZaBox 浏览器扩展（Chrome/Edge）、网站 https://zahe.hiitun.top，以及文中注明处的杂盒桌面计划应用
**联系方式：** 379941321@qq.com

杂盒是用于整理网站、任务、计划、笔记和日程的个人新标签页工作台。本政策说明杂盒处理哪些用户数据、用途、存储位置、何时离开设备、接收方以及删除方法；“处理”包括仅在本机处理或存储的数据。

## 一、处理的数据、用途与存储

### 1. 你在杂盒中创建的内容（默认本地）
网站编组与站点（名称、网址、描述、别名、标签、图标）、Dock、预设、布局、外观与语言偏好、任务、长期计划、日程、任务笔记、色卡收藏、时间小组件备注/设置、AI 每日使用次数，用于提供你配置的工作台，存于设备浏览器的 localStorage；本地还可能保留一份旧数据快照用于回退。

上传的背景图，以及未开启同步时的笔记附件（你添加的图片/文件/视频/音频），存于浏览器 IndexedDB；如选择本地数据文件，浏览器文件句柄也可能存于 IndexedDB，以便再次保存。除下述可选同步、导出或 AI 功能外，这些内容不离开设备。

### 2. 标签页与右键菜单（扩展、由你触发）
打开扩展弹窗时，杂盒先在**本机**读取当前窗口的活动标签；活动页不是 http(s) 网页时，才在本机读取当前窗口的标签列表，找出最近访问的 http(s) 页面并预填标题和网址。不查询其他窗口，其他标签不存储、不传输，所选标题/网址只在你确认添加后保存。点击右键“添加到杂盒主页”时，使用当前页标题/网址或所点链接；没有杂盒页面打开时，该条目暂存 `chrome.storage.local`，等杂盒页面取走。杂盒不读取浏览历史、网页内容、Cookie、密码或表单数据，也没有内容脚本。

### 3. 搜索词（由你触发）
本地站点搜索在本机完成。扩展中明确选择网页搜索时，只把搜索词交给 Chrome Search API，由浏览器默认搜索引擎接收；网站版明确选择百度或 Google 时，搜索词发送给该引擎。杂盒不保存搜索词，也不发给开发者。

### 4. 公共内容、图标与网络元数据
资讯和热榜从 `https://zahe.hiitun.top/api` 获取，请求不含杂盒内容或账号标识；但与任何网页请求一样，服务器及其托管商 Vercel 必然收到 IP、浏览器标识、时间和请求网址等网络元数据。Vercel 也可能按其自身政策保留托管日志。站点图标可能直接向所存站点探测或从 Logo 地址加载，资讯图片来自资讯源，这些站点会收到你的 IP 和通常的浏览器请求元数据。图标解析结果（图标网址与过期时间，最多 200 条）本地缓存，成功通常 7 天、失败 1 分钟。

### 5. 时间小组件的粗略位置（点按后才查）
时间小组件加载时**不会**请求位置，杂盒也不记住这项同意。每次页面加载后，只有你明确点按“点按显示位置”才显示位置，并可随时隐藏。该请求经 HTTPS 发给杂盒自家 API，服务端只读服务器看到的公网 IP，以及 Vercel 地理请求头（`x-vercel-ip-city`、`x-vercel-ip-latitude`、`x-vercel-ip-longitude`）里的粗略城市和经纬度，不调用第三方 IP 定位服务；没有这些头时只返回 IP。杂盒不使用 GPS 或精确设备位置，不把 IP/位置存入杂盒数据，结果只在页面内存中，隐藏或离开页面即清除。

### 6. 可选 AI（你自己的服务商与 Key）
未填自己的 API Key 并主动运行时，AI 不工作。服务商为 DeepSeek、OpenAI 或你指定的 OpenAI 兼容自定义地址。**AI 地址必须使用 HTTPS**；HTTP 地址在保存时和每次发送请求前都会被拒绝。服务商、地址、模型和 Key 存本地浏览器，不进同步/导出数据，也不发给开发者存储。

按你运行的功能，请求可能含你输入的指令和相关网站整理数据：编组名/ID、站点名/ID、网址、短描述或已有域名（分类、搜集、补图标、补标签）。测试连接会发送一句固定短提示，获取模型列表会把 Key 发给服务商。主页 AI 请求不含任务、笔记、附件和浏览历史。

杂盒先由浏览器直连你选择的服务商；因网络/跨域/超时失败时，兜底经 `https://zahe.hiitun.top/api` 自动中转，中转会收到地址、模型、你的 Key 和消息，仅用于转发并返回结果；中转代码不存 Key 或请求体，也无人阅读。在单独的桌面计划应用中，如你明确运行计划 AI，应用会把你的指令和所选未完成长期计划详情（选择“全部”时为全部未完成计划：标题、类型、目标/当前次数或截止日期）直接发给你选择的 HTTPS 服务商，不走杂盒中转。你选择的 AI 服务商按其自身条款和隐私政策处理数据。

### 7. 可选 GitHub/Gitee 同步与认证数据
同步默认关闭。扩展中由你粘贴 GitHub/Gitee 个人令牌，网站版可使用 OAuth。令牌、Gitee 网站 OAuth 刷新令牌、账号用户名、仓库设置和同步时间存本地浏览器，不进同步/导出的杂盒数据。

开启同步后，杂盒数据（编组/站点、布局/预设/Dock、任务、计划、笔记、色卡收藏及相关设置）直接写入你自己 GitHub/Gitee 账号下的私有仓库 `ainav-data`，笔记附件写入该仓 `attachments/`。首次同步后，变更可能自动上传、较新的远端数据可能自动下载。开发者无法访问你的私有仓。

网站 OAuth 例外：授权码，以及 Gitee 刷新时的刷新令牌，会经杂盒服务端 API，仅用于向 GitHub/Gitee 换取/刷新令牌，服务端代码不存储；扩展令牌同步直连 GitHub/Gitee。GitHub/Gitee 按其自身政策处理账号与仓库数据。

### 8. 文件、导入与导出
PDF/图片工具在浏览器本地运行，所选文件不上传。导出生成 JSON 或写入你选择的本地文件，导入读取你选择的文件；导出文件之后如何分享由你控制。

### 9. 统计
扩展不含统计、广告或追踪 SDK，扩展构建中 Vercel Analytics 被替换为空实现。网站版使用 Vercel Analytics 做页面使用统计，Vercel 会按其自身政策处理提供该服务所需的请求与页面使用元数据。 杂盒不出售用户数据，不用于个性化广告、信用评估或借贷。

## 二、使用与共享

用户数据只用于上述面向用户的功能，不出售。共享仅限：ZaBox/Vercel API（网络元数据、点按显示位置后的 IP 与 Vercel 粗略位置头、AI 直连失败时的中转载荷、网站 OAuth 码/Gitee 刷新令牌）；DeepSeek/OpenAI/你的自定义 HTTPS AI（Key、指令、上述站点/编组数据或桌面计划详情，仅主动运行 AI 时）；你自己的 GitHub/Gitee（令牌、用户名、同步数据与附件，仅开启同步时）；默认搜索引擎或网站版百度/Google（明确网页搜索时的搜索词）；所存站点、Logo 与资讯图片主机（IP 和通常请求元数据）；Vercel Analytics（仅网站）。法律要求时可能披露，但开发者通常并不持有你的本地或私有仓内容。

## 三、保留与删除

本地数据保留到你编辑/删除、恢复默认、清除浏览器站点/扩展存储或卸载扩展为止。恢复主数据可能不删除另存的令牌、AI Key、偏好、IndexedDB 附件/背景或导出文件；彻底删除本地扩展数据请清除浏览器存储/卸载，导出文件由你删除。断开同步会按实现移除本地令牌/配置，但不删除 GitHub/Gitee 仓库；同步数据须在该服务删除仓库或历史（删除笔记文件只删当前版本，Git 历史可能仍留旧版）。AI、搜索引擎、GitHub/Gitee、图标/资讯主机和 Vercel 按各自政策保留数据与托管日志。ZaBox API 代码不持久化 AI 中转请求体/Key、OAuth 码/令牌或 IP 定位结果。

## 四、安全

杂盒没有开发者账号系统，也没有存你工作台的开发者数据库。杂盒 API、AI 与同步传输使用 HTTPS，非 HTTPS 的自定义 AI 地址会被拒绝；图标或图片按你所存站点或资讯源提供的网址加载。令牌和 AI Key 存浏览器 localStorage，杂盒不做额外加密，请保护设备和浏览器资料，并使用最小权限、可撤销的令牌。任何传输或存储都不能保证绝对安全。

## 五、你的选择

可以不用同步和 AI；让时间小组件位置保持隐藏（点按前绝不查询，也不记住同意）；断开同步并在 GitHub/Gitee 撤销令牌；删除 AI Key；导出、重置或删除本地数据；卸载扩展。

## 六、儿童

杂盒不面向 13 岁以下儿童，也不故意收集儿童个人数据。

## 七、Chrome Web Store Limited Use

杂盒对用户数据的使用符合 Chrome Web Store User Data Policy 及 Limited Use 要求：只用于提供或改进已披露的单一用途和面向用户功能；只在这些功能必要、法律合规或安全时传输；绝不出售，也不用于个性化广告或信用评估/借贷；除你明确同意的特定支持、安全、法律要求，或汇总匿名内部运营外，不供人工阅读。

## 八、权限

`storage`：本地数据与待添加队列；`tabs`：识别当前窗口要添加的页面、打开杂盒/下载页；`sidePanel`：侧边栏打开杂盒；`contextMenus`：“添加到杂盒主页”；`search`：把明确的网页搜索词交给默认引擎；`https://zahe.hiitun.top/*`：公共内容、点按显示粗略位置、可选 AI 中转 API。无内容脚本、无浏览历史权限。

## 九、变更与联系

数据做法变化时会更新本政策和生效日期，并按要求在产品或商店页面显著披露重大变化。联系：379941321@qq.com。

