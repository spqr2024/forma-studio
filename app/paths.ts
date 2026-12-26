// GitHub Pages hosts the demo beneath the repository name.
export const staticDemo = process.env.NEXT_PUBLIC_SHOWCASE === "true";
export const prefix = staticDemo
  ? process.env.NEXT_PUBLIC_SITE_PREFIX || ""
  : "";
export function siteLink(path: string) {
  if (!staticDemo || !path.startsWith("/")) return path;
  const [route] = path.split(/[?#]/);
  return prefix + route.replace(/\/?$/, "/") + path.slice(route.length);
}
export function updateAddress(url: string | URL, push = false) {
  if (push) history.pushState(null, "", url);
  else history.replaceState(null, "", url);
  if (staticDemo) window.dispatchEvent(new Event("forma:address"));
}
