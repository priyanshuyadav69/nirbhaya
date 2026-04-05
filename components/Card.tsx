import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "elevated" | "muted";
};

export function Card({
  className = "",
  variant = "default",
  children,
  ...props
}: CardProps) {
  const base =
    "rounded-2xl border transition-shadow duration-200 motion-safe:hover:shadow-lg";
  const variants = {
    default: "border-gray-100 bg-white shadow-xl",
    elevated: "border-transparent bg-white shadow-float",
    muted: "border-nirbhaya-border/80 bg-gray-50/90 shadow-lg backdrop-blur-sm",
  };
  return (
    <div
      className={`${base} ${variants[variant]} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
