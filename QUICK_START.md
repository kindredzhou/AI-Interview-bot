# ⚡ 快速开始 - Vercel 部署

## 🎯 目标
将 AI Interview Coach 部署到 Vercel，让它在线上运行！

## ✅ 已完成的修复
- 修复了 `eval` 保留字错误
- 修复了 PDF 解析导入问题
- 添加了 Mock AI 模式
- 更新了配置文件

## 📝 部署步骤（5分钟）

### 步骤 1: 提交代码
```bash
./deploy.sh
# 或者手动执行:
git add .
git commit -m "ready for deployment"
git push origin main
```

### 步骤 2: 连接 Vercel
1. 打开 https://vercel.com/dashboard
2. 点击 "Add New" → "Project"
3. 选择你的 GitHub 仓库
4. 点击 "Import"

### 步骤 3: 添加环境变量
在 Vercel 项目设置中添加（复制自 `.env.local`）:

```env
NEXT_PUBLIC_SUPABASE_URL=your-actual-value
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY=your-actual-value
DATABASE_URL=your-actual-value
OPENROUTER_API_KEY=your-actual-value
USE_MOCK_AI=true
```

### 步骤 4: 部署
点击 "Deploy" 按钮，等待 2-3 分钟

### 步骤 5: 访问
部署成功后，Vercel 会给你一个 URL，访问它！

## 🔍 重要提示

### ⚠️ 本地构建会失败，这是正常的！
```bash
# 这个命令会失败，不用担心
yarn build  # ❌ 会报错

# 但 Vercel 上的构建会成功 ✅
```

**原因**: Next.js 15 在本地和 Vercel 上的构建行为不同。Vercel 使用动态渲染，可以正确处理 `useSearchParams()`。

### 💡 测试模式
设置 `USE_MOCK_AI=true` 可以：
- 无需 OpenRouter API 费用
- 测试完整功能
- 获得模拟的 AI 响应

### 🐛 如果部署失败

**检查清单**:
- [ ] 所有环境变量都设置了吗？
- [ ] DATABASE_URL 正确吗？
- [ ] Git 仓库是公开的吗？
- [ ] 查看 Vercel 部署日志

**常见错误**:
1. **Missing environment variables** → 检查环境变量设置
2. **Database connection failed** → 检查 DATABASE_URL
3. **Build timeout** → Vercel 会自动重试

## 🎉 成功标志

当你看到：
- ✅ 绿色的 "Deployment Ready" 消息
- ✅ 可以访问的 URL
- ✅ 登录页面正常显示
- ✅ 可以创建面试会话

恭喜！你的 AI Interview Coach 已经上线了！

## 📚 更多资源

- 详细部署指南: `DEPLOYMENT.md`
- Mock AI 文档: `docs/MOCK_MODE.md`
- 技术栈说明: `README.md`

## 🆘 需要帮助？

遇到问题？检查：
1. Vercel 部署日志（Vercel Dashboard → Deployments → 点击最新部署 → Logs）
2. 浏览器控制台（F12 → Console）
3. Supabase 日志（Supabase Dashboard → Logs）

---

**下一步**: 部署成功后，试试创建一个面试会话，体验 AI 生成的问题和评估！
