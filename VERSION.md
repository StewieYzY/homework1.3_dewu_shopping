# 版本记录

## v1.0（当前可回滚基准）

- **标识**：前后端功能完整、流程跑通的首个稳定版本。
- **建议**：在本地执行 `git tag v1.0` 或创建分支 `release/1.0` 保存此版本，便于 UI 优化后回滚。
- **回滚方式**：
  - 若已打 tag：`git checkout v1.0`
  - 若已建分支：`git checkout release/1.0`
  - 或从版本库恢复该提交下的 `src/app/(user)/`、`src/components/`、`src/app/globals.css` 等前端相关文件。
- **v1.0 范围**：
  - 用户端：登录（手机号+验证码 123456）、商品列表（搜索/筛选/分页）、商品详情、购物车、下单支付（Mock 2s）、我的、订单列表与详情。
  - 技术栈：Next.js App Router、Tailwind、Shadcn UI、Prisma + SQLite、Server Actions。
  - 无管理后台业务实现（仅占位）。

---

## 当前（UI 优化后）

- 在 v1.0 基础上仅做 UI 优化，无新增功能。
- 参考设计图：登录、搜索/商品列表、订单列表、购物车、商品详情、结算页。
- 回滚到 v1.0 可恢复优化前的界面。

后续版本在此下方追加说明。
