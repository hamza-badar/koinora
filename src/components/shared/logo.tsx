import Link from "next/link";
import { cn } from "@/lib/utils/cn";

function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-8", className)}
      aria-hidden
    >
      <rect width="40" height="40" rx="12" className="fill-primary/12" />
      <circle cx="14" cy="20" r="6.5" className="fill-primary" />
      <circle cx="26" cy="20" r="6.5" className="fill-primary/65" />
      <path
        d="M15.5 20h9"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="14" cy="20" r="2.1" fill="white" />
      <circle cx="26" cy="20" r="2.1" fill="white" />
    </svg>
  );
}

export function Logo({
  variant = "full",
  className,
  href = "/",
  onClick,
}: {
  variant?: "full" | "mark" | "sidebar";
  className?: string;
  href?: string;
  onClick?: () => void;
}) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Mark className={variant === "sidebar" ? "h-7 w-7" : "h-8 w-8"} />
      {variant !== "mark" && (
        <span className="text-[1.15rem] font-extrabold tracking-[-0.04em] text-foreground">
          Koinora
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} onClick={onClick} className="inline-flex items-center">
      {content}
    </Link>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return <Mark className={className} />;
}
