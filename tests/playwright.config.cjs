const { defineConfig } = require("@playwright/test");
const { resolve } = require("node:path");
module.exports = defineConfig({
  testDir: __dirname,
  testMatch: "**/*.spec.cjs",
  workers: 1,
  timeout: 45000,
  expect: { timeout: 6000, toHaveScreenshot: { maxDiffPixelRatio: 0.005 } },
  snapshotPathTemplate: "{testDir}/snapshots/{platform}/{arg}{ext}",
  use: {
    channel: process.env.PW_CHANNEL || "chrome",
    baseURL: "http://localhost:4182",
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  },
  webServer: {
    command: "node ../server/index.mjs",
    url: "http://localhost:4182",
    env: {
      PORT: "4182",
      SITE_ORIGIN: "http://localhost:4182",
      PORTFOLIO_DATA: resolve(__dirname, "test-results", "data"),
    },
  },
});
