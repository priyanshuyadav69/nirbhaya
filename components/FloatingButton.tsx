import Link from "next/link";

type FloatingButtonProps = {
  href?: string;
  onClick?: () => void;
  variant?: "sos" | "primary";
  className?: string;
  children: React.ReactNode;
  ariaLabel: string;
};

export function FloatingButton({
  href,
  onClick,
  variant = "sos",
  className = "",
  children,
  ariaLabel,
}: FloatingButtonProps) {
  const base =
    "fixed bottom-24 right-4 z-40 flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold shadow-lg transition motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 md:bottom-8";
  const styles =
    variant === "sos"
      ? "bg-red-600 text-white focus-visible:ring-red-500 shadow-red-500/30 hover:bg-red-700"
      : "bg-gradient-primary text-white focus-visible:ring-purple-500 hover:opacity-95";

  const cls = `${base} ${styles} ${className}`.trim();

  if (href) {
    return (
      <Link href={href} className={cls} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={cls} aria-label={ariaLabel}>
      {children}
    </button>
  );
}
