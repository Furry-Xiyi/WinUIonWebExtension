# WinUI on Web Browser Extension

把当前网页中支持的原生 HTML 控件替换成实际的 WinUI on Web Vue 组件。不注入网站自己的 Vue 应用，也不是只覆盖 CSS。

## 安装
1. 用 Node.js 22.12+ 或 24+ 运行 npm ci，再运行 npm run build。
2. Edge 打开 edge://extensions；Chrome 打开 chrome://extensions。
3. 打开开发人员模式 → 加载解压缩的扩展 → 选本项目的 dist 文件夹。
4. 刷新已打开的网页，或打开新网页，控件会自动替换。工具栏面板可按网站还原或重新启用。菜单中的测试页有完整表单。

本版申请普通 HTTP(S) 网站访问权，以便页面加载后自动替换；用 storage 保存站点开关和缩放偏好。不上传页面数据。

## 映射

| 原生 HTML | 实际 WinUI on Web 组件 |
| --- | --- |
| button，以及 input button / submit / reset | Button |
| 普通文字 HTTP(S) 链接（含内联标签） | HyperlinkButton |
| input text / search / tel / url、textarea | TextBox |
| checkbox / 带 role=switch 的 checkbox | CheckBox / ToggleSwitch |
| radio | RadioButton |
| number / range | NumberBox / Slider |
| 单选 select | ComboBox |
| date | CalendarDatePicker |
| progress / meter | ProgressBar |
| 页面和可滚动容器 | ScrollBar |

保留原生节点、name、表单关系和提交值。可见 UI 是独立的 Shadow DOM；原生节点继续处理表单和网站监听器。关闭替换会还原节点和键盘属性，不会丢掉已改的输入值。

不替换密码、支付、上传、多选、浏览器管理页面、iframe 内元素或网站封装在 Shadow DOM 内的控件。复杂组件、内容编辑区及依赖真实用户事件 isTrusted 的网站可能需要专门适配。Meter 当前映射数值进度，不复制浏览器的分段颜色。最多转换 350 个控件和 15 个可滚动区域以限制大型页面的开销。使用原滚动容器，不重挂网页节点。

## 右键菜单与布局

启用替换后，普通页面空白处与文字链接使用组件库的 MenuFlyout；已替换的文本框仍使用 TextBox 自带的编辑菜单。登录、支付、网站主动处理的菜单及浏览器界面不接管。替换时保留滚动条槽，嵌套滚动条会按父容器裁剪。

The extension uses the library MenuFlyout on page backgrounds and buttons, and the editing flyout for replaced text fields. Shift + right-click keeps the browser menu available. Browser UI, sensitive forms, link/media menus, and website-owned context menus on other targets are left alone.

## Bing 搜索

网页结果页采用 WinUI 的搜索栏、分类栏和双栏卡片布局，窄窗口改为单栏。原搜索输入和 Bing 的联想、语音与账户功能、原始图文、缩略图、站点图标和链接都保留。分类栏使用库自带的 SelectorBar 主题；打开新类别标签不会改变旧页选中。底部分页使用真实 PagerControl，跳转使用 Bing 提供的原链接；无法确认链接的分页保留原生。已登录头像弹层可见时使用 WinUI 底板，账户操作保持原样。关闭扩展可恢复原布局。

Bing search reuses the original input, suggestions, account actions and media inside a WinUI on Web layout.

Microsoft Learn 保留原站控件结构，防止导航菜单意外展开、目录和文档链接被截断。扩展仍提供按钮及页面空白区的 WinUI 右键菜单。

Microsoft Learn retains its site controls to preserve menu and document layout. The extension's context menu still works on buttons and page backgrounds.

## Build and test

This unpacked Manifest V3 extension bundles winuionweb and Vue locally. Supported controls are replaced automatically on ordinary HTTP(S) pages. The popup can restore or re-enable individual websites. See the mapping table above. Password, payment, upload and multiple-choice lists remain native.

npm run build builds dist. The optional test-windows-text-scale.mjs script runs against Bing and GitHub using an isolated Edge profile. Run it on Windows with Playwright available (or set PLAYWRIGHT_MODULE) and the system text size set to 110%.
## Windows 文本缩放 / Windows text scaling

Windows 上新版 Edge 或 Chrome 打开 Bing、GitHub 时，可在扩展面板点「分开缩放布局和文字」。按网站记忆，随时可恢复，不修改浏览器手动缩放，也不覆盖站点已有的设置。

On recent Edge or Chrome for Windows, enable “Scale layout and text separately” from the toolbar popup on Bing or GitHub. It is reversible and stored per site. Existing site text-scale settings and manual page zoom are left alone.
