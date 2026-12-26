import sharp from "sharp";
import fs from "node:fs";
fs.mkdirSync("public/sizes", { recursive: true });
for (const file of fs
  .readdirSync("public")
  .filter((f) => /^\d+\.webp$/.test(f))) {
  for (const width of parseInt(file) >= 30 ? [400, 800] : [400, 800, 1200]) {
    await sharp("public/" + file)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile("public/sizes/" + width + "-" + file);
  }
}

await import("./portraits.mjs");
