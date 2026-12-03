import * as React from "react";
import { cn } from "@/lib/utils";

export function Container({
  className,
  children,
}: React.HTMLAttributes<HTMLDivElement> & {
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("mx-auto max-w-7xl px-4 sm:px-6 lg:px-8", className)}>
      {children}
    </div>
  );
}

export function SectionTitle({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <>
      <h2 className="text-balance">{title}</h2>
      {description && (
        <p className="mt-4 text-brand-textMuted">{description}</p>
      )}
    </>
  );
}

export function Badge({
  className,
  variant = "default",
  ...props
}: React.ComponentPropsWithoutRef<"span"> & {
  variant?: string;
}) {
  const variants: Record<string, string> = {
    default: "border-brand-border text-brand-textMuted",
    success: "bg-green/10 text-green-400 border-green/20",
    warning: "bg-amber/10 text-amber-400 border-amber/20",
    danger: "bg-red/10 text-red-400 border-red/20",
    muted: "bg-brand-surfaceHover text-brand-textDim",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
