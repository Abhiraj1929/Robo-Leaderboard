import React from "react";

export function Input({ value, onChange, className = "", placeholder = "", type = "text", ...rest }) {
  return (
    <input
      value={value}
      onChange={onChange}
      type={type}
      placeholder={placeholder}
      className={
        "w-full rounded-xl border bg-white px-3 py-2 text-sm outline-none ring-0 focus:border-slate-400 " +
        className
      }
      {...rest}
    />
  );
}
