import * as React from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cn } from "@/lib/utils";

export function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentPropsWithoutRef<"button"> & {
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg";
  asChild?: boolean;
}) {
  const Comp = asChild ? React.Fragment : "button";

  const variants = {
    default: "bg-brand-blue text-brand-bg hover:bg-brand-blue-hover transition-colors",
    outline:
      "border border-brand-border bg-transparent hover:bg-brand-surfaceHover transition-colors",
    ghost: "hover:bg-brand-surfaceHover transition-colors",
    destructive:
      "bg-red-500 text-white hover:bg-red-600 transition-colors",
  };

  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 px-3",
    lg: "h-11 px-8",
  };

  return (
    <Comp
      className={cn(
        "inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-focus transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}

export interface LinkButtonProps
  extends Omit<React.ComponentPropsWithoutRef<"a">, "to" | "href"> {
  to?: LinkProps["to"];
  href?: string;
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg";
  external?: boolean;
}

export function LinkButton({
  className,
  to,
  href,
  variant = "default",
  size = "default",
  external = false,
  ...props
}: LinkButtonProps) {
  const variants = {
    default: "bg-brand-blue text-brand-bg hover:bg-brand-blue-hover transition-colors",
    outline:
      "border border-brand-border bg-transparent hover:bg-brand-surfaceHover transition-colors",
    ghost: "hover:bg-brand-surfaceHover transition-colors",
    destructive:
      "bg-red-500 text-white hover:bg-red-600 transition-colors",
  };

  const sizes = {
    default: "h-10 px-4 py-2",
    sm: "h-9 px-3",
    lg: "h-11 px-8",
  };

  const base = cn(
    "inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-focus transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className
  );

  if (to) {
    return <Link to={to} className={base} {...props} />;
  }

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={base}
      {...props}
    />
  );
}
