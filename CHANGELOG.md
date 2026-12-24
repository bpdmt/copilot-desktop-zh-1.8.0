# 更新日志

## 汉化包修订（2026-12-24，词典不变仍为 1.8.0-zh.12）

- 修复“从未汉化过的新机器”使用本包时的阻断问题：
  - `原生植入-重打.ps1` 改为 UTF-8 with BOM，Windows PowerShell 5.1 下不再因中文乱码报语法解析错误；
  - 安装目录自动探测（运行中进程 → 同目录 `config.json` → 桌面/开始菜单快捷方式 → 注册表卸载项 → 常见路径），支持 `-InstallDir` 手动指定；
  - 词典优先读取脚本同目录的 `zh-CN.js`（新机不再因缺少 `%LOCALAPPDATA%\GitHubCopilotChinese\zh-CN.js` 报错）；
  - 备份与工作目录改为脚本所在目录，不再硬编码维护者本机路径；自动创建 `_work\native_patch`；
  - 检测到 `github.exe` 已是原生植入版时自动跳过，避免二次注入；
  - 未安装 Node.js 时给出明确中文提示；修复 PowerShell 5.1 下 `node` 非零退出被直接中断且无具体报错的问题。
- 补齐包内许可与说明文件；清理工具脚本中硬编码的个人路径（`patch_native.js`、`verify_native.js` 默认值改为相对脚本目录）。
- 实测（原版 `github.exe` + 无汉化 AppData 模拟新机）：
  - 原生植入：Windows PowerShell 5.1 一次通过，产物 SHA-256 `53836315…5787` 与 zh.12 一致，重复执行自动跳过；直接启动即中文，探针 539/539、46/46、22/22，运行时异常/console.error/Log error 均为 0；
  - 启动器外挂：`启动汉化版.cmd` 正常注入 `1.8.0-zh.12`，界面中文，驱动命令面板/设置/健康检查后异常 0，快捷方式未被改动。

## 1.8.0-zh.12（2026-12-24）

- 运行时巡检补漏，新增 `b23.json` 10 条（净增 8 条，词典 5,551 → 5,559 条）：`Model & reasoning`、`Your repositories`、`Suggestions`、`Session:`、`Weekly limit`、`Session limit`、`Usage hidden`、`No plan limit`、`Create from…`、`Open on GitHub`。
- 新增动态规则：`X mode details`、`Create session from pull requests, branches, or issues in X`、`Open repository X`、`Use “X” to…`、`Session: X`、`Weekly|Session limit: Y used`、`Weekly|Session limit: Usage hidden`、`X quota: Y used`、`X quota: No plan limit`、`X quota: Usage hidden`。
- 复核：全表 1,854 个资源解码 0 失败，错误测试 0 异常 / 0 console 错误。

## 1.8.0-zh.10（2026-12-24）

- 补全 Copilot Fusion 档位说明与读屏/aria 整句、输入框「+」菜单（`Connect apps`、`Session…`、`Files…`、`Folder…`、`Add from OneDrive…`、`Add from X…` 动态规则）及输入框其他英文，新增 `b21.json` 26 条 + `b22.json` 12 条（词典 5,513 → 5,551 条）。
- 复核：探针 `verify_zh10` 46/46 通过，实机 UI 复核「+」菜单与 Fusion 弹层均为中文。

## 1.8.0-zh.8（2026-12-24）

- 全量漏译巡检：补齐命令面板 458 条未译命令名与 33 条中英混杂命令名（764 条命令名全部有中文），并补设置页、健康检查页文案；新增 `b20.json` 524 条（词典 4,998 → 5,513 条）。
- 增强动态规则：配额/限额、`Open preferences, X`、模型提供商状态、运行时版本告警、`PID X (current)`；重写 `Add` 规则消除中英混杂。
- 复核：探针 `verify_zh8` 539/539 通过，命令名探针 0 未译。

## 1.8.0-zh.7（2026-12-24）

- 补全扩展/插件/技能/连接器/画布/MCP 空状态（新增 3 条 `fragmentZh` 片段规则）、添加账户菜单与健康检查·数据库整段说明；新增 `b19.json` 52 条（词典 4,947 → 4,998 条）。
- 新增动态规则：`N canonical index(es) is/are outside automatic repair coverage.`、`Copilot Fusion( · Standard)?, model and reasoning, Ctrl + Shift + E`。

## 1.8.0-zh.6（2026-12-24）

- 补全 Copilot Fusion 弹层、Dreaming 页、技能/审批/仓库选择、自动化弹窗（时间、触发器、工具选择器、AI credit limits）、画布与技能弹窗、MCP 空状态整句等；新增 `b18.json` 112 条（词典 4,840 → 4,947 条）。
- 新增动态规则：`Time of day, X`、`N tools selected`、`Install canvas...`、`Install skill...`。

## 原生植入版（2026-12-24，词典 1.8.0-zh.5）

- 把 `zh-CN.js` 直接并入 `github.exe` 内嵌资源 `/first-paint-theme.js`，新增 PE 节 `.zdata` 并改写资源表指针；直接启动 `github.exe` 即中文，启动器不再是必需项。
- 新增 `原生植入-重打.ps1`、`patch_native.js`、`verify_native.js`；原版 `github.exe` SHA-256 `85CFF8C1…9C6`，植入后 `53836315…5787`。

## 1.8.0-zh.5（2026-12-24）

- 补全插件市场 `/extensions` 卡片说明 463 条源文（`b13`～`b17`），新增 5 条动态规则（`Install: X`、`Install X`、`New session for X`、`X, new session`、`Plugin: X`）与 MCP 连接器模板句规则；词典 4,372 → 4,840 条。
- 全量滚动采集 592 张卡片 / 546 条唯一说明，全部含中文，无纯英文说明。

## 1.8.0-zh.4 / zh.3 / zh.2

- **zh.4**：补齐插件市场 MCP 连接器说明模板（31 条常见连接器引导句译文与 `MCP Servers · ` 前缀规则）。
- **zh.3**：按实机截图补全设置页、仓库/项目空状态、新会话引导页、扩展市场页；修复单词级/片段词典造成的中英混杂（整句替换、逐词动画 span、延时补扫）；新增系统托盘原生菜单汉化（拦截 Tauri 菜单 IPC）。
- **zh.2**：首批 1.8.0 新界面词条（设置、引导、扩展等）。

## 1.3.0 原版

- 社区词典 2,094 条（来自上游 `Jensen-Yao/copilot-app-zh` v1.3.0 / `khiqwq/github-copilot-app-chinese`），启动器 `GitHubCopilotChinese.exe` v1.3.0。