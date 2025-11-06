import { cx } from "@/utils/helpers";

export function Card({ className, children }) {
  return (
    <div className={cx("rounded-2xl border bg-white shadow-sm", className)}>
      {children}
    </div>
  );
}

export function CardHeader({ children }) {
  return <div className="border-b px-4 py-3">{children}</div>;
}

export function CardContent({ className, children }) {
  return <div className={cx("p-4", className)}>{children}</div>;
}
