import express from "express";
import puppeteer from "puppeteer";

const app = express();

// 全局错误捕获（在所有中间件之前）
app.use((err, req, res, next) => {
  console.error('[全局错误]', err);
  res.status(500).json({ error: '服务器内部错误', detail: err.message });
});

app.use(express.json({ limit: "10mb" }));

// CORS
const ALLOWED_ORIGINS = new Set([
  "http://localhost:3000",
  "http://127.0.0.1:3000"
]);

app.use((req, res, next) => {
  console.error(`[请求] ${req.method} ${req.path} from ${req.headers.origin || '(无 origin)'}`);
  
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Expose-Headers", "Content-Disposition");
  }

  if (req.method === "OPTIONS") {
    console.error('[预检请求] 返回 204');
    return res.status(204).end();
  }
  next();
});

app.get("/healthz", (_req, res) => {
  console.error('[健康检查] OK');
  res.status(200).send("ok");
});

app.post("/pdf", async (req, res) => {
  console.error('[/pdf 路由] 开始处理请求');
  console.error('[/pdf 路由] req.body 类型:', typeof req.body, ', 长度:', JSON.stringify(req.body || {}).length);

  const { url, html, options } = req.body ?? {};

  if ((!url && !html) || (url && html)) {
    console.error('[/pdf 路由] 参数验证失败');
    return res.status(400).json({ error: "body 必须且只能提供 url 或 html 之一" });
  }

  if (html) {
    console.error('[/pdf 路由] HTML 长度:', String(html).length, '字符');
  }

  const marginMm = options?.marginMm ?? 12;
  let browser;

  try {
    console.error('[/pdf 路由] 启动 Puppeteer...');
    browser = await puppeteer.launch({
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"]
    });
    console.error('[/pdf 路由] Puppeteer 启动成功');

    const page = await browser.newPage();
    
    // 关键：设置视口为 A4 宽度（210mm ≈ 794px @ 96dpi）
    await page.setViewport({
      width: 794,  // A4 宽度
      height: 1123, // A4 高度（297mm）
      deviceScaleFactor: 1
    });
    
    page.setDefaultTimeout(10000);

    await page.emulateMediaType("screen");
    console.error('[/pdf 路由] 开始加载 HTML...');

    if (html) {
      await page.setContent(String(html), { 
        waitUntil: "load",
        timeout: 10000 
      });
    } else {
      await page.goto(String(url), { 
        waitUntil: "load",
        timeout: 10000 
      });
    }

    console.error('[/pdf 路由] HTML 加载完成，生成 PDF...');

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: options?.printBackground ?? true,
      landscape: options?.landscape ?? false,
      scale: options?.scale ?? 1,
      margin: {
        top: `${marginMm}mm`,
        right: `${marginMm}mm`,
        bottom: `${marginMm}mm`,
        left: `${marginMm}mm`
      }
    });

    console.error('[/pdf 路由] PDF 生成成功，大小:', pdfBuffer.length, '字节');
    console.error('[/pdf 路由] Buffer 类型:', pdfBuffer.constructor.name);
    console.error('[/pdf 路由] Buffer 前 20 字节:', pdfBuffer.slice(0, 20).toString('hex'));

    // 关键：先设置 Content-Type，再发送 Buffer
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="resume.pdf"');
    res.setHeader("Content-Length", pdfBuffer.length);
    
    // 用 res.end() 而不是 res.send()（确保发送原始 Buffer）
    res.status(200).end(pdfBuffer, 'binary');
    console.error('[/pdf 路由] 响应已发送');
  } catch (e) {
    console.error('[/pdf 路由] 错误:', e.message);
    console.error('[/pdf 路由] 堆栈:', e.stack);
    res.status(500).json({ error: "PDF 生成失败", detail: String(e?.message ?? e) });
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
      console.error('[/pdf 路由] 浏览器已关闭');
    }
  }
});

const DEFAULT_PORT = 18787;
const PORT = Number(process.env.PDF_SERVER_PORT ?? process.env.PORT ?? DEFAULT_PORT);

const server = app.listen(PORT, "127.0.0.1", () => {
  console.log(`pdf-server listening on http://127.0.0.1:${PORT}`);
});

server.on("error", (err) => {
  if (err?.code === "EADDRINUSE") {
    console.error(`端口 ${PORT} 已被占用。`);
  } else {
    console.error("启动失败:", err);
  }
  process.exit(1);
});