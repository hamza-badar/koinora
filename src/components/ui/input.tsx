import * as React from "react";
import { cn } from "@/lib/utils/cn";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<"input">
>(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-2xl border border-border/70 bg-white/70 px-4 py-2 text-sm font-medium tracking-tight text-foreground shadow-none transition placeholder:font-normal placeholder:text-muted-foreground focus-visible:glow-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white/5",
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";
