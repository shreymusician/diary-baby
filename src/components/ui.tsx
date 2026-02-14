"use client";

import { clsx } from "clsx";
import type { ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Card(props: { className?: string; children: React.ReactNode }) {
  return (
    <div className={clsx("sakura-card rounded-2xl w-full min-w-0", props.className)}>
      {props.children}
    </div>
  );
}

export function Label(props: { htmlFor?: string; children: React.ReactNode }) {
  return (
    <label
      htmlFor={props.htmlFor}
      className="text-sm font-medium text-[color:var(--foreground)]"
    >
      {props.children}
    </label>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={clsx(
        "h-11 min-h-[44px] w-full max-w-full rounded-xl border border-pink-200 bg-white px-3 text-base sm:text-sm outline-none touch-manipulation",
        "focus:border-pink-400 focus:ring-4 focus:ring-pink-200/50",
        "active:border-pink-300",
        className
      )}
    />
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={clsx(
        "min-h-48 w-full max-w-full resize-y rounded-xl border border-pink-200 bg-white p-3 text-base sm:text-sm outline-none touch-manipulation",
        "focus:border-pink-400 focus:ring-4 focus:ring-pink-200/50",
        "active:border-pink-300",
        className
      )}
    />
  );
}

export function Button({
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }) {
  const variant = (props as any).variant ?? "primary";
  const base =
    "inline-flex h-11 min-h-[44px] items-center justify-center rounded-xl px-4 text-sm font-semibold transition touch-manipulation active:scale-[0.98]";
  const styles =
    variant === "ghost"
      ? "border border-pink-200 bg-white text-pink-700 hover:bg-pink-50 active:bg-pink-100"
      : "bg-pink-600 text-white hover:bg-pink-700 active:bg-pink-800";

  // Avoid passing our custom prop to DOM
  const { variant: _variant, ...rest } = props as any;

  return <button {...rest} className={clsx(base, styles, className)} />;
}

