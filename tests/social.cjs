// Export a branded Open Graph image using the same layout and art as the site.
const { chromium } = require("@playwright/test");
const { resolve } = require("node:path");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      reducedMotion: "reduce",
    });
    await page.goto(process.env.PREVIEW_URL || "http://localhost:4180/");
    await page.addStyleTag({
      content: `
 header,footer,.skip,.progress,.row,.byline,.metrics,.band,#projects,.lower{display:none!important}
 .hero{height:630px;min-height:630px;padding:0}
 .intro:after{content:'dineshsqlde-dev.github.io';color:var(--sub);display:block;margin-top:46px;font-size:21px}
 `,
    });
    await page.waitForSelector(".person img");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: resolve(__dirname, "../public/social.png") });
  } finally {
    await browser.close();
  }
})();
