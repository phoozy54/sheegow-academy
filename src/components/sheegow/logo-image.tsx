import { cn } from "@/lib/utils";

/**
 * SHEEGOW brand lockup: the original all-blue tile with the white graduation
 * cap and centred play mark, beside the "SHEEGOW ACADEMY" wordmark.
 * This is the canonical mark; it stays blue in both themes.
 */
export function LogoImage({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <img
        src="/logo.svg"
        alt=""
        aria-hidden="true"
        className="h-10 w-10 shrink-0 rounded-xl object-cover"
        draggable={false}
      />
      <span className="flex flex-col leading-none">
        <span className="text-lg font-extrabold tracking-tight text-foreground">
          SHEEGOW
        </span>
        <span className="text-[10px] font-semibold tracking-[0.2em] text-indigo-700 dark:text-indigo-300">
          ACADEMY
        </span>
      </span>
    </span>
  );
}
