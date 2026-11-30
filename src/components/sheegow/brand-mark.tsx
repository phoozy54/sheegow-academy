import Link from "next/link";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  decorative?: boolean;
};

/** Icon-only mark — the original blue graduation cap with centred play triangle. */
export function BrandMark({ className, decorative = true }: BrandMarkProps) {
  return (
    <img
      src="/icon.svg"
      alt={decorative ? "" : "SHEEGOW ACADEMY"}
      aria-hidden={decorative}
      role={decorative ? "presentation" : "img"}
      className={cn("h-10 w-10 shrink-0 rounded-xl object-cover pointer-events-none select-none", className)}
      draggable={false}
    />
  );
}

/**
 * Full brand lockup — the supplied SVG carries both the mark and the wordmark.
 * The parent wraps this in a Link; pointer-events-none keeps the whole lockup clickable.
 */
export function BrandLockup({ className }: { className?: string }) {
  return (
    <img
      src="/logo-lockup.svg"
      alt="SHEEGOW ACADEMY"
      className={cn("h-10 w-auto cursor-pointer select-none pointer-events-none", className)}
      draggable={false}
    />
  );
}
