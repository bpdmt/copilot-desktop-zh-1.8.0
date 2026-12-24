# 安全与风险说明

## 支持版本

仅对 GitHub Copilot 桌面版 **1.8.0**（Windows x64）与汉化版本 **1.8.0-zh.12** 提供支持。其他 Copilot 版本的原生补丁会因资源表布局不匹配而校验失败（不会写回），请勿混用。

## 已知风险

1. **修改 `github.exe` 导致数字签名失效**：原生植入会改写 `github.exe` 的资源指针并新增 `.zdata` 节，GitHub 的 Authenticode 签名随之失效，可能触发 Windows SmartScreen 或安全软件提示。这是预期行为，本地运行不受影响；如不放心请使用启动器外挂方式（不修改 exe）。
2. **应用自动更新覆盖补丁**：Copilot 更新会用官方英文 exe 覆盖本机 `github.exe`，需要重新运行 `原生植入-重打.ps1`。
3. **启动器调试端口**：启动器外挂方式启动时会为 WebView2 开启一个随机本地调试端口用于注入汉化脚本，仅在应用运行期间存在；如对本地端口敏感，请改用原生植入方式或不要运行启动器。
4. **本地数据**：启动器会在 `%LOCALAPPDATA%\GitHubCopilotChinese\` 写入 `launcher.log`、`untranslated-report.json/.txt`、配置与运行时文件，均为本地文件，不会上传；其中可能包含界面文案、用户名或仓库名，分享日志前请先脱敏。
5. **版本与备份**：原生植入前请确认已退出 Copilot（含托盘）。脚本会自动备份原 exe 到脚本目录 `backup\native-repatch-<时间戳>\github.exe.before`，请勿删除备份直到确认使用正常。
6. **非商业许可**：本项目按 PolyForm Noncommercial License 1.0.0 提供，禁止商业使用、付费分发或打包进商业产品。

## 本工具不会做的事

- 不会索取或读取你的 GitHub 账号密码、Token、Copilot 订阅凭据；
- 不会修改 Copilot 的授权、计费或模型请求，仅替换界面展示文案；
- 不会上传你的会话内容、代码或日志到任何服务器；
- 不会绕过 Copilot 的订阅/授权校验。

## 报告安全问题

- 发现脚本注入、命令执行、路径处理等安全问题时，请通过 GitHub 仓库的 **Security → Report a vulnerability**（私密安全公告）或仓库 Issue 联系维护者；请勿在公开 Issue 中粘贴含个人路径、用户名、Token 的日志或截图。
- 若是 GitHub Copilot 应用本身的安全问题，请向 GitHub 官方渠道报告。