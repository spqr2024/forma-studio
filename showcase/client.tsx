import { createRoot, hydrateRoot } from "react-dom/client";
import Page from "../app/[locale]/[[...slug]]/page";
import "@fontsource-variable/manrope";
import "@fontsource-variable/lora";
import "../app/style.css";
import "../app/catalog.css";
import "../app/editorial.css";
import "../app/estimate.css";
import "../app/studies.css";
import { prefix } from "../app/paths";

async function start() {
  const [locale, ...slug] = location.pathname
    .slice(prefix.length)
    .split("/")
    .filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(location.search));
  const view = await Page({
    params: Promise.resolve({ locale: locale || "en", slug }),
    searchParams: Promise.resolve(query),
  });
  const root = document.getElementById("site")!;
  if (location.search) createRoot(root).render(view);
  else hydrateRoot(root, view);
}
void start();
