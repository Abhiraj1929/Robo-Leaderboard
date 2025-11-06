import { cx } from "@/utils/helpers";

export function Badge({ children, variant = "solid", color = "slate" }) {
  const colors = {
    slate: {
      solid: "bg-slate-800 text-white",
      outline: "border border-slate-300 text-slate-700",
    },
    blue: {
      solid: "bg-blue-600 text-white",
      outline: "border border-blue-300 text-blue-700",
    },
    amber: {
      solid: "bg-amber-500 text-white",
      outline: "border border-amber-300 text-amber-700",
    },
    red: {
      solid: "bg-red-600 text-white",
      outline: "border border-red-300 text-red-700",
    },
    emerald: {
      solid: "bg-emerald-600 text-white",
      outline: "border border-emerald-300 text-emerald-700",
    },
  };
  const c = colors[color] || colors.slate;
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        c[variant]
      )}
    >
      {children}
    </span>
  );
}
