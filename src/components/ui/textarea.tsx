import * as React from "react";
import { cn } from "@/lib/utils/cn";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "flex min-h-[104px] w-full rounded-2xl border border-border/70 bg-white/70 px-4 py-3 text-sm font-medium tracking-tight shadow-none placeholder:font-normal placeholder:text-muted-foreground focus-visible:glow-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white/5",
      className,
    )}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = "Textarea";
