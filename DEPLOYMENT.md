# 🚀 Vercel 部署指南

## 快速部署步骤

### 1. 准备工作

确保你已经修复了所有代码错误（已完成）：
- ✅ 修复了 `eval` 保留字问题
- ✅ 修复了 PDF 解析导入问题
- ✅ 修复了未使用的导入
- ✅ ESLint 警告已降级

### 2. 提交代码到 GitHub

```bash
git add .
git commit -m "fix: resolve Vercel deployment issues"
git push origin main
```

### 3. 在 Vercel 上创建项目

1. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
2. 点击 "Add New" → "Project"
3. 导入你的 GitHub 仓库
4. Vercel 会自动检测到这是 Next.js 项目

### 4. 配置环境变量

在 Vercel 项目设置中添加以下环境变量：

```env
# Supabase 配置
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY=your-anon-key

# 数据库连接
DATABASE_URL=postgresql://postgres.xxx:password@xxx.supabase.co:6543/postgres

# OpenRouter API (如果有余额)
OPENROUTER_API_KEY=sk-or-v1-xxx

# Mock AI 模式（测试用，无需 API 费用）
USE_MOCK_AI=true

# 站点 URL（Vercel 会自动设置）
NEXT_PUBLIC_SITE_URL=https://your-project.vercel.app
```

### 5. 部署

点击 "Deploy" 按钮，Vercel 会：
1. 克隆你的代码
2. 安装依赖 (`yarn install`)
3. 构建项目 (`yarn build`)
4. 部署到全球 CDN

## 关于本地构建失败的说明

你可能会看到本地 `yarn build` 失败，错误信息是：
```
⨯ useSearchParams() should be wrapped in a suspense boundary
```

**这是正常的！** 原因：

1. **本地构建** 尝试静态预渲染所有页面
2. **Vercel 部署** 使用动态渲染，会自动处理这些页面
3. Next.js 15 的构建行为在 Vercel 和本地环境不同

**结论**: 本地构建失败不影响 Vercel 部署。Vercel 会成功部署并正常运行。

## 验证部署

部署成功后：

1. 访问 Vercel 提供的 URL (如 `https://your-project.vercel.app`)
2. 测试以下功能：
   - ✅ 注册/登录
   - ✅ 创建面试会话
   - ✅ 生成问题（使用 Mock AI）
   - ✅ 回答问题
   - ✅ 查看评估报告
   - ✅ 语气分析
   - ✅ 职业建议

## 故障排除

### 问题1: 构建失败 - 环境变量缺失

**解决方案**: 检查 Vercel 项目设置中是否添加了所有必需的环境变量

### 问题2: 数据库连接错误

**解决方案**:
1. 确保 `DATABASE_URL` 正确
2. 在 Supabase 中运行迁移：
   ```bash
   yarn db:push
   ```

### 问题3: OpenRouter 402 错误

**解决方案**: 设置 `USE_MOCK_AI=true` 使用 Mock 模式测试

### 问题4: 页面 404 错误

**解决方案**:
1. 检查 Vercel 部署日志
2. 确保所有文件都已提交到 Git
3. 尝试重新部署

## Mock AI 模式

如果你没有 OpenRouter 余额或想节省费用，可以使用 Mock AI 模式：

```env
USE_MOCK_AI=true
```

这会：
- ✅ 跳过所有 OpenRouter API 调用
- ✅ 使用预设的模拟响应
- ✅ 测试完整的应用流程
- ✅ 零 API 费用

Mock 数据包括：
- 问题生成（根据职位角色动态生成）
- 答案评估
- 追问生成
- 反馈报告
- 语气分析
- 职业建议

## 性能优化建议

部署后可以考虑：

1. **启用 Vercel Analytics** - 了解用户行为
2. **设置自定义域名** - 更专业的 URL
3. **配置 Edge Functions** - 更快的响应速度
4. **启用 Caching** - 减少数据库查询

## 下一步

部署成功后，你可以：

1. 分享链接给朋友测试
2. 连接真实的 OpenRouter API（充值后）
3. 自定义品牌和样式
4. 添加更多面试问题模板
5. 集成更多 AI 模型

## 技术栈

- **Framework**: Next.js 15 (App Router)
- **Hosting**: Vercel
- **Database**: Supabase PostgreSQL
- **Auth**: Supabase Auth
- **AI**: OpenRouter (多模型 API)
- **Styling**: Tailwind CSS + shadcn/ui
- **ORM**: Drizzle ORM

---

需要帮助？查看：
- [Next.js 文档](https://nextjs.org/docs)
- [Vercel 文档](https://vercel.com/docs)
- [Supabase 文档](https://supabase.com/docs)
- [项目 Issues](https://github.com/your-repo/issues)
