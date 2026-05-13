# PROJECT.md — project1

## 项目概述

测试 Vibeforge 框架能力的中型业务流程应用。

## 技术栈

| 层 | 技术 |
|---|---|
| 前端 | React 19 + TypeScript + Vite + shadcn/ui |
| 后端 | Hono (Node.js) + TypeScript |
| 数据库 | PostgreSQL + Prisma 7 |
| API 风格 | tRPC (端到端类型安全) |
| 部署 | Docker Compose (本地开发) |
| 测试 | Vitest (前端) + Vitest (后端) |
| 包管理 | pnpm |

## 架构

```
┌──────────────┐     tRPC      ┌──────────────┐
│   React SPA  │ ◄──────────► │   Hono API   │
│  (Vite dev)  │   HTTP/WS    │   (Node.js)  │
│   :5173      │              │   :3000      │
└──────────────┘              └──────┬───────┘
                                     │
                              ┌──────▼───────┐
                              │  PostgreSQL  │
                              │   :5432      │
                              └──────────────┘
```

## 模块地图

(功能开发后更新)

## 决策记录

| 日期 | 决策 | 原因 |
|------|------|------|
| 2026-05-13 | React + Hono + tRPC 技术栈 | 前后端 TS 类型安全，学习成本低 |
| 2026-05-13 | Docker Compose 本地部署 | 便于测试完整链路 |
| 2026-05-13 | FlowDesk 工单管理系统 | 用户 UI 设计确定名称和深色液态玻璃风格 |
| 2026-05-13 | 3 角色 RBAC + 4 状态工单流转 | 覆盖完整权限和业务流程 |
| 2026-05-13 | HOLD SCOPE — CEO 审视通过 | 范围适中，社交登录/富文本/SLA 计时器延后 |
| 2026-05-13 | 设计索引 ticket-management | specs/ticket-management/DESIGN.md |

## 规范

- 代码风格: ESLint + Prettier (默认配置)
- 提交: Conventional Commits
- 开发流程: Vibeforge 5 阶段流水线 (SPEC → PLAN → BUILD → REVIEW → SHIP)
