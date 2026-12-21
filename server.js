import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.join(__dirname, "dist");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".yaml": "text/yaml; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".pdf": "application/pdf",
};

function resolveSafeAssetPath(urlPath) {
  const cleanPath = decodeURIComponent((urlPath || "/").split("?")[0]);
  const normalized = path.normalize(cleanPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.join(DIST_DIR, normalized === "/" ? "index.html" : normalized);
  if (!fullPath.startsWith(DIST_DIR)) return null;
  return fullPath;
}

const DRIVE_ID_RE = /^[A-Za-z0-9_-]{20,64}$/;

async function handleDriveAudioProxy(fileId, res) {
  if (!DRIVE_ID_RE.test(fileId)) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Invalid audio file ID");
    return;
  }
  try {
    const upstream = await fetch(
      `https://drive.usercontent.google.com/download?id=${encodeURIComponent(fileId)}&export=download`,
      { redirect: "follow" },
    );
    if (!upstream.ok) {
      res.writeHead(upstream.status, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Audio unavailable");
      return;
    }
    const buf = Buffer.from(await upstream.arrayBuffer());
    res.writeHead(200, {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(buf.length),
      "Content-Disposition": "inline",
      "Cache-Control": "public, max-age=86400",
      "Accept-Ranges": "bytes",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(buf);
  } catch {
    res.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Failed to fetch audio from Google Drive");
  }
}

const server = http.createServer((req, res) => {
  if (req.url === "/healthz") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ status: "ok", service: "language-travels" }));
    return;
  }

  const audioMatch = (req.url || "").match(/^\/api\/audio\/([^/?#]+)/);
  if (audioMatch) {
    void handleDriveAudioProxy(decodeURIComponent(audioMatch[1]), res);
    return;
  }

  let filePath = resolveSafeAssetPath(req.url);
  if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, "index.html");
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Build output dist/ not found. Run `npm run build` first.");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  const isImmutableAsset = filePath.includes(`${path.sep}assets${path.sep}`);
  const wantsDownload = (req.url || "").includes("download=1");
  const headers = {
    "Content-Type": contentType,
    "Cache-Control": isImmutableAsset ? "public, max-age=31536000, immutable" : "no-cache",
    "X-Content-Type-Options": "nosniff",
  };
  if (wantsDownload) {
    headers["Content-Disposition"] = `attachment; filename="${path.basename(filePath)}"`;
  }

  res.writeHead(200, headers);

  fs.createReadStream(filePath).pipe(res);
});

const port = Number(process.env.PORT || 8080);
const host = process.env.K_SERVICE ? "0.0.0.0" : "127.0.0.1";

server.listen(port, host, () => {
  console.log(`LanguageTravels server listening at http://localhost:${port}`);
});
