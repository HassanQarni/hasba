# حِسبة V 1.3.3

Open `index.html` directly for the single-file Arabic/English payment calendar. Motion, NumberFlow and the catalog are embedded. The Windows build also uses this file. Website installation and offline navigation use the extra static assets below.

## Privacy

A new browser profile on a new origin starts empty. The app keeps payments, settings and paid status in localStorage. Anyone sharing the same browser profile and origin can see that data. Use a dedicated origin and keep its address stable. Moving domains, changing browsers or switching from the local file to HTTPS does not transfer records. Export a JSON backup before moving, then import it on the new origin. Import replaces existing data after confirmation. CSV is for spreadsheets. Keep both downloads private.

Images must come from the device. Old remote image links are ignored. The app has no analytics, third-party requests, keys or backend. Hosting providers still receive ordinary requests for public files. Leave analytics, injected scripts and HTML rewriting off.

## Manual deployment without GitHub

Use the prepared `deploy/` directory. To regenerate it after any edit, run `node package-site.cjs` in the project root with Node.js 22 or later. No npm install is needed. The script validates the embedded scripts, worker and catalog, copies only the public files and generates CSP hashes. Never edit the generated HTML separately. A changed script without an updated hash will be blocked.

Upload only these six files together, with index.html at the site root.

- `index.html`
- `manifest.webmanifest`
- `icon-192.png` and `icon-512.png`
- `sw.js`
- `_headers`

Do not upload the repository, Windows files, backups or exports.

### Recommended option — Cloudflare Pages

1. When ready, sign in to Cloudflare and open Workers & Pages. Select Create application, then the Pages direct upload or drag-and-drop option.
2. Choose an available public project name unrelated to any personal account. Drag the prepared `deploy` folder into the upload area and choose Deploy site.
3. Open the assigned HTTPS address ending in `.pages.dev`. Verify the response headers include `connect-src 'none'` and `frame-ancestors 'none'`. Check an empty first visit in a fresh browser profile.
4. For updates, regenerate the folder and create a new production deployment in the same project. Keep the same address. [Direct Upload guide](https://developers.cloudflare.com/pages/get-started/direct-upload/)

Cloudflare offers [unmetered static requests](https://developers.cloudflare.com/pages/functions/pricing/) and lists [Riyadh and Jeddah](https://www.cloudflare.com/press/press-releases/2024/cloudflare-expands-presence-and-team-in-middle-east/) in its network. This is a reason to expect good regional performance. Actual routing and latency depend on the visitor's ISP.

[Netlify Drop](https://docs.netlify.com/start/quickstarts/netlify-drop-quickstart/) also accepts this folder with the same headers and provides HTTPS on `.netlify.app`. Its [Free plan](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) has a monthly credit allowance. [Vercel Hobby](https://vercel.com/docs/plans) has free usage limits and HTTPS on `.vercel.app`. It would need its own header configuration. This package targets Cloudflare Pages and Netlify.

## Installation and offline use

Open the HTTPS root online, wait for the page to load, then reload once online. Use Install app in supported browsers or Share → Add to Home Screen in Safari. Test by reopening the root offline. The worker uses navigation preload to cache only the static HTML response, with no application fetch requests. Offline navigation requires browser support for navigation preload and available cache space. Clearing site data removes both the cache and local records. The worker validates the HTML before serving it, removes obsolete Hasba caches for this scope on activation and bypasses URLs containing a query. If a previous installation shows a blank page, open the site with `?v=1.3.3` once online. Embedded iOS browsers may not support offline mode. Use Safari for installation. Do not clear website data to repair the cache.

## Windows

Copy `index.html` to `windows/app/index.html` before a local Electron build. From `windows/`, run `npm install` and `npm run dist:win` when a build is required. These build steps need dependency downloads. The existing Windows workflow targets release tag `v1.3.3`. Static deployment is independent of that workflow.
