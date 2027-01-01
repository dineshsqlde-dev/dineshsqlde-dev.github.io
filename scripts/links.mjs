// Node 22+ with native TypeScript stripping. Check built assets and public destinations.
import { readFile, stat } from "node:fs/promises";
import {
  LINKS,
  skillIcons,
  CERTIFICATIONS,
  verification,
} from "../src/data/site.ts";
const html = await readFile("dist/index.html", "utf8");
const local = new Set([
  ...Array.from(html.matchAll(/(?:href|src)="(\/[^"]+)"/g), (m) => m[1]),
  "/Dinesh-Kumar-Yarragudi.pdf",
  "/profile.webp",
  "/silhouette.svg",
  "/halo.svg",
  "/stream.svg",
  ...Object.values(skillIcons).map((name) => "/tech-icons/" + name + ".svg"),
  "/social.png",
  "/sitemap.xml",
  "/robots.txt",
  "/microsoft-associate.svg",
  "/microsoft-fundamentals.svg",
]);
for (const path of local)
  if (!(await stat("dist" + path)).size) throw Error(path + " is empty");
console.log(local.size + " local assets found");
const links = [
  LINKS.github,
  LINKS.linkedin,
  ...CERTIFICATIONS.map(
    ({ slug: s }) =>
      verification[s] ||
      "https://learn.microsoft.com/en-us/credentials/certifications/" + s + "/",
  ),
  process.env.VITE_BOOKING_URL,
].filter(Boolean);
await Promise.all(
  links.map(async (url) => {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(12000) });
      await res.body?.cancel();
      console.log(res.status, url);
      if ([404, 410].includes(res.status)) process.exitCode = 1;
      else if (!res.ok) console.warn("External check inconclusive", url);
    } catch (e) {
      console.warn(
        "External check inconclusive",
        url,
        e.cause?.code || e.message,
      );
    }
  }),
);
