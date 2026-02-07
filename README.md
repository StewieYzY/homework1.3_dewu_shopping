# st-shopping-app（一体化电商项目）

## 一、项目简介

包含**用户端**（购物、下单、支付）与**管理后台**（商品/订单/用户管理）的电商项目，基于 Next.js 开发。本地单服务启动即可同时访问两端，数据通过本地数据库（Prisma）同步。

---

## 二、技术栈选型（匹配当前目录）

| 类别     | 选型说明 |
|----------|----------|
| 核心框架 | Next.js 16（App Router，`src` 目录为源码根目录） |
| 构建工具 | Turbopack + Webpack（双启动兼容，见下方启动方式） |
| 样式方案 | Tailwind CSS（含 PostCSS）+ Shadcn UI（管理端为 Ant Design Pro 风格布局） |
| 数据工具 | Prisma（数据模型管理，对应 `prisma/` 目录） |
| 组件配置 | `components.json`（UI 组件预设） |
| 依赖管理 | npm（对应 `package.json`、`package-lock.json`） |

---

## 三、架构设计逻辑（结合当前目录）

### 目录分工

| 目录       | 说明 |
|------------|------|
| `src/`     | 项目核心源码（用户端 + 管理端页面、组件、Server Actions） |
| `prisma/`  | 数据模型（`schema.prisma`）、种子（`seed.ts`）、本地数据库配置 |
| `public/` | 静态资源（含管理端上传图片目录 `uploads/`） |
| `.next/`   | 构建缓存目录（本地生成，已加入 .gitignore，不上传） |

### 路由隔离

- **用户端**：路由无前缀，如 `/`、`/goods`、`/cart`、`/checkout`、`/me`、`/orders`。
- **管理端**：以 `/dashboard` 为前缀，如 `/dashboard`（登录/工作台）、`/dashboard/products`、`/dashboard/orders`、`/dashboard/users`。

### 数据同步

管理端操作（增删改商品、查看订单与用户）通过 Prisma 写入/读取本地数据库，用户端实时读取同一数据库，无需额外同步。

---

## 四、一键安装指南（确保他人可复现）

1. **克隆仓库**
   ```bash
   git clone https://github.com/<你的用户名>/<仓库名>.git
   ```
   （将 `<你的用户名>/<仓库名>` 替换为你的 GitHub 仓库地址）

2. **进入项目目录**
   ```bash
   cd st-shopping-app
   ```
   （若克隆下来的目录名不同，请进入实际目录名）

3. **安装依赖**
   ```bash
   npm install
   ```
   自动安装 Prisma、Next.js、Tailwind、Shadcn 等所有依赖。

4. **环境变量与数据库**
   ```bash
   cp .env.example .env
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```
   - `.env` 中 `DATABASE_URL` 默认指向 `file:./dev.db`（SQLite，位于 `prisma/` 下）。
   - `db push` 根据 `prisma/schema.prisma` 创建/更新表；`db seed` 写入分类、示例商品、管理员账号。

5. **启动服务（二选一）**
   - **快速启动（默认 Turbopack）**：`npm run dev`
   - **兼容启动（若遇样式/解析问题）**：`npm run dev:webpack`

6. **启动成功后**，终端会显示本地地址，默认 **http://localhost:3000**。

---

## 五、访问地址

| 端         | 地址 |
|------------|------|
| 用户端     | http://localhost:3000（首次使用需登录） |
| 管理后台   | http://localhost:3000/dashboard（登录后访问工作台） |

---

## 六、测试账号

| 端         | 账号/手机号        | 密码/验证码 |
|------------|--------------------|-------------|
| 用户端     | 任意 11 位手机号（如 18900190000） | 验证码固定 **123456** |
| 管理后台   | **admin**          | **admin123** |

---

## 七、注意事项

- 需提前安装 **Node.js（v18+）**。
- 若依赖安装失败，可尝试：`npm install --force`。
- 若数据库报错：请确认已执行 `cp .env.example .env`，且 `prisma/` 下配置与本地环境一致；无需额外初始化，按「一键安装指南」执行 `npx prisma generate`、`npx prisma db push`、`npx prisma db seed` 即可。
- 数据库相关脚本：`npm run db:generate`（生成 Prisma Client）、`npm run db:push`（同步 Schema）、`npm run db:seed`（种子数据）、`npm run db:studio`（Prisma Studio 可视化管理）。
