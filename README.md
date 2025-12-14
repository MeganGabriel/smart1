# Smart1 QCoder - AI Resume Generator

一个集成 AI 简历生成和 PDF 导出的全栈应用。

## 项目结构

```
smart1-qcoder_vscode/
├── smart1/              # 前端 AI 简历生成应用（Next.js + Gemini API）
├── pdf-server/          # PDF 渲染服务（Puppeteer）
└── package.json         # 根目录工具链（VS Code 扩展开发环境，可选）
```

## 快速开始

### 1. 安装依赖

```bash
# 前端应用
cd smart1
npm install

# PDF 服务
cd ../pdf-server
npm install
```

### 2. 配置环境变量

在 `smart1/.env.local` 中设置：

```env
GEMINI_API_KEY=你的_Gemini_API_密钥
```

### 3. 启动服务

**终端 1：启动 PDF 服务**
```bash
cd pdf-server
npm start  # 默认端口 18787
```

**终端 2：启动前端应用**
```bash
cd smart1
npm run dev  # 默认端口 3000 或其他
```

## 功能特性

- ✅ AI 驱动的简历内容生成（基于 Google Gemini）
- ✅ 实时预览编辑
- ✅ 高质量 PDF 导出（Puppeteer）
- ✅ 支持 URL 或 HTML 模式导出

## 常见问题

详见各子项目的 README：
- [smart1/README.md](./smart1/README.md)
- [pdf-server/README.md](./pdf-server/README.md)

## 技术栈

- **前端**: Next.js / React, Gemini API
- **后端**: Node.js, Puppeteer
- **开发**: TypeScript, VS Code

## License

MIT
