// A tiny static server, so the demo runs without installing anything.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".png": "image/png" };

export function serve(port = 0) {
  const server = createServer(async (request, response) => {
    try {
      let path = decodeURIComponent(new URL(request.url, "http://x").pathname); if (path.endsWith("/")) path += "index.html";
      const file = normalize(join(root, path)); if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) throw new Error("outside");
      const body = await readFile(file); response.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }); response.end(body);
    } catch { response.writeHead(404, { "content-type": "text/plain" }); response.end("Not found"); }
  });
  return new Promise((done, fail) => { server.on("error", fail); server.listen(port, "127.0.0.1", () => done({ url: `http://127.0.0.1:${server.address().port}/`, close: () => { server.closeAllConnections?.(); server.close(); } })); });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const { url } = await serve(Number(process.env.PORT) || 4173); console.log(`nachtklang is playing at ${url}`); }
