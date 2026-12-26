import { prefix } from "./paths";
export function Photo({
  id,
  alt,
  priority = false,
  sizes = "100vw",
}: {
  id: number;
  alt: string;
  priority?: boolean;
  sizes?: string;
}) {
  const full = id >= 39 ? 764 : id >= 36 ? 1024 : id >= 30 ? 1086 : 1600;
  return (
    <img
      src={prefix + "/" + id + ".webp"}
      srcSet={(id >= 39
        ? [400, full]
        : id >= 30
          ? [400, 800, full]
          : [400, 800, 1200, full]
      )
        .map(
          (n) =>
            prefix +
            (n === full ? "/" : "/sizes/" + n + "-") +
            id +
            ".webp " +
            n +
            "w",
        )
        .join(", ")}
      sizes={sizes}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
    />
  );
}
