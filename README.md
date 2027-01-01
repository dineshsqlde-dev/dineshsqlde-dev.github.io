# Dinesh Kumar Yarragudi | Portfolio

The Violet Orbit design uses the original portrait, a silhouette mask and animated SVG light trails. A sticky navigation row, résumé links, career timeline and contact form stay on the page at every screen size. The footer provides a motion toggle. Reduced motion and low-power devices get a simpler treatment automatically.

The project covers are illustrations. Select a case study to see the architecture, engineering decisions and an example with synthetic data directly below its row. Copy the address to share an example such as `/#case-snap`. The profile badges lead to filtered skills. The skills section supports category filters and text search. All certifications and awards are visible at `/#credentials`. Engineering notes expand in place.

React, TypeScript, Vite, Tailwind, Framer Motion hooks and Lucide. The portfolio runs as a static GitHub Pages site or with an optional single-process Node host. No browser secrets are required.

## Run locally

Use Node 24 for development and the link checker. In a fresh checkout, install with `npm ci`. The existing repository tracks node_modules, so use a clean checkout for a fresh install and leave dependency churn out of commits.

- `npm run dev` starts Vite with static-site behaviour.
- `npm run typecheck` checks TypeScript.
- `npm run build` produces dist.
- `npm run preview` previews the static output.
- `npm run serve` serves dist at http://localhost:4180 with contact submissions and daily page counts. Open the localhost address exactly. The API checks the browser origin.

## Updating content

- Edit src/data/site.ts for profile links, services, employment dates, projects, technologies and credentials. Populate availability, education and recommendations only with confirmed details. Add certifications to CERTIFICATIONS and workplace awards to AWARDS. For each certification, set `credential_id` to the public Microsoft Learn credential ID. Cards and the Person schema use that ID for direct verification. An empty ID falls back to the public certification description. Run `npm run sync:credentials` with Node 24, Chrome and the test dependencies installed to refresh the earned dates from the signed-out Microsoft Learn pages. The script checks the holder, title, ID and badge before saving dates to `src/data/learn-earned.json`. Visitors can view cached dates without contacting Microsoft. Follow the verification link for current status and expiration. Level badge assets come from Microsoft Learn ([Associate](https://learn.microsoft.com/en-us/media/learn/certification/badges/microsoft-certified-associate-badge.svg), [Fundamentals](https://learn.microsoft.com/en-us/media/learn/certification/badges/microsoft-certified-fundamentals-badge.svg)).
- Update src/components/CaseStudy.tsx and Projects.tsx together with the project list. The interactive examples in CaseStudy.tsx use synthetic data. Notes.tsx contains the short articles.
- Update the profile in vite.config.ts, the PDF in public and the social card alongside profile changes. With the local server running and test dependencies installed, `node tests/social.cjs` exports public/social.png. Build again to include changes.

## Contact, interviews and analytics

The static build prepares an email draft on the page. The visitor chooses whether to copy it or open an email app and sends the message from there. Set VITE_BOOKING_URL to a public HTTPS booking page to show an interview link. Only public values should be passed to Vite.

The Node host stores accepted messages as JSON lines in inbox.jsonl under the account's hidden .dky-portfolio folder. The server never serves that file. This is a file inbox. It does not forward email or send notifications. Open the file locally as the server owner to read messages. Set PORTFOLIO_DATA to change the directory and keep it private, persistent and outside the web root and Git. Remove messages once they are no longer needed.

Daily UTC page counts are stored as YYYY-MM-DD.views in the same folder. They count loads, including reloads, without cookies or visitor IDs. Do Not Track and Global Privacy Control suppress the counter. Rate limiting uses the socket address in memory for up to a minute. The host is designed for a single small instance, with a five-message limit per socket address per minute. A reverse proxy shares this allowance across visitors unless adjusted. Configure TLS, request limits and appropriate retention at the host before public use.

## Checks

With Chrome installed, run the following in the repository after building.

```sh
npm ci --prefix tests
npm test
npm run check:links
```

Playwright uses a separate loopback host on port 4182 with isolated test data. It rejects unexpected GitHub API requests, browser dialogs, new windows and page overlays. It checks both themes, axe results, keyboard navigation, the résumé, case studies, sample transformations, responsive widths, contact validation, storage and static mode. Visual comparisons use the Windows Chrome baselines in tests/snapshots. For intentional design changes or a new platform, inspect the screenshots from `npm --prefix tests run snapshots` before accepting new baselines. The link checker fails on missing assets or HTTP 404/410. It warns for inconclusive external checks such as LinkedIn bot blocking. There is no lint script.

## Publish only after approval

1. Review the redesign branch, including the generated PDF and diagrams. The repository root, canonical URL and sitemap assume https://dineshsqlde-dev.github.io/.
2. For a static deployment, leave the API variable empty to use email drafts. For the file inbox, host the Node server with a persistent private volume and an HTTPS reverse proxy to its loopback port. Set SITE_ORIGIN on that server to the exact public site origin without a trailing slash. Set the GitHub Actions repository variable PORTFOLIO_API_URL to the public HTTPS address ending in /api. The optional PORTFOLIO_BOOKING_URL variable sets the booking link. The workflow maps those variables to VITE_API_URL and VITE_BOOKING_URL at build time.
3. Set GitHub Pages source to GitHub Actions. Only when ready to publish, merge into main and push. The existing deploy workflow then checks types, builds and publishes dist. GitHub Pages does not run server/index.mjs.
