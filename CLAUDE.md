# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Purpose

Generate high-quality iPhone wallpapers with retro/themed designs (e.g., iPod Classic, Casio watch, Game Boy) using HTML/CSS for design and Puppeteer for PNG export at iPhone-native resolutions.

## Commands

```bash
# Install dependencies
npm install

# Generate a specific wallpaper theme
node generate.js --theme <theme-name>

# Generate all themes
node generate.js --all

# Preview a theme in browser (without exporting)
node preview.js --theme <theme-name>
```

## Architecture

```
iphone_wallpapers/
├── CLAUDE.md
├── package.json
├── generate.js          # Puppeteer entry point — renders HTML → PNG
├── preview.js           # Opens theme HTML in browser for quick iteration
├── themes/
│   ├── base.css         # Shared resets, iPhone dimension variables
│   ├── <theme-name>/
│   │   ├── index.html   # The wallpaper design (HTML/CSS)
│   │   ├── lock.html    # Lock screen variant (if different)
│   │   └── home.html    # Home screen variant (if different)
├── fonts/               # Local font files (.woff2, .ttf)
├── assets/              # Shared SVGs, textures, noise PNGs
└── output/              # Exported PNGs (gitignored)
```

## Key Conventions

**iPhone Resolutions** — always design at these exact viewport sizes:
| Device | Width | Height |
|---|---|---|
| iPhone 14 / 15 | 1170 | 2532 |
| iPhone 14 Pro | 1179 | 2556 |
| iPhone SE | 750 | 1334 |

**Theme structure** — each theme lives in its own folder under `themes/`. A theme must have at least `index.html`. Lock/home variants are optional but preferred for a complete feel.

**Design workflow** — edit HTML/CSS in `themes/<name>/`, run `node generate.js --theme <name>` to get PNG output in `output/`. Use `preview.js` for rapid visual iteration without exporting.

**Fonts** — always embed fonts locally via `@font-face` in the HTML. Do not rely on Google Fonts or CDN links (no internet in headless Chrome during export).

**Assets** — shared textures (noise, grain, scanlines) live in `assets/` and are referenced with relative paths from the HTML.

## Puppeteer Export Settings

- Device scale factor: `2` (retina)
- Screenshot type: `png`
- Full page: `false` — clip to exact viewport
- Always `await page.waitForTimeout(500)` before screenshot to let CSS animations/fonts settle

## Theme Design Principles

- Each theme should have a **lock screen** and **home screen** variant
- Lock screen: shows time widget integrated into the design
- Home screen: icon grid area should remain unobstructed (center of screen)
- Retro themes should use **authentic color palettes** (e.g., Casio: #1a1a1a bezel, #b8c4a0 LCD; iPod: aluminum silver + colored click wheel)
- Use CSS variables in each theme's HTML for easy color-scheme swapping
