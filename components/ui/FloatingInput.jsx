import { cn } from "./cn";

export function FloatingInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  className,
  inputClassName,
  placeholder,
  /** When set, focus ring and label use brand red (e.g. auth screens). */
  accent = "default",
  ...props
}) {
  const hasValue = value !== undefined && value !== null && String(value).length > 0;
  const brand = accent === "brand";
  return (
    <div className={cn("relative", className)}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        className={cn(
          "peer h-12 w-full rounded-xl border border-zinc-200 bg-white px-3 pt-4 text-sm text-zinc-900 shadow-sm",
          "outline-none transition text-start",
          "placeholder:opacity-0 focus:placeholder:opacity-100 placeholder:transition-opacity placeholder:duration-200",
          brand
            ? "focus:border-brand focus:ring-2 focus:ring-brand/25"
            : "focus:border-zinc-300 focus:ring-2 focus:ring-zinc-900/10",
          inputClassName,
        )}
        placeholder={placeholder}
        {...props}
      />
      <label
        htmlFor={id}
        className={cn(
          "pointer-events-none absolute top-3 text-sm text-zinc-500 transition-all duration-200",
          "left-3 origin-left rtl:left-auto rtl:right-3 rtl:origin-right",
          brand
            ? "peer-focus:-translate-y-2 peer-focus:scale-90 peer-focus:font-medium peer-focus:text-brand"
            : "peer-focus:-translate-y-2 peer-focus:scale-90 peer-focus:text-zinc-700",
          hasValue ? cn("-translate-y-2 scale-90", brand ? "font-medium text-zinc-800" : "text-zinc-700") : null,
        )}
      >
        {label}
      </label>
    </div>
  );
}

