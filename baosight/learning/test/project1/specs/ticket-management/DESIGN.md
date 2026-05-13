# DESIGN.md — FlowDesk 工单管理系统

## 功能描述

前后端分离的工单管理系统 **FlowDesk**，支持用户注册登录、工单创建/分配/状态流转、评论和附件上传。3 角色 RBAC：管理员（ADMIN）、处理人（AGENT）、普通用户（USER）。

**UI 风格**：深色模式 iOS 液态玻璃风格 — 深蓝黑底色 + 半透明毛玻璃面板 + 柔和蓝紫高光 + 大圆角胶囊组件。

## 数据模型

### Prisma Schema

```prisma
enum Role {
  ADMIN
  AGENT
  USER
}

enum Priority {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum Status {
  PENDING       // 待处理
  IN_PROGRESS   // 处理中
  RESOLVED      // 已解决
  CLOSED        // 关闭
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  username     String   @unique
  passwordHash String
  role         Role     @default(USER)
  avatar       String?
  position     String?  // 岗位，如"高级工程师"
  department   String?  // 部门/组别，如"网络组"
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  createdTickets  Ticket[]    @relation("creator")
  assignedTickets Ticket[]    @relation("assignee")
  comments        Comment[]
  attachments     Attachment[]
}

model Ticket {
  id          String   @id @default(cuid())
  title       String
  description String   @db.Text
  category    String   @default("其他")  // 分类：设备故障、网络问题、软件问题等
  priority    Priority @default(MEDIUM)
  status      Status   @default(PENDING)
  dueDate     DateTime?                 // 截止时间
  creatorId   String
  creator     User     @relation("creator", fields: [creatorId], references: [id])
  assigneeId  String?
  assignee    User?    @relation("assignee", fields: [assigneeId], references: [id])
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  comments    Comment[]
  attachments Attachment[]
}

model Comment {
  id        String   @id @default(cuid())
  content   String   @db.Text
  ticketId  String
  ticket    Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  authorId  String
  author    User     @relation(fields: [authorId], references: [id])
  createdAt DateTime @default(now())
}

model Attachment {
  id         String   @id @default(cuid())
  filename   String
  path       String
  mimetype   String
  size       Int
  ticketId   String
  ticket     Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  uploaderId String
  uploader   User     @relation(fields: [uploaderId], references: [id])
  createdAt  DateTime @default(now())
}
```

## API 设计

### tRPC Router 结构

```
appRouter
├── auth
│   ├── register    (input: {email, username, password}) → {user, accessToken, refreshToken}
│   ├── login       (input: {email, password}) → {user, accessToken, refreshToken}
│   ├── refreshToken (input: {refreshToken}) → {accessToken, refreshToken}
│   └── me          () → User (requires auth)
│
├── ticket
│   ├── stats       () → { todayNew, pending, inProgress, closed }  // 仪表盘统计卡片
│   ├── list        (input: {status?, priority?, assigneeId?, category?, search?, page?, pageSize?}) → {items, total}
│   ├── byId        (input: {id}) → Ticket (with creator, assignee, comments, attachments)
│   ├── create      (input: {title, description, category?, priority?, dueDate?}) → Ticket
│   ├── update      (input: {id, title?, description?, category?, priority?, status?, assigneeId?, dueDate?}) → Ticket
│   ├── delete      (input: {id}) → void (ADMIN only)
│   └── suggestAssignees () → User[]  // 推荐分配人列表（按负载排序）
│
├── comment
│   ├── create      (input: {ticketId, content}) → Comment
│   └── list        (input: {ticketId}) → Comment[]
│
├── attachment
│   ├── upload      (input: FormData {file, ticketId}) → Attachment
│   ├── list        (input: {ticketId}) → Attachment[]
│   └── delete      (input: {id}) → void
│
└── user            (ADMIN only)
    ├── list        () → User[]
    └── updateRole  (input: {userId, role}) → User
```

### 认证方案

- JWT access token (15min) + refresh token (7d)
- Token 存储在 httpOnly cookie 或 Authorization header
- 密码 bcrypt 哈希

## 权限矩阵

| 操作 | ADMIN | AGENT | USER |
|------|-------|-------|------|
| 注册 | ✅ | ✅ | ✅ |
| 登录 | ✅ | ✅ | ✅ |
| 创建工单 | ✅ | ✅ | ✅ |
| 查看所有工单 | ✅ | ✅ | ❌ |
| 查看自己工单 | ✅ | ✅ | ✅ |
| 分配工单 (改 assigneeId) | ✅ | ❌ | ❌ |
| 更新工单（标题/描述/优先级） | ✅ | ❌ | ❌ |
| 推进状态 (自己负责的工单) | ✅ | ✅ | ❌ |
| 关闭工单 (自己创建的工单) | ✅ | ❌ | ✅ |
| 删除工单 | ✅ | ❌ | ❌ |
| 评论（自己相关工单） | ✅ | ✅ | ✅ |
| 上传附件（自己相关工单） | ✅ | ✅ | ✅ |
| 删除附件（自己上传的） | ✅ | ✅ | ✅ |
| 管理用户（改角色） | ✅ | ❌ | ❌ |

## 状态机

```
PENDING ──→ IN_PROGRESS ──→ RESOLVED ──→ CLOSED
```

### 转换规则

| 从 | 到 | 谁可以 |
|----|----|--------|
| PENDING | IN_PROGRESS | ADMIN / 分配的 AGENT |
| IN_PROGRESS | RESOLVED | ADMIN / 分配的 AGENT |
| RESOLVED | CLOSED | ADMIN / 工单创建者 (USER) |

- 不可跨状态跳转
- 不可退行到前序状态
- CLOSED 状态不可再变更

## 设计系统

### 色彩

| 用途 | 色值 | 说明 |
|------|------|------|
| 页面底色 | `#0a0e17` → `#111827` | 深蓝黑渐变背景 |
| 主卡片/面板 | `rgba(22, 27, 38, 0.75)` | 半透明玻璃面板 |
| 侧边栏 | `rgba(18, 22, 32, 0.85)` | 深色半透明 |
| 面板边框 | `rgba(255,255,255,0.08)` | 微弱白边 |
| 面板高光 | `rgba(255,255,255,0.04)` | 顶部微弱高光 |
| 主按钮 | `linear-gradient(135deg, #6b6dfc, #8b5cf6)` | 蓝紫渐变 |
| 文字主色 | `#e4e7ee` | 冷白 |
| 文字次色 | `#8b93a5` | 烟灰 |
| 输入框底 | `rgba(255,255,255,0.05)` | 微弱填充 |

### 玻璃面板通用样式

```css
.glass-panel {
  background: rgba(22, 27, 38, 0.75);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}
```

### 排版

- 系统字体栈：`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- 标题：600 weight, 冷白色
- 正文：400 weight, 烟灰色
- 数据数字：`font-feature-settings: "tnum"`（等宽数字）

### 圆角与间距

- 大面板：16px 圆角
- 按钮/输入框：10px 圆角
- 胶囊标签：full 圆角
- 卡片间距：20-24px

## 前端设计

### 系统名称

**FlowDesk** — 工单管理系统

### 页面路由

| 路径 | 页面 | 权限 |
|------|------|------|
| /login | 登录/注册页（Tab 切换） | 公开 |
| /dashboard | 工单仪表盘 | 需登录 |
| /tickets/new | 创建工单 | 需登录 |
| /tickets/:id | 工单详情 | 需登录 |
| /admin/users | 用户管理 | ADMIN |
| /settings | 设置页 | 需登录 |

### 整体布局结构

```
┌──────────────────────────────────────────────┐
│  Layout（深色背景 + 模糊光影）                  │
│  ┌──────────┬────────────────────────────────┤
│  │ Sidebar  │  Header（搜索栏 + 通知 + 按钮）  │
│  │ (窄栏)   │  ────────────────────────────── │
│  │ Logo     │                                │
│  │ Nav      │  Page Content                  │
│  │ Items    │  （玻璃面板内容区）               │
│  │          │                                │
│  │ User     │                                │
│  │ Card     │                                │
│  └──────────┴────────────────────────────────┘
└──────────────────────────────────────────────┘
```

### 组件树

```
App
├── LoginPage（无侧边栏）
│   ├── GlassDecorPanel（左侧抽象玻璃装置艺术）
│   └── AuthCard
│       ├── AuthTabs（登录 | 注册）
│       ├── LoginForm / RegisterForm
│       ├── SocialLogin（Google / Microsoft）
│       └── FooterLink
│
├── Layout（玻璃侧边栏 + 主内容区）
│   ├── Sidebar
│   │   ├── LogoBlock（FlowDesk + 图标）
│   │   ├── NavMenu（仪表盘 / 工单 / 分配 / 团队 / 设置）
│   │   └── UserCard（头像 + 姓名 + 角色）
│   │
│   ├── Header
│   │   ├── SearchBar（搜索工单编号/标题/请求人）
│   │   ├── NotificationBell
│   │   └── CreateTicketButton（"+ 创建工单"）
│   │
│   └── PageContent
│       ├── DashboardPage
│       │   ├── StatCards（4 张统计卡片）
│       │   │   └── StatCard（图标 + 数字 + 趋势箭头）
│       │   ├── FilterBar（胶囊筛选器）
│       │   │   ├── StatusFilter
│       │   │   ├── PriorityFilter
│       │   │   ├── AssigneeFilter
│       │   │   ├── DateFilter
│       │   │   ├── ResetButton
│       │   │   └── SearchInput
│       │   └── TicketTable
│       │       ├── TableHeader（工单编号/标题/状态/优先级/请求人/分配人/创建时间）
│       │       └── TableRow（每行：状态胶囊 + 优先级圆点 + 头像 + 时间）
│       │
│       ├── TicketNewPage（三栏结构）
│       │   ├── MainForm（中间主表单）
│       │   │   ├── TitleInput
│       │   │   ├── CategorySelect + PrioritySelect + DueDatePicker（三列）
│       │   │   ├── RichTextEditor（工具栏 + 描述区 + 字数统计 0/2000）
│       │   │   └── AttachmentDropzone（虚线边框 + 云图标 + 拖拽提示 + 格式说明）
│       │   ├── SidePanel（右侧分配建议面板）
│       │   │   ├── RecommendedAssignee（头像 + 岗位 + 组别 + 负载条）
│       │   │   ├── OtherAssignees（其他可选成员列表）
│       │   │   └── SLAInfo（响应 2h / 解决 8h）
│       │   └── ActionBar（取消 + 提交工单）
│       │
│       ├── TicketDetailPage（三栏结构）
│       │   ├── TopBar（返回 + 工单编号标题 + 状态标签 + 更多操作）
│       │   ├── MetaInfo（创建人 + 创建时间 + 分类 + 优先级）
│       │   ├── StatusProgressBar（待处理→处理中→已解决→已关闭）
│       │   ├── DescriptionCard（问题描述正文）
│       │   ├── AttachmentCards（文件图标 + 文件名 + 大小 + 下载）
│       │   ├── CommentSection
│       │   │   ├── CommentInput（"按 Enter 发送，Shift+Enter 换行"）
│       │   │   └── CommentList
│       │   │       └── CommentCard（头像 + 姓名 + 时间 + 状态标签 + 内容）
│       │   └── InfoSidebar（右侧工单信息）
│       │       ├── AssigneeInfo（分配人）
│       │       ├── DueDate
│       │       ├── SLATimers（响应 SLA / 解决 SLA）
│       │       └── ActionButtons（指派工单 / 更新状态 / 关闭工单）
│       │
│       └── AdminUsersPage
│           └── UserTable（头像 + 姓名 + 邮箱 + 角色下拉 + 操作）
```

---

### 页面一：登录/注册页

**布局**：横向双栏。左侧抽象玻璃装饰，右侧 AuthCard。

```
┌──────────────────────────────────────────────────┐
│  ┌──────────────┐   ┌─────────────────────────┐  │
│  │              │   │   [ 登录 ] [ 注册 ]      │  │
│  │  抽象玻璃     │   │                         │  │
│  │  装饰图形     │   │   邮箱 ┌──────────────┐  │  │
│  │  (圆环/圆柱  │   │       │              │  │  │
│  │   /弧形)    │   │   密码 ┌──────────────┐  │  │
│  │              │   │       │              │  │  │
│  │              │   │   □ 记住我   忘记密码？  │  │
│  │              │   │                         │  │
│  │              │   │   [ ─── 登录 ─── ]       │  │
│  │              │   │                         │  │
│  │              │   │   ── 或 ──              │  │
│  │              │   │   [G] Google [M] MS     │  │
│  │              │   │                         │  │
│  │              │   │   还没有账号？立即注册    │  │
│  └──────────────┘   └─────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

**组件规格**：
- AuthTabs：两个 Tab 按钮，"登录"默认选中，选中态有底部指示条
- 输入框：深色半透明底，白色细边框，focus 时边框变蓝紫
- 登录按钮：全宽，蓝紫渐变，圆角 10px，hover 轻微提亮
- 社交登录：Google/Microsoft 描边小按钮，图标 + 品牌色

### 页面二：工单仪表盘

**布局**：左侧固定导航 + 顶部搜索 + 统计卡片 + 筛选器 + 数据表格

**Sidebar**（宽度约 240px）:
```
┌────────────────┐
│  ◆ FlowDesk    │  ← Logo + 系统名
│  工单管理系统   │
│                │
│  ● 仪表盘      │  ← 当前高亮（左侧指示条 + 半透明底色）
│  ○ 工单        │
│  ○ 分配        │
│  ○ 团队        │
│  ○ 设置        │
│                │
│  ┌────────────┐│
│  │ 头像 张明  ││  ← 用户信息卡片
│  │ 系统管理员  ││
│  └────────────┘│
└────────────────┘
```

**统计卡片**（横向 4 列）:
```
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ &#x1F4CB; 今日新增│ │ &#x23F3; 待处理 │ │ &#x1F504; 处理中 │ │ &#x2705; 已关闭 │
│   28      │ │   32      │ │   18      │ │   56      │
│ ↑ 较昨日  │ │ ↑ 较昨日  │ │ ↓ 较昨日  │ │ ↑ 较昨日  │
│   +12%    │ │   +8%     │ │   -5%     │ │   +15%    │
└──────────┘ └──────────┘ └──────────┘ └──────────┘
```

**筛选器**（胶囊按钮行）:
```
[ 状态 ▼ ]  [ 优先级 ▼ ]  [ 分配人 ▼ ]  [ 创建日期 ▼ ]  [ 重置 ]  ┌──────────────┐
                                                                    │ 🔍 搜索工单.. │
                                                                    └──────────────┘
```

**工单表格**:
```
┌──────┬──────────────────────────┬────────┬──────┬────────┬────────┬──────────────┐
│ 编号 │ 标题                     │ 状态   │ 优先级│ 请求人  │ 分配人  │ 创建时间      │
├──────┼──────────────────────────┼────────┼──────┼────────┼────────┼──────────────┤
│ 0512 │ 打印机无法连接网络        │ [待处理]│ ●高  │ 👤李想  │ 👤王强  │ 2025-05-12   │
│ 0511 │ 会议室投影仪故障          │ [处理中]│ ●中  │ 👤赵明  │ 👤陈晨  │ 2025-05-11   │
│ 0510 │ 电脑开机蓝屏              │ [已解决]│ ●高  │ 👤孙悦  │ 👤王强  │ 2025-05-10   │
│ 0509 │ 邮箱无法收发邮件          │ [已关闭]│ ●低  │ 👤周杰  │ 👤李娜  │ 2025-05-09   │
│ 0508 │ 网络访问缓慢              │ [处理中]│ ●中  │ 👤吴峰  │ 👤陈晨  │ 2025-05-08   │
└──────┴──────────────────────────┴────────┴──────┴────────┴────────┴──────────────┘
```

### 页面三：创建工单页

**布局**：三栏 — 侧边栏 + 主表单 + 分配建议面板

主表单字段：
1. **标题**（单行输入）
2. **分类 + 优先级 + 截止时间**（三列横向排列）
3. **描述**（富文本编辑器，顶部简化工具栏：B/I/U/列表/链接，底部字数 0/2000）
4. **附件**（虚线边框拖拽区，云图标，"拖拽文件到此处，或点击上传"，支持 jpg/png/pdf/docx/xlsx，≤20MB）

右侧分配建议面板：
- 标题「推荐分配」
- 推荐处理人卡片：王强 / 高级工程师 / 网络组 / 本周处理 12 件 / 负载 65%
- 其他可分配成员列表
- SLA 信息：响应 2h / 解决 8h

底部：取消（描边按钮）+ 提交工单（蓝紫渐变按钮）

### 页面四：工单详情页

**顶部**：返回箭头 +「WO-2025-0512 打印机无法连接网络」+ 状态标签 + 更多操作(···)

**元信息**：创建人 · 创建时间 · 分类 · 优先级

**状态进度条**（横向步骤条）:
```
  ● ─────── ○ ─────── ○ ─────── ○
待处理     处理中     已解决     已关闭
(当前)
2025/05/12
```

**问题描述卡片**：正文文本展示

**附件卡片**（文件列表）:
```
┌── ┌─────────────────────┐
│🖼│ 错误截图.png  1.2MB  │  ↓ 下载
└── └─────────────────────┘
┌── ┌─────────────────────┐
│📄│ 打印机日志.pdf 856KB │  ↓ 下载
└── └─────────────────────┘
```

**评论区**:
```
┌──────────────────────────────────────────┐
│ 添加评论                                  │
│ ┌──────────────────────────────────────┐ │
│ │ (按 Enter 发送，Shift+Enter 换行)     │ │
│ └──────────────────────────────────────┘ │
│                                    [发送] │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│ 👤 王强  2025-05-12 11:05  [处理中]      │
│ 正在检查网络配置和驱动服务，确认打印机     │
│ IP 地址是否正确...                        │
└──────────────────────────────────────────┘
```

**右侧信息栏**：
- 分配人
- 截止时间
- 响应 SLA / 解决 SLA
- 操作按钮：指派工单 / 更新状态 / 关闭工单（红底描边）

### 特殊组件规格

#### 状态标签（胶囊）

```css
.status-pending   { bg: rgba(139,150,170,0.15); color: #8b96aa; }  /* 待处理 灰蓝 */
.status-progress  { bg: rgba(107,109,252,0.15); color: #6b6dfc; }  /* 处理中 蓝 */
.status-resolved  { bg: rgba(34,197,94,0.15);  color: #22c55e; }   /* 已解决 绿 */
.status-closed    { bg: rgba(100,100,110,0.12); color: #6b7280; }  /* 关闭 灰 */
```

#### 优先级指示器

- 高：8px 红点 `#ef4444` + 文字
- 中：8px 橙黄点 `#f59e0b` + 文字
- 低：8px 绿点 `#22c55e` + 文字

#### 按钮

```css
.btn-primary {  /* 主操作：创建/提交/登录 */
  background: linear-gradient(135deg, #6b6dfc, #8b5cf6);
  color: white;
  border-radius: 10px;
  padding: 10px 24px;
  border: none;
}

.btn-secondary {  /* 次操作：取消/重置 */
  background: transparent;
  border: 1px solid rgba(255,255,255,0.15);
  color: #8b93a5;
  border-radius: 10px;
}

.btn-danger {  /* 危险操作：关闭工单/删除 */
  background: transparent;
  border: 1px solid rgba(239,68,68,0.4);
  color: #ef4444;
  border-radius: 10px;
}
```

#### 状态步骤条（详情页）

横向连接线 + 圆形节点。已完成节点蓝紫色实心，当前节点蓝紫描边 + 脉冲光圈，未开始节点灰色空心。

#### 头像

32px 圆形，带微弱白边。无头像时显示首字缩写（灰底白字）。

## 延后项（MVP 不做）

| 项目 | 原因 |
|------|------|
| Google/Microsoft 社交登录 | MVP 用邮箱密码登录足够 |
| 富文本编辑器（加粗/斜体等） | 先用 textarea，后续替换 |
| 分配推荐算法（按负载排序） | 先用简单 agent 列表 |
| SLA 计时器（实时倒计时） | 先用静态文本展示 |
| 通知铃铛实时推送 | 后续加 WebSocket |
| 忘记密码流程 | MVP 手动处理 |

## 错误状态处理

### 前端
- **401**：自动跳转登录页，保留原目标 URL
- **403**：显示权限不足提示，不展示越权操作的按钮
- **404**：显示「资源不存在」页面
- **500**：显示「服务器错误」提示，提供重试按钮
- **网络错误**：显示「网络连接失败」Toast，自动重试
- **表单校验**：前端校验（必填、长度、格式）+ 后端校验双重
- **加载态**：Skeleton 占位，列表骨架屏
- **空态**：列表为空时显示空状态插图和引导文案

### 后端
- tRPC 自带类型错误 → 统一 `TRPCError` 抛出
- 数据库唯一约束冲突 → 409 Conflict
- JWT 过期 → 401 Unauthorized
- 文件上传大小限制（20MB）→ 413 Payload Too Large
- 状态转换非法 → 400 Bad Request（含具体原因）

## 验收标准

### 认证
- [ ] 用户可注册（email + username + password）
- [ ] 用户可登录，拿到 JWT
- [ ] 未登录访问受保护路由 → 跳转登录
- [ ] Token 过期后可用 refresh token 续期
- [ ] 注册邮箱/用户名重复 → 提示错误

### 工单
- [ ] 任何登录用户可创建工单
- [ ] USER 只能看到自己的工单列表
- [ ] AGENT/ADMIN 可看到所有工单列表
- [ ] 列表支持按状态、优先级筛选和分页
- [ ] 工单详情页展示完整信息 + 评论 + 附件
- [ ] ADMIN 可分配工单给 AGENT

### 状态流转
- [ ] PENDING → IN_PROGRESS（ADMIN/分配的 AGENT）
- [ ] IN_PROGRESS → RESOLVED（ADMIN/分配的 AGENT）
- [ ] RESOLVED → CLOSED（ADMIN/创建者）
- [ ] 非法状态转换被拒绝（前后端双重拦截）
- [ ] CLOSED 工单不可再修改

### 评论
- [ ] 用户可在自己有权限的工单下评论
- [ ] 评论列表按时间正序展示

### 附件
- [ ] 支持文件上传（jpg/png/pdf/docx/xlsx，≤20MB）
- [ ] 附件列表展示文件名、大小、上传者
- [ ] 上传者可删除自己的附件
- [ ] 拖拽上传区：虚线边框 + 云图标 + 拖拽提示

### 权限
- [ ] USER 看不到管理入口
- [ ] USER 不能修改他人创建的工单
- [ ] AGENT 不能分配工单
- [ ] ADMIN 可管理用户角色

### UI 设计系统
- [ ] 深色背景 + 玻璃面板效果（backdrop-filter: blur）
- [ ] 半透明侧边栏 + 导航高亮指示条
- [ ] 统计卡片（4 张横向 + 数字 + 趋势箭头）
- [ ] 状态胶囊标签（4 种颜色方案）
- [ ] 优先级圆点指示器（3 色）
- [ ] 蓝紫渐变主按钮 + 描边次按钮 + 红边危险按钮
- [ ] 状态步骤条（详情页横向进度）
- [ ] 头像组件（32px 圆形 + 白边）
- [ ] 登录页双栏布局（玻璃装饰 + AuthCard）
- [ ] 创建工单页三栏布局（表单 + 分配建议 + SLA）
- [ ] 工单详情页三栏布局（内容 + 右侧信息栏）
- [ ] 深色半透明输入框 + focus 蓝紫边框
- [ ] 评论输入框（Enter 发送 / Shift+Enter 换行）

### 错误处理
- [ ] 所有页面有加载态、空态、错误态
- [ ] 网络错误有用户可感知的反馈
- [ ] 401 自动跳转登录页
