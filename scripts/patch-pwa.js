import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const targetFile = path.resolve(__dirname, "../node_modules/vite-plugin-pwa/dist/index.js");

if (fs.existsSync(targetFile)) {
  let content = fs.readFileSync(targetFile, "utf-8");
  let modified = false;

  const target1 = 'var _dirname = typeof __dirname !== "undefined" ? __dirname : dirname(fileURLToPath(import.meta.url));';
  const replacement1 = 'var _dirname = typeof __dirname !== "undefined" && __dirname !== "." && __dirname !== "" ? __dirname : dirname(fileURLToPath(import.meta.url));';
  if (content.includes(target1)) {
    content = content.replace(target1, replacement1);
    modified = true;
  }

  const target2 = 'const _dirname2 = typeof __dirname !== "undefined" ? __dirname : dirname2(fileURLToPath2(import.meta.url));';
  const replacement2 = 'const _dirname2 = typeof __dirname !== "undefined" && __dirname !== "." && __dirname !== "" ? __dirname : dirname2(fileURLToPath2(import.meta.url));';
  if (content.includes(target2)) {
    content = content.replace(target2, replacement2);
    modified = true;
  }

  if (modified) {
    fs.writeFileSync(targetFile, content, "utf-8");
    console.log("[patch-pwa] Successfully patched vite-plugin-pwa dirname resolution.");
  }
}
