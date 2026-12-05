import type { ComponentProps, ReactNode } from "react";

export const inputCls = "w-full rounded-md border border-neutral-300 px-3 py-2 text-sm";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-medium text-neutral-700">{label}</span>
      {children}
      {hint && <span className="text-xs text-neutral-500">{hint}</span>}
    </label>
  );
}

export function Button({ variant = "primary", className = "", ...props }: ComponentProps<"button"> & { variant?: "primary" | "ghost" | "danger" }) {
  const v = {
    primary: "bg-neutral-900 text-white",
    ghost: "border border-neutral-300",
    danger: "border border-red-300 text-red-700",
  }[variant];
  return <button {...props} className={`rounded-md px-4 py-2 text-sm font-semibold disabled:opacity-50 ${v} ${className}`} />;
}

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <h1 className="text-xl font-bold">{children}</h1>
      {action}
    </div>
  );
}
