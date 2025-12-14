# pdf-server (Puppeteer)

## 启动
默认端口：`18787`

```bash
cd pdf-server
npm i
npm start
```

如需改端口：
```bash
PDF_SERVER_PORT=19999 npm start
# 或
PORT=19999 npm start
```

## 调用：传 URL
```bash
curl -X POST http://127.0.0.1:18787/pdf \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com/resume"}' \
  --output resume.pdf
```

## 调用：传 HTML
```bash
curl -X POST http://127.0.0.1:18787/pdf \
  -H "Content-Type: application/json" \
  -d '{"html":"<!doctype html><html><body><h1>Hello</h1></body></html>"}' \
  --output resume.pdf
```

## 常见问题：下载 PDF 与网页预览不一致（重点）
### 1) URL 模式的“状态丢失”
如果前端预览的内容依赖：localStorage / sessionStorage / 内存 state / 登录态 cookie，
那么 **服务端用 Puppeteer 打开同一个 URL 并不等于你浏览器里看到的预览**，导出内容会不同。
- 解决：把简历数据存在后端（用 id 打开），或把状态编码到 URL，或改用“传 HTML”模式把最终渲染结果交给服务端。

### 2) Puppeteer 默认 print 媒体导致样式差异
PDF 生成前建议强制使用 screen 媒体：
- `await page.emulateMediaType('screen')`

### 3) 背景色/渐变/阴影未输出
- `page.pdf({ printBackground: true })`

### 4) 字体/图片/异步渲染未完成就导出
建议在 `goto/setContent` 后做等待：
- `await page.goto(url, { waitUntil: 'networkidle0' })`（或 `setContent(..., { waitUntil: 'networkidle0' })`）
- `await page.evaluate(() => document.fonts?.ready)`（确保 webfont 加载完成）
- 必要时：等待某个“预览完成”的选择器出现（例如 `.resume-preview-ready`）

### 5) viewport 宽度/scale 与预览不同导致换行和分页差异
建议固定 viewport（示例）：
- `await page.setViewport({ width: 1200, height: 800, deviceScaleFactor: 2 })`
并在 `page.pdf` 中配合：
- `preferCSSPageSize: true`（如果你用 `@page { size: ... }` 控制纸张）
- 或明确 `format: 'A4'` / `width` / `height`

> 若你把 `/pdf` 的实现代码贴出来（入口文件 + handler），可以直接给出最小改动补丁（screen 媒体、等待、viewport、pdf 参数）。
