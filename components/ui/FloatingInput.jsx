import { cn } from "./cn";

export function FloatingInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  className,
  inputClassName,
  ...props
}) {
  const hasValue = value !== undefined && value !== null && String(value).length > 0;
  return (
    <div className={cn("relative", className)}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        className={cn(
          "peer h-12 w-full rounded-xl border border-zinc-200 bg-white px-3 pt-4 text-sm text-zinc-900 shadow-sm",
          "outline-none transition focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
          "dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:ring-white/10",
          inputClassName,
        )}
        placeholder=" "
        {...props}
      />
      <label
        htmlFor={id}
        className={cn(
          "pointer-events-none absolute left-3 top-3 origin-left text-sm text-zinc-500 transition",
          "peer-focus:-translate-y-2 peer-focus:scale-90 peer-focus:text-zinc-700",
          "dark:text-zinc-400 dark:peer-focus:text-zinc-200",
          hasValue ? "-translate-y-2 scale-90 text-zinc-700 dark:text-zinc-200" : null,
        )}
      >
        {label}
      </label>
    </div>
  );
}

