import { cn } from "./cn";

export function Skeleton({ className }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-zinc-100 dark:bg-white/10",
        className,
      )}
      aria-hidden="true"
    />
  );
}

