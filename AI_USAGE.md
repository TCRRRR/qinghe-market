# AI 使用声明

> 本文件依据《Internet应用开发》（23306046）课程 `AI_USAGE.md` 模板填写。
> 说明：本声明在 AI 工具辅助下整理，提交前请本人逐项复核，确认能够解释所提交的代码与设计后再签署。

## 一、基本信息

| 项目 | 内容 |
| --- | --- |
| 作业名称 | 作业 1：现代全栈技术栈动态网站 |
| 学号 | 23123939 |
| 姓名 | 戎天晟 |
| 提交日期 | 2026-12-01 |

## 二、总体声明

以下两项勾选且仅勾选一项：

- [ ] 本次作业我**未使用**任何 AI 工具。
- [x] 本次作业我**使用了** AI 工具，已在下方如实、完整声明，并能解释所提交的代码与设计。

## 三、所用 AI 工具清单

| 工具名称 | 提供方/来源 | 用途概述 |
| --- | --- | --- |
| DeepSeek Harness（DeepSeek 编程智能体） | DeepSeek | 需求梳理、工程脚手架、代码初稿、错误诊断、界面走查与文档起草 |

## 四、使用明细

| 对应模块/文件 | 用途（解决了什么问题） | 提示词或交互要点 | 采用程度 |
| --- | --- | --- | --- |
| `package.json`、`next.config.ts`、`tsconfig.json`、`postcss.config.mjs`、`pnpm-workspace.yaml`、`.env.example` | 初始化 Next.js 15 + TypeScript + Tailwind 4 工程，配置路径别名与 pnpm 构建脚本白名单 | 「用 Next.js + Prisma + SQLite 做一个校园闲置交易网站，包含用户、分类、闲置、收藏、留言」 | 修改后采用 |
| `prisma/schema.prisma`、`prisma/seed.ts` | 设计 5 张数据表及关系，生成 5 位用户、6 个分类、24 件校园闲置、留言与收藏的演示数据 | 「设计校园二手平台的 Prisma 模型，收藏用复合主键，留言支持一级回复；再生成真实感中文种子数据」 | 修改后采用 |
| `src/lib/auth.ts`、`src/lib/validators.ts`、`src/lib/api.ts`、`src/app/api/auth/*` | JWT httpOnly 会话、bcrypt 密码哈希、Zod 校验、统一 API 响应与错误处理 | 「使用 jose + bcryptjs 实现注册登录，Cookie 设置 httpOnly 和 sameSite，权限以数据库角色为准」 | 修改后采用 |
| `src/app/api/listings/*`、`src/app/api/comments/*`、`src/app/api/admin/*` | 闲置 CRUD、收藏 toggle、留言与回复、浏览计数、管理员统计与角色修改 | 「写 REST 接口，所有写操作校验登录、属主或管理员；收藏用事务；联系方式不能出现在未登录接口里」 | 修改后采用 |
| `src/app/page.tsx`、`src/app/listings/[id]/page.tsx` | 首页搜索 / 分类 / 排序 / 分页，详情页信息、收藏、联系卖家、留言、相似推荐与移动端顺序调整 | 「整体做成暖米色 + 深绿的校园手作感，标题用宋体；详情页移动端把价格和联系卖家放在留言前」 | 修改后采用 |
| `src/app/publish/page.tsx`、`src/components/publish-form.tsx` | 发布表单与实时预览、emoji / 渐变色封面选择、客户端校验与服务端二次校验 | 「做一个所见即所得的发布页，右侧实时预览卡片，图标和配色可选」 | 修改后采用 |
| `src/app/me/page.tsx`、`src/components/profile-editor.tsx`、`src/app/admin/page.tsx`、`src/components/admin-dashboard.tsx` | 个人中心（发布 / 收藏 / 资料编辑）与后台看板（统计、闲置管理、用户管理） | 「个人中心要有资料编辑和两个标签页；后台要能改商品状态、删商品、切换用户角色」 | 修改后采用 |
| `src/components/navbar.tsx`、`listing-card.tsx`、`listing-cover.tsx`、`comment-section.tsx`、`auth-form.tsx` 等组件与 `src/app/globals.css` | 全站导航、商品卡片、渐变封面、留言交互、登录注册表单与设计系统 | 「统一卡片、徽章、按钮、留白和动效；留言发送后即时更新而不是整页刷新」 | 修改后采用 |
| `src/app/loading.tsx`、`error.tsx`、`not-found.tsx`、`src/app/icon.svg` | 骨架屏、错误边界、404 与站点图标 | 「补齐加载和异常状态，保持和整体视觉一致」 | 修改后采用 |
| `README.md`、`AI_USAGE.md`、`docs/screenshots/*` | 需求分析、方案设计、运行说明、API 文档、测试记录与界面截图 | 「按课程要求写 README，包含需求分析、方案设计、运行说明，配界面截图和测试清单」 | 修改后采用 |
| 开发期端到端走查（Chromium 无头浏览器脚本，未提交） | 验证注册、登录、发布、收藏、留言 / 回复 / 删除、搜索、后台、资料编辑与移动端布局；定位 `router.refresh()` 后留言不更新的问题 | 「用浏览器自动化把主要用户路径跑一遍，记录失败步骤和报错」 | 仅作参考 |

### 关于「直接采用 / 修改后采用」的说明

- 项目初稿由 AI 生成，随后围绕真实运行结果做了多轮调整：例如首页 Hero 从三张叠放卡片改为「主卡 + 侧卡 + 横条小卡」避免文字遮挡；详情页在移动端把价格与联系卖家移到留言之前；留言提交从 `router.refresh()` 改为本地状态插入，解决刷新后列表不更新的问题；商品封面的 emoji 增加了白色光晕以提升可读性。
- 数据库字段、页面文案、配色、种子数据与交互细节均经过人工确认；`README.md` 中的运行步骤、演示账号与测试结论均在本地实际执行后填写。

## 五、可解释性确认

- [x] 我能说明本作业的整体设计、各模块作用与关键代码的实现思路；
- [x] 教师抽查答辩时，我能复现并回答与 AI 生成内容相关的问题。

本人确认以上声明真实、准确。

学号/姓名：23123939 / 戎天晟　日期：2026-12-01
