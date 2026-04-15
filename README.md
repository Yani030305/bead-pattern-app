# 拼拼豆豆图纸生成器

一个基于 Next.js 构建的拼拼豆豆图纸生成工具，可以将图片转换为拼拼豆豆图纸。

## 功能特性

- 图片上传：支持上传任意图片作为原始素材
- AI 预处理：提供多种 AI 风格简化选项（照片简化、插画简化、自定义提示词）
- 图纸生成：将图片转换为拼拼豆豆像素图纸
- 参数调整：可自定义网格宽度和颜色合并强度
- 编辑工具：提供画笔、橡皮擦、取色器和颜色替换工具
- 历史记录：支持撤销和重做操作
- 导出功能：可导出生成的图纸
- 色板统计：显示每种颜色的使用数量

## 技术栈

- Next.js 16.1.6
- React 19.2.3
- TypeScript 5
- Tailwind CSS 4

## 快速开始

### 安装依赖

```bash
npm install
# 或
yarn install
# 或
pnpm install
```

### 启动开发服务器

```bash
npm run dev
# 或
yarn dev
# 或
pnpm dev
```

打开 [http://localhost:3000/studio](http://localhost:3000/studio) 查看应用。

### 构建生产版本

```bash
npm run build
```

### 运行生产版本

```bash
npm run start
```

## 使用说明

1. 上传图片：点击上传按钮选择一张图片
2. 选择预处理模式（可选）：
   - 直接使用原图
   - AI 简化（照片）
   - AI 简化（插画）
   - 自定义提示词
3. 调整参数：设置网格宽度和颜色合并强度
4. 生成图纸：点击"生成拼拼豆豆图纸"按钮
5. 编辑图纸：使用编辑工具对生成的图纸进行调整
6. 导出图纸：点击导出按钮保存图纸

## 项目结构

```
bead-pattern-app/
├── app/
│   ├── api/           # API 路由
│   ├── studio/        # 工作室页面
│   ├── page.tsx       # 首页
│   └── layout.tsx     # 根布局
├── components/        # React 组件
├── lib/               # 工具函数和类型定义
├── public/            # 静态资源
└── package.json
```

## License

MIT
