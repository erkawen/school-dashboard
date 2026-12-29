import { Search } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ATTENDANCE_LABELS,
  CLASSES,
  STAGES,
  stageOf,
  type AttendanceStatus,
} from "@/lib/school/data";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 text-muted-foreground">{description}</p>
      </div>
      {children ? <div className="flex shrink-0 flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}

const TONES = {
  blue: "bg-primary/10 text-primary",
  gray: "bg-secondary text-muted-foreground",
  amber: "bg-warning/12 text-warning",
  red: "bg-destructive/10 text-destructive",
} as const;

export function StatusTag({
  tone,
  children,
}: {
  tone: keyof typeof TONES;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

const ATTENDANCE_TONES = { present: "blue", late: "amber", absent: "red", excused: "gray" } as const;

export function AttendanceTag({ status }: { status: AttendanceStatus | null | undefined }) {
  if (!status) return <span className="text-sm text-muted-foreground">Not marked</span>;
  return <StatusTag tone={ATTENDANCE_TONES[status]}>{ATTENDANCE_LABELS[status]}</StatusTag>;
}

/** Search box that keeps typing instant while the value lives in the page address. */
export function SearchField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const [text, setText] = useState(value);
  const sent = useRef(value);
  useEffect(() => {
    if (value !== sent.current) {
      sent.current = value;
      setText(value);
    }
  }, [value]);

  return (
    <div className="relative min-w-0 flex-1 sm:max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        aria-label={label}
        placeholder={label}
        value={text}
        onChange={(event) => {
          sent.current = event.target.value;
          setText(event.target.value);
          onChange(event.target.value);
        }}
        className="pl-9"
      />
    </div>
  );
}

export function OptionSelect({
  label,
  value,
  onChange,
  options,
  className,
  id,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
  id?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={className} {...(id ? { id } : {})}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Class picker grouped by primary and secondary. `extra` adds a first choice such as "All classes". */
export function ClassSelect({
  label,
  value,
  onChange,
  extra,
  className,
  id,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  extra?: { value: string; label: string };
  className?: string;
  id?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={className} {...(id ? { id } : {})}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {extra ? <SelectItem value={extra.value}>{extra.label}</SelectItem> : null}
        {STAGES.map((stage) => (
          <SelectGroup key={stage}>
            <SelectLabel>{stage}</SelectLabel>
            {CLASSES.filter((classId) => stageOf(classId) === stage).map((classId) => (
              <SelectItem key={classId} value={classId}>
                Class {classId}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("min-w-0 rounded-lg border bg-card", className)}>
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-2.5 sm:px-5">
        <h2 className="font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Small set of exclusive choices shown side by side. */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: ReactNode }[];
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex max-w-full rounded-md bg-secondary p-0.5", className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-8 flex-1 cursor-pointer whitespace-nowrap rounded-[5px] px-3 text-sm font-medium text-muted-foreground outline-hidden transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-background aria-pressed:text-primary aria-pressed:shadow-xs"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
