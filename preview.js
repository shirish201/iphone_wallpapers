const path = require('path');
const fs = require('fs');
const os = require('os');
const { exec } = require('child_process');
const args = require('minimist')(process.argv.slice(2));

const themeName = args.theme;
const variant = args.variant || 'index';

if (!themeName) {
  console.error('Usage: node preview.js --theme <name> [--variant lock|home|index]');
  process.exit(1);
}

const htmlPath = path.join(__dirname, 'themes', themeName, `${variant}.html`);

if (!fs.existsSync(htmlPath)) {
  console.error(`Not found: ${htmlPath}`);
  process.exit(1);
}

// Wrap in a scaled preview so the full 1170x2532 canvas fits a browser window
const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
const wrapper = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Preview: ${themeName}/${variant}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #1a1a1a; display: flex; justify-content: center; padding: 20px; min-height: 100vh; }
  .frame-wrap {
    transform-origin: top center;
    transform: scale(0.35);
    width: 1170px;
    height: 2532px;
    flex-shrink: 0;
  }
  iframe {
    width: 1170px;
    height: 2532px;
    border: none;
    border-radius: 60px;
    box-shadow: 0 0 0 12px #333, 0 40px 80px rgba(0,0,0,0.8);
  }
  .label {
    position: fixed; bottom: 16px; left: 50%;
    transform: translateX(-50%);
    font-family: monospace; font-size: 13px;
    color: #555; letter-spacing: 2px;
  }
</style>
</head>
<body>
  <div class="frame-wrap">
    <iframe src="${fileUrl}"></iframe>
  </div>
  <div class="label">${themeName.toUpperCase()} · ${variant.toUpperCase()}</div>
</body>
</html>`;

const tmpFile = path.join(os.tmpdir(), `wallpaper-preview-${themeName}-${variant}.html`);
fs.writeFileSync(tmpFile, wrapper);

if (process.platform === 'win32') {
  exec(`cmd.exe /c start "" "${tmpFile}"`);
} else {
  const open = process.platform === 'darwin' ? 'open' : 'xdg-open';
  exec(`${open} "${tmpFile}"`);
}
console.log(`Preview: ${themeName}/${variant}`);
