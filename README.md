# Lost Messages

An interactive archival sea-chart canvas where messages drift across the tide in corked glass bottles and shatter into physics-driven serif ink letters that can be revived with a double-click.

**Live App:** https://anand0295.github.io/lost-messages/

## Features
- **Nautical Archival Canvas**: Cached offscreen crumpled parchment (`#F3EFE0`) chart with compass rose, coastal lighthouse with sweeping lantern beam, striped-sail schooner, origami boat, and hand-inked wave contours.
- **Watercolor & Folk-Art Marine Life**: Pre-rasterized grumpy pufferfish, drifting jellyfish, indigo folk-art crab & seahorse, cheeky octopus, seabed shells/starfish, swaying kelp, rising bubbles, and a speckled baleen whale—click any creature for dry philosophical & nautical quips.
- **85+ Seeded Bottles**: Includes 35 global Millennial/Gen-Z philosopher bottles and 50 curated public community bottles inspired by [Textjar](https://textjar.app/).
- **Physics Letter Pile**: Powered by `matter-js` with pre-composited bottle/label sprites and cached glyph bitmaps for smooth 60 FPS rendering; double-click any fallen letter inside a bottle to reassemble the original note.
- **Static + Full-Stack Modes**: Runs against the Express backend locally (`npm run dev:server`) and seamlessly persists bottles/messages in `localStorage` on static GitHub Pages.

## Local Development

```bash
npm install
npm run dev:server   # API on http://localhost:3001
npm run dev:client   # Vite UI on http://localhost:5181
```

## Owner / Admin Login

Use the seeded owner account to manage all pre-seeded bottles (`My Bottles`) locally or in your browser's `localStorage` on GitHub Pages:

- **Email:** `demo@textjar.local`
- **Password:** `textjar-demo-123`
- **Owner Quick-Fill URL (GitHub Pages):** `https://anand0295.github.io/lost-messages/?owner=1` (shows the **Use Demo Account** button in your browser only; pass `?owner=0` to hide it again)

> Note: Since this repository is public and GitHub Pages runs statically per-browser in `localStorage`, these credentials only apply to the seeded demo owner record inside each visitor's own browser session or your local dev server.

## Credits
Inspired by Mori Liu's [Textjar](https://textjar.app/).
