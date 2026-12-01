# 青禾集市 · 校园闲置交易平台

> 《Internet应用开发》（课程号 23306046）作业 1
> 学号：23123939　姓名：戎天晟　完成日期：2026-12-01

青禾集市是一个面向大学校园的闲置交易社区。同学们可以发布用不上的好物、搜索和筛选商品、收藏心仪的闲置、在详情页留言问询；卖家可以管理在售状态，管理员可以在后台查看社区数据、管理闲置与用户。

项目使用 **Next.js 15（App Router）+ React 19 + TypeScript + Prisma 6 + SQLite + Tailwind CSS 4** 开发，包含完整的数据库设计、REST API、基于 JWT 的登录会话和响应式界面。

![青禾集市首页](docs/screenshots/home.jpg)

---

## 目录

- [一、需求分析](#一需求分析)
- [二、方案设计](#二方案设计)
- [三、运行说明](#三运行说明)
- [四、功能演示](#四功能演示)
- [五、项目结构](#五项目结构)
- [六、关键实现说明](#六关键实现说明)
- [七、API 一览](#七api-一览)
- [八、测试与验收](#八测试与验收)
- [九、已知限制与后续扩展](#九已知限制与后续扩展)
- [十、课程要求对应](#十课程要求对应)
- [十一、AI 使用说明](#十一ai-使用说明)

---

## 一、需求分析

### 1.1 背景

每学期结束时，宿舍里总会积攒一批“带不走又舍不得扔”的物品：教材、台灯、自行车、耳机、吉他……传统校园二手群信息零散、容易刷屏，商品没有结构化的价格和成色信息，也难以检索。青禾集市希望把这件事做得更轻、更可信：

- 对**卖家**：30 秒发布，清楚标注成色、价格、面交地点；
- 对**买家**：按分类、关键词、价格和热度快速找到需要的东西；
- 对**社区**：用校园场景和真实留言建立信任，减少“到手刀”和爽约。

### 1.2 用户角色

| 角色 | 说明 | 主要权限 |
| --- | --- | --- |
| 游客 | 未登录访问者 | 浏览首页、搜索筛选、查看商品详情、注册 / 登录 |
| 普通用户 | 校园注册用户 | 发布闲置、收藏、留言 / 回复、编辑资料、管理自己的闲置 |
| 管理员 | 社区维护者 | 普通用户全部权限 + 后台数据看板、管理全部闲置与用户角色 |

### 1.3 功能需求

| 模块 | 功能 | 说明 |
| --- | --- | --- |
| 首页 | 商品流 | 只展示未售出的闲置，支持最新 / 人气 / 价格排序 |
| 首页 | 搜索 | 标题、描述、标签模糊匹配，关键词保留在 URL |
| 首页 | 分类筛选 | 数码电子、图书教材、生活用品、运动户外、乐器文创、服饰鞋包 |
| 首页 | 分页 | 服务端分页，每页 12 件，翻页保留筛选条件 |
| 首页 | 数据概览 | 在售数量、注册用户、累计浏览、完成流转 |
| 详情 | 商品信息 | 封面、成色、价格 / 原价 / 折扣、描述、标签、面交地点 |
| 详情 | 联系卖家 | 登录后可见微信 / QQ，支持显示 / 隐藏和一键复制 |
| 详情 | 收藏 | 登录后收藏 / 取消收藏，数量实时更新 |
| 详情 | 留言 | 支持一级回复、删除自己的留言，卖家身份标识 |
| 详情 | 浏览计数 | 每个浏览器会话对同一商品只计一次 |
| 详情 | 卖家管理 | 卖家可将商品标记为在售 / 已预订 / 已售出，或删除 |
| 发布 | 发布表单 | 标题、分类、价格、原价、成色、图标、配色、描述、标签、联系方式、面交地点 |
| 发布 | 实时预览 | 右侧实时渲染卡片，所见即所得；服务端二次校验 |
| 个人中心 | 资料 | 头像（emoji）、昵称、院系 / 校区、简介 |
| 个人中心 | 我的发布 | 查看自己发布的全部闲置，进入详情管理状态 |
| 个人中心 | 我的收藏 | 查看收藏的闲置，商品卖出后仍保留记录 |
| 后台 | 统计看板 | 用户数、闲置数、在售数、浏览量、收藏数、留言数 |
| 后台 | 闲置管理 | 搜索、按状态筛选、修改状态、删除 |
| 后台 | 用户管理 | 查看注册信息与发布数、切换管理员 / 普通用户角色 |

### 1.4 非功能需求

- **体验**：移动端 / 桌面端自适应；交互有加载与错误反馈；收藏、留言即时更新。
- **安全**：密码 bcrypt 哈希；JWT 存放于 httpOnly Cookie；接口做登录、属主、角色三重校验；Zod 校验输入；Prisma 参数化查询防 SQL 注入；联系方式仅登录用户可见。
- **可维护**：TypeScript 全量类型；数据访问集中在 `src/lib`；API 与页面分层；种子数据可重复初始化。
- **可运行**：一条命令初始化 SQLite 数据库与演示数据，零外部服务依赖。

---

## 二、方案设计

### 2.1 技术选型

| 层次 | 技术 | 选型理由 |
| --- | --- | --- |
| 框架 | Next.js 15.5（App Router） | 服务端组件直接读数据库，减少接口胶水；Route Handlers 提供标准 REST API；生态成熟 |
| UI | React 19 + TypeScript 5.9 | 类型安全、组件化；客户端交互与 SSR 兼顾 |
| 样式 | Tailwind CSS 4 | 原子化样式便于快速构建设计系统与响应式布局 |
| 图标 | lucide-react | 风格统一的线性图标 |
| ORM | Prisma 6.19 | 类型安全的数据建模、迁移、关联查询 |
| 数据库 | SQLite（`prisma/dev.db`） | 课程项目零配置；Prisma 可平滑切换 MySQL / PostgreSQL |
| 认证 | jose（JWT）+ bcryptjs | 无状态会话，httpOnly Cookie 防 XSS 读取；bcrypt 加盐哈希 |
| 校验 | Zod 3 | 前后端共享字段规则，统一中文错误提示 |
| 工具 | pnpm / tsx | 快速安装；TS 种子脚本直接运行 |

### 2.2 系统架构

```mermaid
flowchart LR
  B[浏览器 / 移动端] -->|HTTP + Cookie| N[Next.js 15 App Router]
  subgraph N [Next.js 应用]
    RSC[Server Components<br/>页面与数据读取]
    API[Route Handlers<br/>/api/*]
    AUTH[JWT 会话<br/>getCurrentUser]
  end
  RSC --> P[Prisma Client]
  API --> P
  AUTH --> P
  P --> DB[(SQLite<br/>prisma/dev.db)]
```

- **读多写少**：首页、详情、个人中心、后台由 Server Component 直接调用 Prisma，首屏即为完整 HTML，利于 SEO 与弱网体验。
- **写操作**：收藏、留言、发布、状态修改、后台管理通过 `/api/*` 的 Route Handlers 完成，客户端负责乐观更新与错误提示。
- **鉴权**：登录成功后写入 `qinghe_session`（httpOnly / sameSite=lax / 生产环境 secure），后续请求由 `getCurrentUser()` 校验并查询数据库中的最新角色。

### 2.3 页面与路由

| 路由 | 渲染方式 | 说明 |
| --- | --- | --- |
| `/` | 动态 SSR | 首页：Hero、搜索、分类、排序、商品流、分页、流转说明 |
| `/listings/[id]` | 动态 SSR | 详情、收藏、联系卖家、留言、卖家管理、相似推荐 |
| `/publish` | 动态 SSR + 客户端表单 | 发布闲置，未登录重定向到登录页 |
| `/login`、`/register` | 动态 SSR + 客户端表单 | 登录 / 注册，已登录自动跳回 |
| `/me` | 动态 SSR | 个人中心：资料编辑、我的发布、我的收藏 |
| `/admin` | 动态 SSR | 管理员看板：统计、闲置管理、用户管理 |
| `/api/*` | Route Handler | REST 接口，见 [API 一览](#七api-一览) |

### 2.4 数据库设计

```mermaid
erDiagram
  User ||--o{ Listing : "发布"
  Category ||--o{ Listing : "归类"
  User ||--o{ Favorite : "收藏"
  Listing ||--o{ Favorite : "被收藏"
  User ||--o{ Comment : "留言"
  Listing ||--o{ Comment : "被留言"
  Comment ||--o{ Comment : "一级回复"

  User {
    string id PK
    string email UK
    string password
    string name
    string avatar
    string campus
    string bio
    string role
    datetime createdAt
  }
  Category {
    string id PK
    string name UK
    string slug UK
    string emoji
    int sort
  }
  Listing {
    string id PK
    string title
    string description
    int price
    int originalPrice
    string condition
    string status
    string emoji
    int gradient
    string tags
    string contact
    string campus
    int views
    string sellerId FK
    string categoryId FK
    datetime createdAt
  }
  Favorite {
    string userId PK_FK
    string listingId PK_FK
    datetime createdAt
  }
  Comment {
    string id PK
    string content
    string authorId FK
    string listingId FK
    string parentId FK
    datetime createdAt
  }
```

设计要点：

1. **状态用字符串而非枚举**：SQLite 对 Prisma Enum 支持有限，`status` / `condition` / `role` 使用受控字符串，配合 Zod 与常量映射校验，兼顾可移植性。
2. **收藏使用复合主键** `@@id([userId, listingId])`，天然防止重复收藏；收藏切换在事务中完成。
3. **留言自关联**：`parentId` 指向同表，实现一级回复；删除父留言时级联删除回复。
4. **冗余封面字段**：`emoji + gradient` 生成封面，避免课程环境配置对象存储；后续可无缝替换为图片 URL。
5. **索引**：对 `categoryId`、`sellerId`、`status` 建索引，覆盖首页筛选与个人中心查询。
6. **级联删除**：删除用户 / 闲置时，关联的收藏、留言随之清理，避免脏数据。

数据库文件位于 `prisma/dev.db`（已被 `.gitignore` 忽略），表结构由 `prisma/schema.prisma` 定义，执行 `pnpm db:push` 创建。

### 2.5 认证与权限设计

- 注册：Zod 校验 → 邮箱唯一性检查 → bcrypt（10 轮）哈希 → 写入用户 → 签发 JWT。
- 登录：邮箱查用户 → bcrypt 比对 → 签发 7 天 JWT → 写入 httpOnly Cookie。
- 会话：`getCurrentUser()` 读取 Cookie，`jose.jwtVerify` 校验签名与过期时间，再查数据库获取**最新角色**（避免角色变更后旧 Token 越权）；用 React `cache` 保证同一次请求只查一次。
- 权限矩阵：

| 操作 | 游客 | 登录用户 | 内容所有者 | 管理员 |
| --- | --- | --- | --- | --- |
| 浏览 / 搜索 | ✅ | ✅ | ✅ | ✅ |
| 查看联系方式 | ❌ | ✅ | ✅ | ✅ |
| 发布 / 收藏 / 留言 | ❌ | ✅ | ✅ | ✅ |
| 修改状态 / 删除闲置 | ❌ | ❌ | ✅ | ✅ |
| 删除留言 | ❌ | ❌ | ✅（自己的） | ✅ |
| 后台看板 / 用户角色 | ❌ | ❌ | ❌ | ✅ |

所有写接口在服务端重新校验，不依赖前端隐藏按钮。

### 2.6 视觉设计

- **气质**：暖米色纸张底（`#f5f1e6`）+ 深松绿（`#215c43`）+ 陶土橙（`#c26a47`），像校园里的一张手写海报。
- **字体**：标题使用宋体（Songti SC / Noto Serif SC）营造书卷气，正文使用系统无衬线字体保证可读性。
- **封面**：每件闲置由「emoji + 8 套渐变色板」组合成独立封面，配合光斑、圆环与点阵，既统一又有辨识度，且不依赖外部图片。
- **布局**：桌面端 12 列栅格，商品 4 列；移动端 2 列；详情页桌面双栏、移动端将价格与联系卖家提前到留言之前。
- **细节**：卡片悬浮、渐变遮罩、响应式导航、骨架屏、空状态、错误边界、表单实时预览、无障碍 `aria-label`。

---

## 三、运行说明

### 3.1 环境要求

- Node.js **20 或以上**（开发时使用 Node 24）
- pnpm **9 或以上**（也可使用 npm，但仓库提供 `pnpm-lock.yaml`，推荐 pnpm）
- 无需安装 MySQL / Redis 等外部服务

### 3.2 本地启动

```bash
# 1. 进入项目目录
cd qinghe-market

# 2. 准备环境变量（首次运行）
cp .env.example .env
# 默认即可运行；生产环境请修改 AUTH_SECRET

# 3. 安装依赖
pnpm install

# 4. 创建 SQLite 表并写入演示数据
pnpm db:setup

# 5. 启动开发服务器
pnpm dev
```

打开 <http://localhost:3000> 即可。

> **pnpm 10+ 提示**：如果安装时出现 `Ignored build scripts`，执行 `pnpm approve-builds`，勾选 `prisma`、`@prisma/client`、`@prisma/engines`、`esbuild` 后重新安装。项目已在 `pnpm-workspace.yaml` 中声明允许列表。

### 3.3 生产模式

```bash
pnpm build
pnpm start
```

### 3.4 环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `DATABASE_URL` | `file:./dev.db` | SQLite 文件路径，相对 `prisma/` 目录 |
| `AUTH_SECRET` | 开发用占位值 | JWT 签名密钥，生产环境务必替换为长随机字符串 |

### 3.5 演示账号

| 角色 | 邮箱 | 密码 | 用途 |
| --- | --- | --- | --- |
| 管理员 | `admin@qinghe.edu` | `admin123` | 体验后台看板、内容与用户管理 |
| 普通用户 | `linfan@qinghe.edu` | `123456` | 买家视角，含收藏和留言 |
| 普通用户 | `chenyu@qinghe.edu` | `123456` | 卖家视角，有 7 件在售闲置 |
| 普通用户 | `suqing@qinghe.edu` | `123456` | 设计学院卖家 |
| 普通用户 | `zhouye@qinghe.edu` | `123456` | 体育学院卖家 |

登录页提供「买家 / 卖家 / 管理员」快捷填充按钮，方便课程演示。

### 3.6 常用脚本

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 启动开发服务器（3000 端口） |
| `pnpm build` | 生成 Prisma Client 并构建生产包 |
| `pnpm start` | 启动生产服务器 |
| `pnpm db:push` | 将 schema 同步到 SQLite |
| `pnpm db:seed` | 重置并写入演示数据 |
| `pnpm db:setup` | `db:push` + `db:seed`，首次运行使用 |
| `pnpm db:reset` | 强制清库重建并写入演示数据 |
| `pnpm db:studio` | 打开 Prisma Studio 可视化查看数据 |

### 3.7 常见问题

- **端口被占用**：`pnpm dev -- -p 3001`（或修改 `package.json` 中的端口）。
- **数据库为空 / 首页没有商品**：执行 `pnpm db:seed`；种子脚本会清空旧数据并重建演示内容。
- **登录后刷新又退出**：确认浏览器允许本地 Cookie，且 `AUTH_SECRET` 未在多次启动间变化。
- **Prisma 引擎下载慢**：可配置镜像后重新 `pnpm install`；项目运行不依赖其他外部服务。

---

## 四、功能演示

### 4.1 首页：搜索、分类、排序与商品流

![首页](docs/screenshots/home.jpg)

### 4.2 商品详情：收藏、联系卖家、留言与卖家管理

![商品详情](docs/screenshots/detail.jpg)

### 4.3 发布闲置：表单 + 实时预览

![发布闲置](docs/screenshots/publish.jpg)

### 4.4 个人中心

![个人中心](docs/screenshots/me.jpg)

### 4.5 管理后台

![管理后台](docs/screenshots/admin.jpg)

![用户管理](docs/screenshots/admin-users.jpg)

### 4.6 登录页与移动端

<p>
  <img src="docs/screenshots/login.jpg" alt="登录页" width="62%" />
  <img src="docs/screenshots/mobile-home.jpg" alt="移动端首页" width="30%" />
</p>

<p>
  <img src="docs/screenshots/mobile-detail.jpg" alt="移动端详情" width="30%" />
</p>

---

## 五、项目结构

```text
qinghe-market/
├── prisma/
│   ├── schema.prisma          # 数据模型（User / Category / Listing / Favorite / Comment）
│   ├── seed.ts                # 演示数据：5 位用户、6 个分类、24 件闲置、留言与收藏
│   └── dev.db                 # SQLite 数据库（运行时生成，不提交）
├── src/
│   ├── app/
│   │   ├── layout.tsx         # 全局布局：导航、页脚、当前用户
│   │   ├── page.tsx           # 首页（搜索 / 分类 / 排序 / 分页）
│   │   ├── listings/[id]/     # 商品详情
│   │   ├── publish/           # 发布闲置
│   │   ├── login/ register/   # 登录注册
│   │   ├── me/                # 个人中心
│   │   ├── admin/             # 管理后台
│   │   ├── api/               # REST 接口
│   │   ├── globals.css        # Tailwind 主题与全局样式
│   │   ├── icon.svg           # 站点图标
│   │   ├── loading.tsx        # 骨架屏
│   │   ├── error.tsx          # 错误边界
│   │   └── not-found.tsx      # 404
│   ├── components/            # 导航、卡片、筛选、表单、评论、后台等组件
│   └── lib/
│       ├── prisma.ts          # Prisma 单例
│       ├── auth.ts            # JWT / bcrypt / 当前用户
│       ├── validators.ts      # Zod 校验规则
│       ├── constants.ts       # 分类、成色、状态、渐变色板、时间格式化
│       ├── api.ts             # 统一响应与错误处理
│       └── cn.ts              # className 合并
├── docs/screenshots/          # README 截图
├── README.md                  # 本文档
├── AI_USAGE.md                # AI 使用声明
├── .env.example               # 环境变量模板
├── pnpm-workspace.yaml        # pnpm 构建脚本允许列表
└── package.json
```

---

## 六、关键实现说明

### 6.1 Server Component 直接读库

首页、详情、个人中心、后台都是异步 Server Component，直接 `await prisma...`，无需先请求自己的 API。这样首屏没有客户端加载瀑布，SEO 友好；同时保留 REST API 供客户端写操作与外部调用，兼顾两种范式。

### 6.2 安全的会话

```ts
const { payload } = await jwtVerify(token, secret);
const user = await prisma.user.findUnique({ where: { id: payload.sub } });
```

- Token 只存用户 id 与角色，**权限以数据库中的最新角色为准**；
- Cookie 设置 `httpOnly`、`sameSite=lax`，生产环境自动 `secure`；
- `getCurrentUser()` 使用 `cache()`，一次请求内多处调用不会重复查库。

### 6.3 收藏切换（事务）

```ts
const favorited = await prisma.$transaction(async (tx) => {
  if (existing) {
    await tx.favorite.delete({ where: { userId_listingId: { userId, listingId } } });
    return false;
  }
  await tx.favorite.create({ data: { userId, listingId } });
  return true;
});
```

复合主键保证同一用户不会重复收藏；事务保证删除 / 创建与计数一致。

### 6.4 留言的一级回复

服务端校验被回复留言属于当前商品且本身不是回复（限制一级），前端用本地状态即时插入新留言，避免整页刷新；删除父留言时数据库级联删除子回复。

### 6.5 隐私与安全

- 商品详情 API 不返回 `contact` 字段；页面仅在登录后把联系方式传给客户端组件。
- 所有写接口重新读取会话、校验所有权与角色，前端隐藏按钮只是体验优化。
- 注册 / 登录 / 发布 / 留言 / 资料修改均有 Zod 长度、格式与业务校验。
- 未登录访问 `/publish`、`/me`、`/admin` 会自动跳转登录并保留 `next` 回跳地址，且校验只能跳站内路径。

---

## 七、API 一览

统一响应格式：

```json
{ "ok": true, "data": {} }
{ "ok": false, "error": "提示信息" }
```

| 方法 | 路径 | 鉴权 | 说明 |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | 否 | 注册并自动登录 |
| POST | `/api/auth/login` | 否 | 登录，写入会话 Cookie |
| POST | `/api/auth/logout` | 否 | 退出登录 |
| PATCH | `/api/auth/profile` | 登录 | 修改昵称、头像、校区、简介 |
| GET | `/api/listings` | 否 | 商品列表，支持 `q`、`category`、`sort`、`page`、`includeSold` |
| POST | `/api/listings` | 登录 | 发布闲置 |
| GET | `/api/listings/[id]` | 否 | 商品详情（不含联系方式） |
| PATCH | `/api/listings/[id]` | 所有者 / 管理员 | 修改在售状态 |
| DELETE | `/api/listings/[id]` | 所有者 / 管理员 | 删除闲置 |
| POST | `/api/listings/[id]/favorite` | 登录 | 收藏 / 取消收藏（toggle） |
| POST | `/api/listings/[id]/comments` | 登录 | 发表留言或回复 |
| POST | `/api/listings/[id]/view` | 否 | 浏览计数 +1 |
| DELETE | `/api/comments/[id]` | 作者 / 管理员 | 删除留言 |
| GET | `/api/admin/stats` | 管理员 | 统计与最近数据 |
| PATCH | `/api/admin/users/[id]` | 管理员 | 修改用户角色（不能修改自己） |

返回 401（未登录）、403（无权限）、404（资源不存在）、422（校验失败）、409（邮箱已注册）等语义化状态码。

---

## 八、测试与验收

开发过程中使用 Chromium 无头浏览器对主要流程做了端到端走查，关键用例与结果：

| # | 用例 | 预期 | 结果 |
| --- | --- | --- | --- |
| 1 | 新用户注册 | 自动登录并回到首页 | ✅ |
| 2 | 未登录发布接口 | 返回 401 | ✅ |
| 3 | 登录后发布闲置 | 跳转详情，数据落库 | ✅ |
| 4 | 收藏 / 取消收藏 | 数量即时变化，刷新后保持 | ✅ |
| 5 | 发表留言 | 即时出现在列表，刷新后保持 | ✅ |
| 6 | 回复留言 | 嵌套展示在父留言下 | ✅ |
| 7 | 删除自己的留言 | 列表即时移除，刷新后消失 | ✅ |
| 8 | 关键词搜索 | 只返回匹配结果 | ✅ |
| 9 | 分类筛选 / 排序 / 分页 | URL 保留条件，结果正确 | ✅ |
| 10 | 未登录查看详情 API | 不返回 `contact` | ✅ |
| 11 | 卖家标记已售出 | 状态更新，详情提示已售出 | ✅ |
| 12 | 管理员登录后台 | 看到统计、闲置与用户管理 | ✅ |
| 13 | 管理员修改商品状态 / 角色 | 成功且可还原 | ✅ |
| 14 | 编辑个人资料 | 昵称 / 头像 / 简介刷新后保持 | ✅ |
| 15 | 移动端 390px | 导航、商品流、详情操作区正常 | ✅ |

手工验收建议：

1. 使用演示账号登录，依次走「浏览 → 收藏 → 留言 → 发布 → 标记已售出」。
2. 退出后以管理员登录，在后台修改一件商品状态、切换一个用户的角色。
3. 缩窄浏览器到手机尺寸，检查首页双列卡片与详情页操作区顺序。

---

## 九、已知限制与后续扩展

**已知限制**

- 封面使用 emoji + 渐变生成，未实现图片上传（课程环境无需对象存储，部署依赖更少）。
- 留言仅支持一级回复，无实时推送；其他用户的新留言需刷新后可见。
- 注册未做校园邮箱验证码；适合课程演示，生产环境应接入邮件服务。
- SQLite 适合单机演示，高并发写入场景应切换 PostgreSQL / MySQL。
- 未集成自动化测试框架与 CI，本文档中的端到端走查为开发期人工 / 脚本验收。

**可扩展方向**

1. 接入对象存储（S3 / 阿里云 OSS）上传商品实拍图，`emoji + gradient` 作为兜底封面。
2. 增加站内私信 / WebSocket 实时聊天与交易订单流程。
3. 后台增加举报审核、敏感词过滤、操作日志。
4. 收藏 / 浏览行为推荐，首页增加“猜你喜欢”。
5. 使用 Prisma Migrate 管理版本化迁移，补充 Vitest + Playwright 自动化测试。
6. 部署到 Vercel / 云服务器，数据库切换为 PostgreSQL，配置 HTTPS 与安全响应头。

---

## 十、课程要求对应

| 作业要求 | 本项目实现 |
| --- | --- |
| 使用现代全栈技术栈开发动态网站 | Next.js 15 + React 19 + TypeScript + Prisma 6 + SQLite + Tailwind CSS 4 |
| 动态数据与交互 | 数据库驱动的内容、注册登录、发布、收藏、留言、搜索筛选、分页、后台管理 |
| 项目说明 README（需求分析、方案设计、运行说明） | 本文档第一、二、三章及后续章节 |
| AI 使用声明 | 见 [AI_USAGE.md](AI_USAGE.md) |
| 完整 git 提交历史 | 按「工程骨架 → 数据模型 → 认证 → API → 页面 → 文档」分阶段提交 |
| 源代码（不含依赖与大文件） | `.gitignore` 已排除 `node_modules`、`.next`、`dev.db`、`.env` |

**提交前检查**

- [ ] 在 `AI_USAGE.md` 中核对学号、姓名与日期，并确认能解释所有关键代码。
- [ ] 若仓库非公开，请将**包含 `.git` 的完整目录**打包为 zip，而不是只压缩工作区文件。
- [ ] 不要提交 `node_modules`、`.next`、`prisma/dev.db`、`.env`。
- [ ] 克隆一份新仓库，按「三、运行说明」从零执行一遍，确认可复现。

---

## 十一、AI 使用说明

本项目在开发过程中使用了 AI 编程工具 DeepSeek Harness 辅助完成需求梳理、工程脚手架、代码初稿、调试与文档起草。所有 AI 参与环节、提示词要点与采用程度已按要求记录在 [AI_USAGE.md](AI_USAGE.md)。

课程原则是「可用 AI、须声明、能解释」。提交前请通读 `src/lib/auth.ts`、`src/app/api/*`、`prisma/schema.prisma` 与核心页面组件，确保能够说明设计取舍与关键实现。

---

## 十二、许可证

本项目沿用仓库中的《木兰宽松许可证，第 2 版》（Mulan PSL v2），详见 [LICENSE](LICENSE)。

---

<p align="center">
  <sub>青禾集市 · 让闲置，再发芽 🌱</sub>
</p>
