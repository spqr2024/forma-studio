import { renderToString } from "react-dom/server";
import Page, { generateMetadata } from "../app/[locale]/[[...slug]]/page";
export { routes } from "../lib/content";
export async function render(locale: string, route: string) {
  const props = {
    params: Promise.resolve({ locale, slug: route.split("/").filter(Boolean) }),
    searchParams: Promise.resolve({}),
  };
  return {
    markup: renderToString(await Page(props)),
    meta: await generateMetadata(props),
  };
}
