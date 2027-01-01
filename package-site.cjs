// Create an allowlisted upload directory. Never copy the working tree.
const fs = require("node:fs");
const crypto = require("node:crypto");
const vm = require("node:vm");
const path = require("node:path");
process.chdir(__dirname);
const html = fs.readFileSync("index.html", "utf8");
const hash = (source) => crypto.createHash("sha256").update(source);
const catalog = html.match(/^const CATALOG = .+$/m)[0];
if (hash(catalog + "\r\n").digest("hex") !== "8857e125ce3d157218b50b7b46890db11ec515e470c13465c91283fbd8a5b335") {
  throw Error("Unexpected catalog change");
}
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const hashes = scripts.map(([,source]) => {
  new vm.Script(source);
  return "'sha256-" + hash(source.replace(/\r\n?/g, "\n")).digest("base64") + "'";
});
new vm.Script(fs.readFileSync("sw.js", "utf8"));
const policy = html.match(/Content-Security-Policy" content="([^"]+)"/)[1]
  .replace("script-src 'unsafe-inline'", "script-src " + hashes.join(" "));
if (!policy.includes("connect-src 'none'")) throw Error("Check CSP");
const headers = [
  "/*",
  "  Content-Security-Policy: " + policy + "; frame-ancestors 'none'",
  "  X-Content-Type-Options: nosniff",
  "  X-Frame-Options: DENY",
  "  Referrer-Policy: no-referrer",
  "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "  Cross-Origin-Opener-Policy: same-origin",
  "  Cross-Origin-Resource-Policy: same-origin",
  "  Strict-Transport-Security: max-age=31536000",
  "  Cache-Control: no-cache",
  ""
].join("\n");
const files = ["index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "sw.js"];
const dir = "deploy";
if (!fs.existsSync(dir)) fs.mkdirSync(dir);
if (fs.lstatSync(dir).isSymbolicLink() || fs.readdirSync(dir).some(name =>
    ![...files, "_headers"].includes(name) || !fs.lstatSync(path.join(dir,name)).isFile())) {
  throw Error("Use an empty deploy directory");
}
for (const file of files) fs.copyFileSync(file, path.join(dir,file));
fs.writeFileSync(path.join(dir,"_headers"),headers);
console.log("Validated scripts and catalog. Prepared six public files.");
