const http = require("http");
const fs = require("fs");
const fsp = require("fs/promises");
const path = require("path");
const { randomUUID } = require("crypto");

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const reservationsFile =
  process.env.RESERVATIONS_FILE || path.join(root, "data", "reservations.jsonl");
const maxBodyBytes = 16 * 1024;

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const publicFiles = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/styles.css", "styles.css"],
  ["/script.js", "script.js"],
  ["/robots.txt", "robots.txt"],
  ["/greenhouse/", "greenhouse/index.html"],
  ["/greenhouse/index.html", "greenhouse/index.html"],
  ["/greenhouse/style.css", "greenhouse/style.css"],
  ["/greenhouse/app.js", "greenhouse/app.js"],
]);

function sendJson(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBodyBytes) {
        reject(Object.assign(new Error("Request body too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (!chunks.length) {
        reject(Object.assign(new Error("Empty request body"), { status: 400 }));
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch {
        reject(Object.assign(new Error("Invalid JSON"), { status: 400 }));
      }
    });

    req.on("error", reject);
  });
}

function validEmail(value) {
  if (typeof value !== "string") return false;
  const email = value.trim();
  return (
    email.length >= 3 &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  );
}

async function saveReservation(email) {
  await fsp.mkdir(path.dirname(reservationsFile), {
    recursive: true,
    mode: 0o700,
  });

  let existing = "";
  try {
    existing = await fsp.readFile(reservationsFile, "utf8");
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }

  const duplicate = existing.split(/\r?\n/).some((line) => {
    if (!line.trim()) return false;
    try {
      return String(JSON.parse(line).email).toLowerCase() === email;
    } catch {
      return false;
    }
  });

  if (duplicate) return { created: false };

  const record = {
    id: randomUUID(),
    email,
    reservedAt: new Date().toISOString(),
  };
  await fsp.appendFile(reservationsFile, `${JSON.stringify(record)}\n`, {
    encoding: "utf8",
    mode: 0o600,
  });
  return { created: true, id: record.id };
}

// Serialise writes so two simultaneous submissions cannot both insert the same address.
let saveQueue = Promise.resolve();
function queueReservation(email) {
  const result = saveQueue.then(() => saveReservation(email));
  saveQueue = result.catch(() => {});
  return result;
}

async function handleReserve(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { ok: false, error: "Method not allowed." });
  }

  const contentType = req.headers["content-type"] || "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return sendJson(res, 415, { ok: false, error: "Use application/json." });
  }

  let body;
  try {
    body = await readJson(req);
  } catch (err) {
    return sendJson(res, err.status || 400, {
      ok: false,
      error: err.status === 413 ? "Request too large." : "Invalid request.",
    });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (typeof body.website === "string" && body.website.trim()) {
    return sendJson(res, 200, { ok: true });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!validEmail(email)) {
    return sendJson(res, 400, {
      ok: false,
      error: "Enter a valid email address.",
    });
  }

  try {
    const saved = await queueReservation(email);
    if (saved.created) console.log(`Reservation ${saved.id} saved.`);
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    console.error("Could not save reservation:", err);
    return sendJson(res, 500, {
      ok: false,
      error: "Could not save your reservation.",
    });
  }
}

function staticFileFor(urlPath) {
  const known = publicFiles.get(urlPath);
  if (known) return path.join(root, known);

  if (urlPath.startsWith("/assets/")) {
    const name = urlPath.slice("/assets/".length);
    if (!name || name.startsWith(".") || name.includes("/") || name.includes("\\")) {
      return null;
    }
    return path.join(root, "assets", name);
  }

  if (urlPath.startsWith("/greenhouse/assets/")) {
    const name = urlPath.slice("/greenhouse/assets/".length);
    if (!name || name.startsWith(".") || name.includes("/") || name.includes("\\")) {
      return null;
    }
    return path.join(root, "greenhouse", "assets", name);
  }

  // Keep the original single-page fallback for extensionless paths.
  if (!path.extname(urlPath)) return path.join(root, "index.html");
  return null;
}

function serveFile(req, res, file) {
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Content-Type-Options": "nosniff",
      });
      res.end("Not found");
      return;
    }

    res.writeHead(200, {
      "Content-Type": types[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
    res.end(req.method === "HEAD" ? undefined : data);
  });
}

const server = http.createServer(async (req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Bad request");
  }

  if (urlPath === "/api/reserve") {
    return handleReserve(req, res);
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, {
      "Content-Type": "text/plain; charset=utf-8",
      Allow: "GET, HEAD",
    });
    return res.end("Method not allowed");
  }

  const file = staticFileFor(urlPath);
  if (!file) {
    res.writeHead(404, {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    });
    return res.end("Not found");
  }

  serveFile(req, res, file);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Easy Botanicals running at http://localhost:${port}`);
  console.log(`Reservations are stored in ${reservationsFile}`);
});
