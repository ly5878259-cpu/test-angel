const express = require('express');
const { chromium } = require('playwright-core');
const chromiumExec = require('@sparticuz/chromium');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/auto-click', async (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).json({ error: 'URL required' });

  try {
    const browser = await chromium.launch({
      args: chromiumExec.args,
      executablePath: await chromiumExec.executablePath(),
      headless: true,
    });

    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });

    // ⬇ CLICK BUTTONS HERE
    const buttons = [
      { text: "Get Link", clicks: 1 },
      { text: "Watch Ads", clicks: 1 },
      { text: "Continue", clicks: 1 },
      { text: "Skip Ad", clicks: 10},
      { text: "Open", clicks: 1}
    ];

    for (const btn of buttons) {
      const button = page.locator(`text=${btn.text}`);
      const count = await button.count();

      if (count > 0) {
        for (let i = 0; i < btn.clicks; i++) {
          await button.first().click();
          await page.waitForTimeout(1000);
        }
      }
    }

    const title = await page.title();
    await browser.close();

    res.status(200).json({ success: true, title });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});