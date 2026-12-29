import { Link } from "@tanstack/react-router";

import { CLASSES } from "@/lib/school/data";
import { isRegisterSubmitted, summarizeAttendance } from "@/lib/school/stats";
import { useSchool } from "@/lib/school/store";

const SEGMENTS = [
  { key: "present", label: "Present", color: "bg-chart-1" },
  { key: "late", label: "Late", color: "bg-chart-4" },
  { key: "absent", label: "Absent", color: "bg-chart-3" },
  { key: "excused", label: "Excused", color: "bg-chart-5" },
  { key: "unmarked", label: "Not marked", color: "bg-input" },
] as const;

export function TodaySummary() {
  const { students, teachers, attendance, submitted } = useSchool();
  const summary = summarizeAttendance(students, attendance);
  const registersIn = CLASSES.filter((classId) =>
    isRegisterSubmitted(
      submitted[classId],
      summarizeAttendance(
        students.filter((s) => s.classId === classId),
        attendance,
      ),
    ),
  ).length;
  const working = teachers.filter((t) => !t.onLeave).length;

  const totals = [
    { to: "/students", label: "Students", value: students.length, note: "enrolled" },
    { to: "/teachers", label: "Teachers", value: teachers.length, note: `${working} working today` },
    { to: "/schedule", label: "Classes", value: CLASSES.length, note: "in grades 1 to 12" },
    {
      to: "/attendance",
      label: "Registers",
      value: registersIn,
      note: `submitted of ${CLASSES.length}`,
    },
  ] as const;

  return (
    <section aria-label="Today at a glance" className="grid gap-px overflow-hidden rounded-lg border bg-border lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
      <div className="bg-accent p-5 sm:p-7">
        <h2 className="font-medium">In school today</h2>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-4">
          <p className="text-6xl font-semibold tracking-tight text-primary sm:text-7xl">
            {summary.rate === null ? "0%" : `${summary.rate.toFixed(1)}%`}
          </p>
          <p className="text-muted-foreground">
            of {summary.marked} students marked so far
          </p>
        </div>
        <div className="mt-6 flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
          {SEGMENTS.map(({ key, color }) =>
            summary[key] > 0 ? (
              <div key={key} className={`${color} min-w-1.5`} style={{ flexGrow: summary[key], flexBasis: 0 }} />
            ) : null,
          )}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {SEGMENTS.map(({ key, label, color }) => (
            <li key={key} className="flex items-center gap-1.5">
              <span className={`size-2 rounded-full ${color}`} aria-hidden="true" />
              {label} <span className="font-semibold">{summary[key]}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid grid-cols-2 gap-px">
        {totals.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex flex-col justify-center bg-card p-4 outline-hidden transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-5"
          >
            <span className="text-sm font-medium">{item.label}</span>
            <span className="mt-1 text-3xl font-semibold tracking-tight">{item.value}</span>
            <span className="text-sm text-muted-foreground">{item.note}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
