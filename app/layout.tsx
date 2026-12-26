import "@fontsource-variable/manrope";
import "@fontsource-variable/lora";
import "./style.css";
import "./catalog.css";
import "./editorial.css";
import "./estimate.css";
import "./studies.css";
import { headers } from "next/headers";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang={(await headers()).get("x-locale") === "uk" ? "uk" : "en"}>
      <body>{children}</body>
    </html>
  );
}
