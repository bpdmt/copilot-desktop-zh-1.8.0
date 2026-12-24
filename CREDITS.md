# 致谢与来源

## 上游项目

| 项目 | 作者 | 说明 | 许可 |
|---|---|---|---|
| [Jensen-Yao/copilot-app-zh](https://github.com/Jensen-Yao/copilot-app-zh) v1.3.0 | Jensen-Yao | 启动器 `GitHubCopilotChinese.exe`（构建自上游源码）、运行时注入与审计工作流、1.3.0 社区词典基线 | PolyForm Noncommercial 1.0.0 |
| [khiqwq/github-copilot-app-chinese](https://github.com/khiqwq/github-copilot-app-chinese) | khiqwq | 最早的 Copilot App 运行时汉化项目与词典（1.3.0 社区词典 2,094 条由此演化而来） | PolyForm Noncommercial 1.0.0 |

上游必附声明（版权 © 2026 khiqwq，仅限非商业使用）完整保留在 [`NOTICE.md`](NOTICE.md)，许可全文见 [`LICENSE`](LICENSE)。

## 本汉化包新增内容

- **GitHub Copilot 桌面版 1.8.0 增量词条**：在社区词典基础上补充 1.8.0 新界面文案，词典合计 5,559 条（含设置页、命令面板 764 条命令名、扩展市场、健康检查、自动化、画布/技能弹窗、Copilot Fusion 档位说明等）。
- **动态句式规则**：模型/档位说明、配额与限额、通知/模式详情、Add/Install/Open/Session 类句式、空列表拼接句 `You don’t have any … installed.`、启动补扫与逐词动画整段替换等。
- **原生植入工具**：`原生植入-重打.ps1`、`原生植入工具\patch_native.js`（向 `github.exe` 的 `/first-paint-theme.js` 内嵌资源追加词典并新增 `.zdata` PE 节）、`原生植入工具\verify_native.js`（静态校验全表资源可解码）。
- **文档与打包**：`使用说明.md`、`README.md`、`CHANGELOG.md`、`SECURITY.md`、`CONTRIBUTING.md` 及新机修复版打包脚本。

## 商标声明

GitHub、GitHub Copilot 是 GitHub, Inc. 的商标。本项目为非官方社区项目，与 GitHub, Inc. 无任何关联，亦未获其认可或背书。