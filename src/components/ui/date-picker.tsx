"use client";

import { format, parseISO, isValid } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils/cn";

function parseDateValue(value?: string) {
  if (!value) return undefined;
  const parsed = parseISO(value.length === 10 ? `${value}T12:00:00` : value);
  return isValid(parsed) ? parsed : undefined;
}

function toDateValue(date: Date) {
  return format(date, "yyyy-MM-dd");
}

type DatePickerProps = {
  id?: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
};

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pick a date",
  disabled,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = useMemo(() => parseDateValue(value), [value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            "h-11 w-full justify-start rounded-2xl px-4 text-left font-medium",
            !selected && "text-muted-foreground",
            className,
          )}
        >
          <CalendarIcon className="size-4 opacity-70" />
          {selected ? format(selected, "PPP") : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={(date) => {
            if (!date) return;
            onChange(toDateValue(date));
            setOpen(false);
          }}
          defaultMonth={selected}
        />
      </PopoverContent>
    </Popover>
  );
}

type DateTimePickerProps = {
  id?: string;
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
};

/** value format: `yyyy-MM-dd'T'HH:mm` (datetime-local compatible) */
export function DateTimePicker({
  id,
  value,
  onChange,
  disabled,
  className,
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const datePart = value?.slice(0, 10) ?? "";
  const timePart = value?.slice(11, 16) || "12:00";
  const selected = useMemo(() => parseDateValue(datePart), [datePart]);

  function emit(nextDate: string, nextTime: string) {
    onChange(`${nextDate}T${nextTime}`);
  }

  return (
    <div className={cn("grid gap-2 sm:grid-cols-[1.4fr_0.8fr]", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "h-11 w-full justify-start rounded-2xl px-4 text-left font-medium",
              !selected && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="size-4 opacity-70" />
            {selected ? format(selected, "PPP") : "Pick a date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selected}
            onSelect={(date) => {
              if (!date) return;
              emit(toDateValue(date), timePart);
              setOpen(false);
            }}
            defaultMonth={selected}
          />
        </PopoverContent>
      </Popover>
      <input
        type="time"
        aria-label="Time"
        disabled={disabled}
        value={timePart}
        onChange={(e) => emit(datePart || toDateValue(new Date()), e.target.value)}
        className="flex h-11 w-full rounded-2xl border border-border/70 bg-card/70 px-4 text-sm font-medium tracking-tight text-foreground outline-none focus-visible:glow-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white/5"
      />
    </div>
  );
}
