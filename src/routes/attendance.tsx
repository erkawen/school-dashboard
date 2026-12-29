import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { toast } from "sonner";

import { PageHeader, StatusTag } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  ATTENDANCE_LABELS,
  ATTENDANCE_STATUSES,
  CLASSES,
  STAGES,
  stageOf,
  type AttendanceStatus,
} from "@/lib/school/data";
import { pageHead } from "@/lib/school/page-head";
import { isRegisterSubmitted, summarizeAttendance, textParam } from "@/lib/school/stats";
import { useSchool } from "@/lib/school/store";

export const Route = createFileRoute("/attendance")({
  validateSearch: (raw: Record<string, unknown>): { class?: string } => textParam(raw, "class"),
  head: () => pageHead("Attendance", "Take today's register for each class and see which are still open."),
  component: Attendance,
});

const SELECTED: Record<AttendanceStatus, string> = {
  present: "data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground",
  late: "data-[state=on]:border-warning data-[state=on]:bg-warning/12 data-[state=on]:text-warning",
  absent:
    "data-[state=on]:border-destructive data-[state=on]:bg-destructive/10 data-[state=on]:text-destructive",
  excused:
    "data-[state=on]:border-muted-foreground data-[state=on]:bg-secondary data-[state=on]:text-foreground",
};

function Attendance() {
  const { students, teachers, attendance, submitted, mark, submitRegister } = useSchool();
  const search = Route.useSearch();

  const registers = CLASSES.map((classId) => {
    const members = students.filter((s) => s.classId === classId);
    const summary = summarizeAttendance(members, attendance);
    return { classId, members, summary, done: isRegisterSubmitted(submitted[classId], summary) };
  });
  const open = registers.filter((r) => !r.done);
  const current =
    registers.find((r) => r.classId === search.class) ?? open[0] ?? registers[0];
  if (!current) return null;

  const { classId, members, summary, done } = current;
  const teacher = teachers.find((t) => t.homeroom === classId);
  const next = open.find((r) => r.classId !== classId);
  const unmarked = members.filter((s) => !attendance[s.id]).map((s) => s.id);

  return (
    <>
      <PageHeader
        title="Attendance"
        description={
          open.length === 0
            ? "Every register has been submitted today"
            : `${open.length} of ${CLASSES.length} registers still to do today`
        }
      />

      <nav aria-label="Classes" className="mb-6 grid gap-3">
        {STAGES.map((stage) => (
          <div key={stage} className="grid gap-1.5 lg:grid-cols-[5.5rem_minmax(0,1fr)] lg:items-center">
            <p className="text-sm font-medium text-muted-foreground">{stage}</p>
            <ul className="grid grid-cols-6 gap-1.5 md:grid-cols-12">
              {registers
                .filter((r) => stageOf(r.classId) === stage)
                .map((r) => (
                  <li key={r.classId}>
                    <Link
                      to="/attendance"
                      search={{ class: r.classId }}
                      aria-current={r.classId === classId ? "page" : undefined}
                      aria-label={`Class ${r.classId}, ${r.done ? "submitted" : "to do"}`}
                      className="flex h-10 items-center justify-center gap-1 rounded-md border text-sm font-medium outline-hidden transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
                    >
                      {r.classId}
                      {r.done ? (
                        <Check className="size-3.5 opacity-70" aria-hidden="true" />
                      ) : (
                        <span className="size-2 rounded-full bg-chart-4" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </nav>

      <section className="rounded-lg border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              Class {classId}
              <StatusTag tone={done ? "blue" : "amber"}>{done ? "Submitted" : "To do"}</StatusTag>
            </h2>
            <p className="text-sm text-muted-foreground">
              {teacher ? `Homeroom teacher ${teacher.name}` : "No homeroom teacher"}
            </p>
          </div>
          <Button
            variant="outline"
            disabled={unmarked.length === 0}
            onClick={() => mark(unmarked, "present")}
          >
            {summary.marked === 0 ? "Mark all present" : "Mark the rest present"}
          </Button>
        </div>

        {members.length === 0 ? (
          <p className="px-5 py-12 text-center text-muted-foreground">
            There are no students in this class.
          </p>
        ) : (
          <ul className="divide-y">
            {members.map((student) => (
              <li
                key={student.id}
                className="grid gap-2 px-4 py-3 sm:px-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
              >
                <div className="flex items-baseline gap-2 md:block">
                  <p className="font-medium">{student.name}</p>
                  <p className="text-sm text-muted-foreground">{student.id}</p>
                </div>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  aria-label={`Attendance for ${student.name}`}
                  value={attendance[student.id] ?? ""}
                  onValueChange={(value) =>
                    mark([student.id], value ? (value as AttendanceStatus) : null)
                  }
                  className="grid grid-cols-4 gap-1.5"
                >
                  {ATTENDANCE_STATUSES.map((status) => (
                    <ToggleGroupItem
                      key={status}
                      value={status}
                      className={`h-10 px-2 text-sm shadow-none md:h-9 md:w-22 ${SELECTED[status]}`}
                    >
                      {ATTENDANCE_LABELS[status]}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-4 sm:px-5">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {summary.unmarked > 0
              ? `${summary.marked} of ${summary.total} marked. Mark everyone to submit.`
              : `${summary.present + summary.late} in school, ${summary.absent + summary.excused} away`}
          </p>
          {done ? (
            next ? (
              <Button asChild>
                <Link to="/attendance" search={{ class: next.classId }}>
                  Next open register: {next.classId}
                </Link>
              </Button>
            ) : null
          ) : (
            <Button
              disabled={summary.unmarked > 0 || summary.total === 0}
              onClick={() => {
                submitRegister(classId);
                toast.success(`Register for ${classId} submitted`);
              }}
            >
              Submit register
            </Button>
          )}
        </div>
      </section>
    </>
  );
}
