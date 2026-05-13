# CLAUDE.md — project1

本项目使用 Vibeforge 开发框架。

## 硬规则
1. 禁止跳过流程直接写代码。先 spec 再 plan 再 code。
2. 每个功能在 specs/<feature>/ 下保留完整文档。
3. 隔离开发: 在 git worktree 中实现。
4. TDD: 先写失败测试再写实现。
5. 未经审查的代码不能合并。

## 工作流
- /vibe "需求" → 全自动 5 阶段流水线
- /fix "Bug" → Bug 修复流水线
- /continue → 恢复上次工作
