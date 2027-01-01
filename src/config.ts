/// <reference types="vite/client" />
const env = import.meta.env;
// The optional standalone host injects a flag, static Pages builds use the configured public API URL.
export const api = document.documentElement.dataset.localApi
  ? "/api"
  : (env.VITE_API_URL || "").replace(/\/$/, "");
export const calendar = env.VITE_BOOKING_URL?.startsWith("https://")
  ? env.VITE_BOOKING_URL
  : "";
export const resume = "/Dinesh-Kumar-Yarragudi.pdf";
export function recordView() {
  if (
    !api ||
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl
  )
    return;
  fetch(api + "/view", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
  }).catch(() => {});
}
