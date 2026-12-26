import { works } from "./content.ts";
export const rates = { interior: 30, architecture: 45, consultation: 90 };
export const packages = { basic: 1, extended: 1.25 };
export const timelines = ["within_30_days", "within_90_days", "flexible"];
export const uuid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
export function quote(service: unknown, area: unknown, tier: unknown) {
  if (service === "consultation")
    return [rates.consultation, rates.consultation];
  if (
    (service !== "interior" && service !== "architecture") ||
    typeof area !== "number" ||
    !Number.isInteger(area) ||
    area < 20 ||
    area > 1000 ||
    (tier !== "basic" && tier !== "extended")
  )
    return null;
  const value = rates[service] * area * packages[tier];
  return [Math.round(value), Math.round((value * 115) / 100)];
}
export function invalid(b: Record<string, unknown>) {
  const valid = (v: unknown, n: number) =>
    typeof v === "string" && !!v.trim() && v.length <= n;
  const fixed = b.service === "consultation";
  const fields = {
    request_id: typeof b.request_id === "string" && uuid.test(b.request_id),
    name: valid(b.name, 100),
    email:
      typeof b.email === "string" &&
      b.email.length <= 254 &&
      /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email),
    service: typeof b.service === "string" && Object.hasOwn(rates, b.service),
    area_m2: fixed
      ? b.area_m2 == null
      : !!quote("interior", b.area_m2, "basic"),
    package: fixed
      ? b.package == null
      : b.package === "basic" || b.package === "extended",
    timeline:
      timelines.includes(String(b.timeline)) && typeof b.timeline === "string",
    project_id:
      b.project_id == null || works.some((w) => w.id === b.project_id),
    comment:
      b.comment == null ||
      (typeof b.comment === "string" && b.comment.length <= 1000),
    locale: b.locale === "uk" || b.locale === "en",
    consent: b.consent === true,
  };
  if (Object.keys(b).some((k) => !Object.hasOwn(fields, k))) return ["body"];
  return Object.entries(fields)
    .filter(([, ok]) => !ok)
    .map(([key]) => key);
}
