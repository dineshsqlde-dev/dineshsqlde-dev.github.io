// Refresh the portfolio from the public, signed-out Microsoft Learn pages.
// Keep only earned dates. Validation protects against an ID being pasted
// into the wrong card. A failed refresh leaves the previous file intact.
const { chromium } = require("@playwright/test");
const { writeFile } = require("node:fs/promises");
const { resolve } = require("node:path");

const badgeSources = {
  "/microsoft-associate.svg": "microsoft-certified-associate-badge.svg",
  "/microsoft-fundamentals.svg": "microsoft-certified-fundamentals-badge.svg",
};
async function sync() {
  const { CERTIFICATIONS, credentialUrl } = await import("../src/data/site.ts");
  const earnedDates = {};
  const browser = await chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
  });
  try {
    for (const cert of CERTIFICATIONS) {
      const id = cert.credential_id?.trim().toLowerCase();
      if (!id) continue;
      if (Object.hasOwn(earnedDates, id))
        throw Error("Duplicate credential ID for " + cert.exam);
      const page = await browser.newPage({ locale: "en-US" });
      await page.goto(credentialUrl(cert), { waitUntil: "domcontentloaded" });
      // Learn renders the record with JavaScript after returning a generic profile.
      const main = page.locator("main");
      await main
        .getByText("Earned on:", { exact: false })
        .first()
        .waitFor({ state: "attached", timeout: 15000 });
      const text = (await main.innerText()).replace(/\s+/g, " ");
      const recordId = text
        .match(/Credential ID:\s*([A-Za-z0-9]+)/i)?.[1]
        ?.toLowerCase();
      const earned = text.match(
        /Earned on:\s*([A-Za-z]+ \d{1,2}, \d{4})/i,
      )?.[1];
      if (
        recordId !== id ||
        !text.includes("Microsoft Certified: " + cert.name) ||
        !text.includes("Dinesh Kumar Yarragudi") ||
        !earned ||
        !(await main
          .locator("img")
          .evaluateAll(
            (imgs, badge) =>
              imgs.some((img) =>
                new URL(img.src).pathname.endsWith("/" + badge),
              ),
            badgeSources[cert.badge],
          ))
      ) {
        throw Error(
          "Check the Microsoft Learn ID, holder, title and badge for " +
            cert.exam,
        );
      }
      earnedDates[id] = new Date(earned + " UTC").toISOString().slice(0, 10);
      console.log(cert.exam, cert.name, earnedDates[id]);
      await page.close();
    }
  } finally {
    await browser.close();
  }
  await writeFile(
    resolve(__dirname, "../src/data/learn-earned.json"),
    JSON.stringify(earnedDates, null, 2) + "\n",
  );
}
sync().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
