import { cx } from "@/utils/helpers";

export function Switch({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={cx(
        "relative inline-flex h-6 w-11 items-center rounded-full transition",
        checked ? "bg-slate-900" : "bg-slate-300"
      )}
      aria-pressed={checked}
      aria-label="Toggle"
    >
      <span
        className={cx(
          "inline-block h-5 w-5 transform rounded-full bg-white transition",
          checked ? "translate-x-5" : "translate-x-1"
        )}
      />
    </button>
  );
}
