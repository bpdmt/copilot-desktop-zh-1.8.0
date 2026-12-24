# 贡献指南

感谢关注本项目！提交 Issue 或 Pull Request 前请阅读以下约定。

## 提交 Issue

请尽量附上：

- Windows 版本、GitHub Copilot 桌面版版本（如 1.8.0）、汉化包版本（如 `1.8.0-zh.12`）；
- 使用的是方式 A（启动器外挂）还是方式 B（原生植入）；
- 问题现象、复现步骤，以及必要的日志片段（`launcher.log`、`untranslated-report.txt` 或报错截图）；
- **务必先脱敏**：删除个人路径、GitHub 用户名、仓库名、Token 等敏感信息。

## 提交 Pull Request

1. 一个 PR 只做一件明确的事（补词条 / 修脚本 / 改文档），说明改动原因与影响范围；
2. **不要提交任何二进制文件**：不要提交 `github.exe`、`GitHubCopilotChinese.exe`、安装包、`backup/`、`_work/`、`untranslated-report.*`、`launcher.log` 等；发布包走 Releases；
3. 词典/规则改动请保持与现有 `zh-CN.js` 相同的结构与格式，并在 PR 中说明新增条数、涉及界面与自测方式；
4. 脚本改动需通过 `node --check` 语法检查，并在本机实测（如涉及原生植入，请说明 PowerShell 5.1/7 下的验证结果）；
5. 不要修改 `LICENSE` 与 `NOTICE.md` 中的上游版权与许可声明；
6. 提交 PR 即表示你同意你的贡献按本仓库的 PolyForm Noncommercial License 1.0.0 提供，且确认你有权提交相关内容。

## 开发提示

- 词典与注入脚本：`zh-CN.js`；
- 原生植入：`原生植入-重打.ps1` → `原生植入工具\patch_native.js` → `原生植入工具\verify_native.js`；
- 应用更新后请先在本地确认版本与 PE 资源表布局，再调整补丁偏移；
- 请勿在提交内容中保留本机绝对路径或个人信息。