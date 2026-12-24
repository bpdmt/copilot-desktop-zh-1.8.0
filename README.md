# GitHub Copilot 桌面版 1.8.0 中文本地化包（非官方）

给 **GitHub Copilot 桌面版 1.8.0（Windows x64）** 使用的简体中文汉化包：词典 5,559 条 + 动态句式规则，提供两种生效方式——**启动器外挂（零侵入、解压即用）** 与 **原生植入（改写 `github.exe` 内嵌资源，直接双击即中文）**。

> ⚠️ **非官方项目声明**
> - 本项目为非官方社区项目，与 GitHub, Inc. 无任何关联，未获其认可或背书。GitHub、GitHub Copilot 是 GitHub, Inc. 的商标。
> - 仅限**个人非商业用途**，遵循上游 [PolyForm Noncommercial License 1.0.0](LICENSE)，禁止付费分发、打包进商业产品或作为付费服务的一部分。
> - 原生植入会修改你本机的 `github.exe`，导致其 GitHub 数字签名失效，可能触发 SmartScreen 提示；应用自动更新会覆盖补丁。操作前请自行备份，风险自负。
> - 本仓库**不包含** GitHub Copilot 本体、`github.exe`、官方安装包或已修改的 exe，请自行从官方渠道安装 GitHub Copilot 桌面版 1.8.0。

![汉化效果截图](screenshots/实测截图-1.8.0汉化.png)

## 支持范围

| 项目 | 说明 |
|---|---|
| 适配版本 | GitHub Copilot 桌面版 **1.8.0**（Windows x64） |
| 汉化版本 | `1.8.0-zh.12`（2026-12-24，词典 5,559 条 + 动态规则） |
| 原版 `github.exe` 参考 SHA-256 | `85CFF8C1C1C391E89ECE2BB72FEE33A2E3E908C0224B868E9D348F48D30FE9C6` |
| 原生植入后参考 SHA-256 | `53836315287C422C22403C67CD365C7D75CA1DB1B00B6D66654E8DEBB4C75787` |
| 系统要求 | Windows 10/11 x64 |
| 方式 A 启动器外挂 | 无需额外依赖，解压即用 |
| 方式 B 原生植入 | 需要本机已安装 [Node.js](https://nodejs.org/)（PowerShell 5.1 / 7 均可） |

## 下载与安装

到本仓库 **Releases** 页面下载 `Copilot汉化包-1.8.0.zip`（内含启动器 `GitHubCopilotChinese.exe`、词典、脚本、许可与说明；仓库源码不含启动器二进制）。解压到任意目录后，二选一：

### 方式 A：启动器外挂（推荐先试，零侵入）

不修改 `github.exe`，通过启动器带 WebView2 调试端口拉起应用并注入汉化词典。

1. 若 Copilot 不在默认路径 `D:\GitHub Copilot\github.exe`，编辑解压目录下的 `config.json`，把 `appPath` 改成你的 `github.exe` 实际路径。
2. 双击 `启动汉化版.cmd`（或直接运行 `GitHubCopilotChinese.exe`）。
3. 启动器会自动创建 `%LOCALAPPDATA%\GitHubCopilotChinese\`，写入 `launcher.log` 与未翻译文案报告 `untranslated-report.json/.txt`；不会修改桌面或开始菜单快捷方式。
4. 使用说明详见包内 [`使用说明.md`](使用说明.md)。

> 实测：在“原版 `github.exe` + 无 `%LOCALAPPDATA%\GitHubCopilotChinese`”的未汉化环境中，启动器成功注入 `1.8.0-zh.12`，界面中文，驱动命令面板/设置/健康检查后运行时异常 0。

### 方式 B：原生植入（改 `github.exe` 本体）

把 `zh-CN.js` 以 Brotli 并入 `github.exe` 内嵌资源 `/first-paint-theme.js`，新增只读 PE 节 `.zdata` 并改写资源表指针。植入后**直接双击原快捷方式或 `github.exe` 即为中文**，不需要启动器、不占调试端口。

1. 确认已安装 Node.js（`node -v` 可用）并完全退出 GitHub Copilot（含托盘）。
2. 在解压目录打开 PowerShell（Windows PowerShell 5.1 或 PowerShell 7 均可），运行：

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\原生植入-重打.ps1
   ```

   安装目录不在默认位置时可手动指定：

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\原生植入-重打.ps1 -InstallDir "D:\GitHub Copilot"
   ```

3. 脚本会依次：自动探测 Copilot 安装目录 → 结束相关进程 → 把当前 exe 备份到 `backup\native-repatch-<时间戳>\github.exe.before` → 调用 `原生植入工具\patch_native.js` 打补丁 → 用 `verify_native.js` 静态校验 → 写回 `github.exe`。
4. 若当前 `github.exe` 已是原生植入版，脚本会自动跳过，不会二次注入；若校验失败不会写回安装目录。

> 实测：Windows PowerShell 5.1 全新状态一次通过，产物 SHA-256 与上表一致；直接启动应用为中文，界面探针与运行时错误测试全部通过。

## 应用更新后 / 回退 / 卸载

- **应用自动更新后**：更新会把 `github.exe` 覆盖回官方英文版，重新运行 `原生植入-重打.ps1` 即可；启动器方式不受影响，继续用 `启动汉化版.cmd` 启动。
- **回退英文原版**：完全退出 Copilot 后，把脚本生成的 `backup\native-repatch-<时间戳>\github.exe.before` 复制回安装目录的 `github.exe`；或重新安装/更新官方 Copilot 恢复原版 `github.exe`。
- **卸载启动器**：退出应用，删除解压目录与 `%LOCALAPPDATA%\GitHubCopilotChinese\` 即可；启动器不会改写系统文件。
- **回退词典版本**：替换 `zh-CN.js` 为所需版本（注意 `zh-CN.js` 需与注入脚本/原生补丁版本配套）。

## 文件清单

| 文件 | 说明 |
|---|---|
| `zh-CN.js` | 词典 + 注入脚本（`1.8.0-zh.12`，5,559 条 + 动态规则） |
| `启动汉化版.cmd` | 方式 A：启动器外挂入口 |
| `config.json` | 启动器配置（`appPath`、语言、是否采集漏译、审计间隔） |
| `GitHubCopilotChinese.exe` | 上游 `Jensen-Yao/copilot-app-zh` v1.3.0 启动器（**仅随 Releases 压缩包分发**，未提交到 Git 仓库） |
| `原生植入-重打.ps1` | 方式 B：原生植入脚本（UTF-8 with BOM，兼容 PowerShell 5.1/7） |
| `原生植入工具\patch_native.js` | PE / 内嵌资源补丁脚本 |
| `原生植入工具\verify_native.js` | 植入结果静态校验脚本 |
| `使用说明.md` | 用户使用说明 |
| `LICENSE` / `NOTICE.md` / `CREDITS.md` | 许可、归属声明与致谢 |
| `CHANGELOG.md` / `SECURITY.md` / `CONTRIBUTING.md` | 变更记录、安全说明与贡献指南 |
| `screenshots\` | 实测截图 |

## 已知限制与风险

- **数字签名失效**：原生植入改写 `github.exe` 后，其 GitHub Authenticode 签名失效，本地运行不受影响，但可能触发 SmartScreen 或安全软件提示。
- **版本绑定**：原生补丁按 GitHub Copilot 桌面版 1.8.0 的 PE 资源表区间定位，其他版本会校验失败且不会写回，请勿跨版本使用。
- **应用更新覆盖**：自动更新会还原本机 `github.exe`，更新后需重打。
- **外部依赖**：方式 B 依赖 Node.js；方式 A 不依赖。
- **界面覆盖**：品牌名、模型名、用户名、仓库名、路径等数据项保留原文；极低频或纯内部调试文案可能仍为英文，可查看 `untranslated-report.txt` 或在应用内按 `Ctrl+Shift+R` 重载/等待下一次补扫。
- **网络与隐私**：启动器仅在本地通过随机调试端口注入并写入本地日志/报告，不上传数据；但请勿把包含个人路径、用户名或仓库名的日志/截图直接贴到 Issue。

## 常见问题

**Q：双击 `原生植入-重打.ps1` 没反应或报脚本解析错误？**
A：请在 PowerShell 中按上文命令执行，确认脚本为 UTF-8 with BOM（发布包中的版本已处理），并确认本机已安装 Node.js。

**Q：原生植入后想换回启动器方式？**
A：先用备份的 `github.exe.before` 还原官方 exe，再运行 `启动汉化版.cmd`；或直接继续使用原生植入版，二者不冲突。

**Q：启动器方式每次启动都会创建 `%LOCALAPPDATA%\GitHubCopilotChinese\`？**
A：是的，用于存放日志、遗漏报告与运行时副本，卸载时可直接删除。

**Q：为什么仓库里没有 `GitHubCopilotChinese.exe`？**
A：该文件是上游发布的可执行二进制（约 34 MB），不提交进 Git 历史，随 Releases 附件分发，版权归上游作者所有，遵循 PolyForm Noncommercial 1.0.0。

## 许可与致谢

- 本项目及其上游启动器/词典均按 [PolyForm Noncommercial License 1.0.0](LICENSE) 提供，**仅限非商业用途**。完整必附声明见 [NOTICE.md](NOTICE.md)。
- 启动器与 1.3.0 社区词典来自 [Jensen-Yao/copilot-app-zh](https://github.com/Jensen-Yao/copilot-app-zh) v1.3.0（上游 [khiqwq/github-copilot-app-chinese](https://github.com/khiqwq/github-copilot-app-chinese)），版权归原作者所有。
- 1.8.0 增量词条、动态规则、原生植入脚本与文档由本仓库维护者补充，详见 [CREDITS.md](CREDITS.md) 与 [CHANGELOG.md](CHANGELOG.md)。