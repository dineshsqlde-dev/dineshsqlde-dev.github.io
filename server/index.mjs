// Optional single-process host for the built site, anonymous counts and private inbox.
import { createServer } from "node:http";
import { readFile, writeFile, mkdir, appendFile } from "node:fs/promises";
import { gzip } from "node:zlib";
import { promisify } from "node:util";
import { homedir } from "node:os";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const compress = promisify(gzip);
async function deliver(req, res, body, type, cache = "no-cache") {
  const headers = {
    "Content-Type": type,
    "Cache-Control": cache,
    Vary: "Accept-Encoding",
  };
  if (
    body.length > 1024 &&
    /^(text\/|image\/svg)/.test(type) &&
    /\bgzip\b/.test(req.headers["accept-encoding"] || "")
  ) {
    headers["Content-Encoding"] = "gzip";
    body = await compress(body);
  }
  res.writeHead(200, headers).end(body);
}
const port = Number(process.env.PORT || 4180);
const origin = process.env.SITE_ORIGIN || "http://localhost:" + port;
const root = fileURLToPath(new URL("../dist/", import.meta.url));
const privateDir = resolve(
  process.env.PORTFOLIO_DATA || resolve(homedir(), ".dky-portfolio"),
);
if ((privateDir + sep).toLowerCase().startsWith(root.toLowerCase()))
  throw Error("Keep inbox outside dist");
await mkdir(privateDir, { recursive: true, mode: 0o700 });
const html = async () =>
  (await readFile(resolve(root, "index.html"), "utf8")).replace(
    "<html ",
    '<html data-local-api="true" ',
  );
const types = {
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
  ".css": "text/css",
  ".js": "text/javascript",
  ".txt": "text/plain",
  ".xml": "application/xml",
};
const limits = new Map();
setInterval(() => limits.clear(), 60000).unref();
let counts = Promise.resolve();
async function countView(day) {
  const path = resolve(privateDir, day + ".views");
  const previous = await readFile(path, "utf8").catch((e) => {
    if (e.code === "ENOENT") return "0";
    throw e;
  });
  await writeFile(path, String(Number(previous) + 1), { mode: 0o600 });
}
const valid = (s, max) =>
  typeof s === "string" && s.trim().length > 0 && s.length <= max;
async function api(req, res) {
  const end = (code) => res.writeHead(code).end();
  if (req.headers.origin !== origin) return end(403);
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Vary", "Origin");
  if (req.method === "OPTIONS") return end(204);
  if (req.method !== "POST") return end(405);
  if (req.headers["content-type"]?.split(";")[0] !== "application/json")
    return end(415);
  const isView = req.url === "/api/view";
  const key = req.socket.remoteAddress + req.url;
  const n = (limits.get(key) || 0) + 1;
  limits.set(key, n);
  if (n > (isView ? 120 : 5)) return end(429);
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 8192) return end(413);
    chunks.push(chunk);
  }
  const at = new Date().toISOString();
  if (isView) {
    counts = counts.catch(() => {}).then(() => countView(at.slice(0, 10)));
    await counts;
  } else {
    let data;
    try {
      data = JSON.parse(Buffer.concat(chunks).toString());
    } catch {
      return end(400);
    }
    const { name, email, message, website } = data || {};
    if (
      website ||
      !valid(name, 80) ||
      !valid(email, 254) ||
      !valid(message, 1200) ||
      !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) ||
      /[\r\n]/.test(name)
    )
      return end(400);
    await appendFile(
      resolve(privateDir, "inbox.jsonl"),
      JSON.stringify({
        at,
        name: name.trim(),
        email,
        message: message.trim(),
      }) + "\n",
      { mode: 0o600 },
    );
  }
  return end(204);
}
createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  try {
    if (req.url === "/api/view" || req.url === "/api/contact")
      return await api(req, res);
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    const path = req.url.split("?")[0];
    if (path === "/" || path === "/index.html")
      return await deliver(req, res, await html(), "text/html; charset=utf-8");
    const type = types[extname(path)];
    if (!type || !/^\/(assets\/|tech-icons\/)?[a-zA-Z0-9_.-]+$/.test(path))
      return res.writeHead(404).end();
    const file = await readFile(resolve(root, path.slice(1)));
    await deliver(
      req,
      res,
      file,
      type,
      path.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    );
  } catch (e) {
    res.writeHead(e.code === "ENOENT" ? 404 : 500).end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Local portfolio http://localhost:" + port),
);
