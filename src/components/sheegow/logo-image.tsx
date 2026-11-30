import { cn } from "@/lib/utils";

/**
 * SHEEGOW brand lockup: the official rounded-square app icon beside the
 * "SHEEGOW ACADEMY" wordmark. Tailwind's class-based `dark:` variant swaps
 * the artwork with the site theme — no JavaScript, no hydration flash.
 */
export function LogoImage({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative inline-flex h-10 w-10 shrink-0">
        <img
          src="/brand/icon-light.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full dark:hidden"
        />
        <img
          src="/brand/icon-dark.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 hidden h-full w-full dark:block"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-extrabold tracking-tight text-foreground">
          SHEEGOW
        </span>
        <span className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground">
          ACADEMY
        </span>
      </span>
    </span>
  );
}
