import { cx } from "@/utils/helpers";

export function Button({
  variant = "default",
  size = "md",
  className,
  disabled,
  onClick,
  children,
}) {
  const base =
    "inline-flex items-center justify-center rounded-xl font-medium transition active:scale-[.99] disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2",
    lg: "px-5 py-2.5 text-lg",
  };
  const variants = {
    default: "bg-slate-900 text-white hover:bg-slate-800",
    secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200",
    outline: "border bg-white hover:bg-slate-50",
    ghost: "hover:bg-slate-100",
  };
  return (
    <button
      className={cx(
        base,
        sizes[size] || sizes.md,
        variants[variant] || variants.default,
        className
      )}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}
