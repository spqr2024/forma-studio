import sharp from "sharp";
import { works } from "../lib/content.ts";
for (const {
  pics: [id],
} of works) {
  const img = sharp("public/" + id + ".webp");
  const { width, height } = await img.metadata();
  const w = Math.min(width, Math.ceil((height * 2) / 3));
  await img
    .extract({ left: Math.floor((width - w) * 0.58), top: 0, width: w, height })
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile("public/sizes/portrait-" + id + ".webp");
}
