import { cn } from "./cn";

export function Skeleton({ className }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-zinc-100",
        className,
      )}
      aria-hidden="true"
    />
  );
}

