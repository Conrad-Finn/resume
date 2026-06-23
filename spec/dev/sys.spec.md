# sys.spec.md — 系统架构规约

> AI 简历优化工具 · MVP · v1.0.0

---

## 技术栈

| 层 | 选型 | 版本 | 理由 |
|----|------|------|------|
| 全站框架 | Next.js App Router | 15.x | Server Actions 处理 AI 调用，前后端一体，Vercel 无缝部署 |
| UI | Tailwind CSS + shadcn/ui | 最新稳定版 | 快速搭建专业表单 + 结果展示 |
| AI 接入 | Vercel AI SDK (`ai`) + `@ai-sdk/anthropic` | 最新稳定版 | `generateObject` 保证结构化 JSON 输出 |
| AI 模型 | claude-sonnet-4-6 | — | 结构化输出稳定，长文本处理好 |
| 数据库 | Neon（云端 PostgreSQL） | — | 免费额度足够 MVP |
| ORM | Drizzle ORM + `@neondatabase/serverless` | 最新稳定版 | TypeScript 类型安全，轻量 |
| 认证 | Better Auth | 最新稳定版 | 邮箱注册+使用次数限制，开箱即用 |
| 部署 | Vercel | — | 和 Next.js 无缝集成 |
| 包管理 | bun | 1.x | 更快 |

---

## 目录结构

```
product-03/
├── .42cog/
│   ├── real/real.md          ← 全部只读，管理部维护
│   └── cog/cog.md
├── spec/
│   ├── pm/pr.spec.md         ← 全部只读，管理部维护
│   ├── pm/userstory.spec.md
│   ├── dev/sys.spec.md（本文件）
│   └── design/ui.spec.md
├── src/
│   ├── shared/
│   │   └── types.ts          ← 接口契约，管理部写，所有终端只读
│   ├── app/
│   │   ├── (tool)/           ← [Terminal B] 前端 UI 部
│   │   │   ├── page.tsx      ← 工具主页（JD+简历输入 + 分析按钮）
│   │   │   └── results/
│   │   │       └── page.tsx  ← 结果展示页（三板块）
│   │   ├── (marketing)/      ← [Terminal B] 前端 UI 部
│   │   │   └── page.tsx      ← 落地页
│   │   ├── (auth)/           ← [Terminal D] 数据库认证部
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   └── actions/          ← [Terminal C] AI 后端部
│   │       └── analyze.ts    ← analyzeResume Server Action
│   ├── components/
│   │   └── ui/               ← [Terminal B] 前端 UI 部
│   │       ├── UpgradeModal.tsx
│   │       └── UsageCounter.tsx
│   ├── lib/
│   │   ├── ai/               ← [Terminal C] AI 后端部
│   │   │   ├── prompts.ts
│   │   │   └── mock.ts
│   │   └── usage.ts          ← [Terminal D] 数据库认证部（checkUsageLimit / decrementUsage）
│   └── db/                   ← [Terminal D] 数据库认证部
│       └── schema.ts
├── drizzle/                  ← [Terminal D] 迁移文件
├── docs/
│   └── collaboration/
│       ├── 管理部/收件箱.md
│       ├── 前端UI部/收件箱.md
│       ├── AI后端部/收件箱.md
│       ├── 数据库认证部/收件箱.md
│       └── 检验部/验收报告/
└── .env.local                ← 不提交 Git
```

---

## 进程 / 层级架构

```
浏览器（React Client Components）
  ↓ 用户操作（表单提交、按钮点击）
Next.js Server Actions（src/app/actions/analyze.ts）[Terminal C]
  ├── 校验输入格式
  ├── 调用 checkUsageLimit() [Terminal D 实现]
  ├── 调用 Vercel AI SDK generateObject
  │     └── → Anthropic API（claude-sonnet-4-6）
  ├── 调用 decrementUsage() [Terminal D 实现]
  └── 返回 AnalysisResult | AnalysisError
Neon PostgreSQL [Terminal D]
  ├── users 表（Better Auth 管理）
  ├── analysis_sessions 表（元信息）
  └── daily_usage 表（次数控制）
```

---

## Server Action 通信规范

- **调用方式**：Client Component 通过 `import { analyzeResume } from '@/app/actions/analyze'` 直接调用
- **类型**：所有 Request/Response 类型定义在 `src/shared/types.ts`（各终端只读）
- **错误处理**：Server Action 永远不抛异常，错误通过 `AnalysisError` 类型返回
- **超时**：Server Action 内部设置 30s AbortController，超时返回 `{ success: false, error: 'timeout' }`
- **次数校验**：在 AI 调用**之前**检查次数；扣减在 AI 成功返回**之后**

---

## 关键依赖版本

```json
{
  "next": "^15.0.0",
  "react": "^19.0.0",
  "ai": "^4.0.0",
  "@ai-sdk/anthropic": "^1.0.0",
  "drizzle-orm": "^0.38.0",
  "@neondatabase/serverless": "^0.10.0",
  "drizzle-kit": "^0.30.0",
  "better-auth": "^1.0.0",
  "zod": "^3.23.0",
  "tailwindcss": "^3.4.0",
  "typescript": "^5.6.0"
}
```

---

## 环境变量（.env.local）

```
ANTHROPIC_API_KEY=sk-ant-...
DATABASE_URL=postgresql://user:pass@host/dbname?sslmode=require
BETTER_AUTH_SECRET=随机32字符
BETTER_AUTH_URL=http://localhost:3000
USE_MOCK=false          # true = 跳过 AI 调用，返回 MOCK_ANALYSIS
SIMULATE_TIMEOUT=false  # true = 模拟超时（QA 测试用）
```

---

## 写入边界（终端隔离）

| 终端 | 角色 | 可以写 | 禁止写 |
|------|------|--------|--------|
| A（管理部） | 本文件 | `spec/` `src/shared/types.ts` `docs/collaboration/` | 任何 `src/app/` 业务代码 |
| B（前端 UI 部） | UI 实现 | `src/app/(tool)/` `src/app/(marketing)/` `src/components/ui/` | `src/app/actions/` `src/db/` `src/app/(auth)/` `src/lib/` |
| C（AI 后端部） | AI 逻辑 | `src/app/actions/` `src/lib/ai/` | `src/app/(tool)/` `src/app/(marketing)/` `src/db/` `src/app/(auth)/` |
| D（数据库认证部） | 数据库+认证 | `src/db/` `src/app/(auth)/` `src/lib/usage.ts` `drizzle/` | `src/app/(tool)/` `src/app/(marketing)/` `src/app/actions/` `src/components/` |
| E（检验部） | QA 验收 | `docs/collaboration/检验部/` | 任何业务代码 |
