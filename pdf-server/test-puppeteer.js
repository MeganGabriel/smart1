import puppeteer from 'puppeteer';

(async () => {
  console.log('启动 Puppeteer...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  console.log('Puppeteer 启动成功！');

  const page = await browser.newPage();
  await page.setContent('<h1>测试</h1>');
  
  const pdf = await page.pdf({ format: 'A4' });
  console.log('PDF 生成成功，大小:', pdf.length, '字节');

  await browser.close();
  console.log('测试完成');
})();
