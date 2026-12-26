import { base } from "./seo";
export default function robots() {
  return {
    rules: { user: "*", allow: "/", disallow: "/api/" },
    sitemap: base + "/sitemap.xml",
  };
}
