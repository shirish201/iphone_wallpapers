const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const args = require('minimist')(process.argv.slice(2));

const RESOLUTIONS = {
  iphone14: { width: 1170, height: 2532 },
  iphone14pro: { width: 1179, height: 2556 },
  iphonese: { width: 750, height: 1334 },
};

const RESOLUTION = RESOLUTIONS[args.res] || RESOLUTIONS.iphone14;
const OUTPUT_DIR = path.join(__dirname, 'output');

async function exportTheme(browser, themeName, variant = 'index') {
  const htmlPath = path.join(__dirname, 'themes', themeName, `${variant}.html`);
  if (!fs.existsSync(htmlPath)) return;

  const page = await browser.newPage();
  await page.setViewport({ ...RESOLUTION, deviceScaleFactor: 2 });
  await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));

  const outFile = path.join(OUTPUT_DIR, `${themeName}-${variant}.png`);
  await page.screenshot({ path: outFile, type: 'png', fullPage: false });
  await page.close();
  console.log(`Exported: ${outFile}`);
}

async function run() {
  const browser = await puppeteer.launch();

  const themeName = args.theme;
  const exportAll = args.all;

  if (!themeName && !exportAll) {
    console.error('Usage: node generate.js --theme <name> [--res iphone14|iphone14pro|iphonese]');
    console.error('       node generate.js --all');
    process.exit(1);
  }

  const themes = exportAll
    ? fs.readdirSync(path.join(__dirname, 'themes')).filter(d =>
        fs.statSync(path.join(__dirname, 'themes', d)).isDirectory()
      )
    : [themeName];

  for (const theme of themes) {
    const themeDir = path.join(__dirname, 'themes', theme);
    if (!fs.existsSync(themeDir)) {
      console.error(`Theme not found: ${theme}`);
      continue;
    }
    const variants = fs.readdirSync(themeDir)
      .filter(f => f.endsWith('.html'))
      .map(f => f.replace('.html', ''));

    for (const variant of variants) {
      await exportTheme(browser, theme, variant);
    }
  }

  await browser.close();
}

run().catch(err => { console.error(err); process.exit(1); });
