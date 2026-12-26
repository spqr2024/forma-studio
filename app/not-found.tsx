import { headers } from "next/headers";
export default async function Missing() {
  const uk = (await headers()).get("x-locale") === "uk";
  return (
    <main>
      <h1>404</h1>
      <a className="btn" href={uk ? "/uk" : "/en"}>
        {uk ? "На головну" : "Back to Forma"} ↗
      </a>
    </main>
  );
}
