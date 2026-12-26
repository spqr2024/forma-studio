import { routes } from "../lib/content";
import { base } from "./seo";
export default function sitemap() {
  return ["en", "uk"].flatMap((l) =>
    routes.map((r) => ({ url: base + "/" + l + (r ? "/" + r : "") })),
  );
}
