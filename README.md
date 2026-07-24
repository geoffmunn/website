# OpenClaw Long-Running Request Demo

This repository is a demo harness for **OpenClaw long-running requests**. The goal is to hand the agent a single prompt—[`WEBSITE_BUILD_REQUIREMENTS.md`](./WEBSITE_BUILD_REQUIREMENTS.md)—and have it complete the full website build end-to-end without further guidance.

## How to use

1. Point OpenClaw at this repository (or a fresh clone with only the requirements file).
2. Pass `@WEBSITE_BUILD_REQUIREMENTS.md` as the sole prompt / task input.
3. Let the agent run until it finishes implementing the brief.

No additional instructions should be required. The requirements file is the complete project brief.

## What the agent should build

**Aetheria Space Excursions** — a luxury space tourism portal using:

| Constraint | Detail |
|---|---|
| Stack | Semantic HTML5, vanilla ES6+ JavaScript, modern CSS3 |
| Frameworks | None (no React, Tailwind, jQuery, Bootstrap, etc.) |
| Pages | `index.html`, `destinations.html`, `booking.html` |
| Assets | `css/styles.css`, `js/main.js` |

Expected capabilities include glassmorphism UI, responsive layout, destination filtering, native `<dialog>` modals, localStorage-backed voyage selection, and a multi-step booking wizard with validation and live pricing.

## Previewing the result

After the agent completes the build, open the site with any static server, for example:

```bash
npx serve .
```

Then visit the home, destinations, and booking pages in a browser.

## Repository contents

- `WEBSITE_BUILD_REQUIREMENTS.md` — full build brief (the prompt)
- Built site files (`index.html`, `destinations.html`, `booking.html`, `css/`, `js/`) — produced by the agent; may be absent until a run completes
