# WOWStudio Pricing Table

A pricing table block for the WordPress block editor. It has plans with a monthly / yearly toggle, rolling-digit price animation, responsive controls and typography and colour settings for every element.

**[Live demo →](https://shariful.wowstudio.dev/pricing-table-block/)** The demo is styled to match the site entirely from the block's own settings.

![Pricing Table block: three dark plans with a lime featured plan and a monthly / yearly switch](.github/screenshot.jpg)

## Features

**Billing toggle**
- Switch or segmented-button style, with custom labels and a "Save 20%" style badge.
- Choose which period is shown by default, and set its alignment and spacing per device.
- Price animation: rolling digits (odometer style), fade, or none.
- Built on the [Interactivity API](https://developer.wordpress.org/block-editor/reference-guides/interactivity-api/). It is rendered on the server, so the correct prices are in the HTML before any JavaScript runs.

**Plans**
- Edit the name, description, price, notes, features and button directly on the canvas.
- Each feature can be marked included or not included, and features can be reordered from the sidebar.
- Set the currency symbol, place it before or after the amount, and set the period suffixes ("/month", "/year").
- Prices can be numbers (`29`, `1,299`, `9.99`) or words (`Free`, `Custom`).
- A toolbar button switches the editor preview between monthly and yearly prices.

**Responsive controls**
- Columns, gaps, card padding, button padding, content alignment and font sizes, line heights and letter spacing can be set separately for desktop, tablet and mobile.
- The device switch in the sidebar is synced with the editor's device preview.

**Styles**
- Font settings (family from your theme, size, weight, style, case, line height, letter spacing) and colours for the toggle, badge, plan name, description, price, currency, period, note, features, button and ribbon.
- Cards: background, border, border width, radius, shadow presets and a hover effect (lift or glow).
- A featured-plan style with its own colours, border, radius, shadow, desktop scale and three ribbon designs (pill, corner, top bar).
- Each plan can override the table's colours, border, shadow and scale for itself.
- Button: solid or outline, full width or auto, with hover colours.

**Accessibility**
- The toggle is a real `role="switch"` with `aria-checked`. The segmented style uses `aria-pressed` buttons.
- Screen readers hear one clear price per plan ("$29 per month") instead of the animated digits.
- A polite live region announces when the billing period changes.
- Features that aren't included are announced as "Not included".
- Fully keyboard operable, with visible focus styles.
- Respects `prefers-reduced-motion`.

**Use it outside the block editor**

Save a table as a synced pattern, then place it anywhere that accepts shortcodes (Elementor, classic content, widgets):

```
[wowstudio_pricing pattern="123"]
```

The Patterns screen shows the ready-to-copy shortcode for each pattern that contains a pricing table. When a page uses the shortcode, its CSS and scripts load in `<head>`, so it never flashes unstyled.

## Requirements

- WordPress 6.5 or later (Interactivity API and script modules)
- PHP 7.4 or later

## Installation

**From a release zip:** download the zip, then go to *Plugins → Add New → Upload Plugin*.

**From source:**

```bash
git clone https://github.com/Shaikat0509/wowstudio-pricing-table.git
cd wowstudio-pricing-table
npm install
npm run build
```

Copy or symlink the folder into `wp-content/plugins/` and activate **WOWStudio Pricing Table**. The `build/` folder is committed, so a plain clone also works without building.

## Development

```bash
npm start          # watch mode
npm run build      # production build
npm run plugin-zip # installable zip (build + includes + main file)
```

### Project structure

```
wowstudio-pricing-table.php   Plugin bootstrap: registers both blocks and the "WOWStudio" category
includes/
  style-map.json              One map of block attribute → CSS custom property, shared by JS and PHP
  style-vars.php              PHP side of the map: sanitises values and builds the inline variables
  icons.php                   Feature icons (SVG)
  shortcode.php               [wowstudio_pricing] shortcode and early asset loading
src/
  pricing-table/              Parent block: settings, toggle, styles, front-end view module
    block.json  edit.js  index.js  render.php  view.js  style.scss  editor.scss
  pricing-plan/               Child block: one plan (only allowed inside a pricing table)
    block.json  edit.js  index.js  render.php
  shared/
    controls.js               Responsive, colour and typography controls used by both blocks
    style-vars.js             JS side of the style map (editor preview)
    icons.js
```

### How styling works

Every style setting maps to a CSS custom property through `includes/style-map.json`. The editor (`style-vars.js`) and the front end (`style-vars.php`) read the same map, so what you see in the editor is what the page renders. The stylesheet only reads variables, using fallback chains:

```
plan override  →  featured style (featured plans only)  →  table style  →  built-in default
--wpt-p-*          --wpt-f-*                                --wpt-*
```

Responsive values use `-d`, `-t` and `-m` suffixes (tablet ≤ 1024px, mobile ≤ 767px). Tablet falls back to desktop and mobile falls back to tablet.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).

Built by [Shariful Islam Shaikat](https://shariful.wowstudio.dev/) · [WOWStudio](https://wowstudio.dev/)
