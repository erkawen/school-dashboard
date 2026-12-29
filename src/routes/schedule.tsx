import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ClassSelect, OptionSelect, PageHeader, Segmented } from "@/components/page-parts";
import { useNow } from "@/hooks/use-now";
import { DAYS, LESSONS, PERIODS, type Lesson } from "@/lib/school/data";
import { pageHead } from "@/lib/school/page-head";
import { schoolDayIndex, textParam } from "@/lib/school/stats";
import { useSchool } from "@/lib/school/store";

type ScheduleSearch = {
  view?: string | undefined;
  class?: string | undefined;
  teacher?: string | undefined;
};

export const Route = createFileRoute("/schedule")({
  validateSearch: (raw: Record<string, unknown>): ScheduleSearch => ({
    ...textParam(raw, "view"),
    ...textParam(raw, "class"),
    ...textParam(raw, "teacher"),
  }),
  head: () => pageHead("Class schedule", "Weekly timetable for every class and teacher."),
  component: Schedule,
});

/** Breaks shown under the period with this index. */
const BREAKS: Record<number, string> = { 1: "Break, 09:45 to 10:05", 3: "Lunch, 11:50 to 12:40" };

function Schedule() {
  const { teachers } = useSchool();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const now = useNow();
  const today = now ? schoolDayIndex(now) : 0;
  const [chosenDay, setChosenDay] = useState<string | null>(null);
  const day = chosenDay ?? String(today);

  const view = search.view === "teacher" ? "teacher" : "class";
  const classId = search.class ?? "1A";
  const teacher = teachers.find((t) => t.id === search.teacher) ?? teachers[0];
  const lessons = LESSONS.filter((l) =>
    view === "class" ? l.classId === classId : l.teacherId === teacher?.id,
  );
  const update = (changes: ScheduleSearch) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, ...changes }), replace: true });

  const lessonAt = (dayIndex: number, period: number) =>
    lessons.find((l) => l.day === dayIndex && l.period === period);

  const details = (lesson: Lesson | undefined) => {
    if (!lesson) return <span className="text-sm text-muted-foreground">Free</span>;
    const lead = teachers.find((t) => t.id === lesson.teacherId);
    return (
      <>
        <span className="block font-medium leading-snug">{lesson.subject}</span>
        <span className="block text-sm text-muted-foreground">
          {view === "teacher" ? `Class ${lesson.classId}` : (lead?.name ?? "No teacher")}
        </span>
        <span className="block text-sm text-muted-foreground">{lesson.room}</span>
        {lead?.onLeave ? (
          <span className="block text-sm font-medium text-warning">Needs cover</span>
        ) : null}
      </>
    );
  };

  return (
    <>
      <PageHeader
        title="Class schedule"
        description={
          view === "class"
            ? `Weekly timetable for class ${classId}`
            : `${teacher?.name ?? "Teacher"}, ${lessons.length} lessons a week${teacher?.onLeave ? ", on leave" : ""}`
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <Segmented
          label="Show timetable by"
          value={view}
          onChange={(value) => update({ view: value })}
          className="w-full sm:w-auto"
          options={[
            { value: "class", label: "By class" },
            { value: "teacher", label: "By teacher" },
          ]}
        />
        {view === "class" ? (
          <ClassSelect
            label="Class"
            value={classId}
            onChange={(value) => update({ class: value })}
            className="w-full sm:w-44"
          />
        ) : (
          <OptionSelect
            label="Teacher"
            value={teacher?.id ?? ""}
            onChange={(value) => update({ teacher: value })}
            className="w-full sm:w-64"
            options={[...teachers]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((t) => ({ value: t.id, label: t.name }))}
          />
        )}
      </div>

      <div className="lg:hidden">
        <Segmented
          label="Day"
          value={day}
          onChange={setChosenDay}
          className="mb-4 w-full"
          options={DAYS.map((name, i) => ({
            value: String(i),
            label: (
              <>
                <span className="sm:hidden">{name.slice(0, 3)}</span>
                <span className="hidden sm:inline">{name}</span>
              </>
            ),
          }))}
        />
        <ol className="rounded-lg border bg-card">
          {PERIODS.map((period, i) => (
            <li key={period.start} className="border-b last:border-0">
              <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3 px-4 py-3">
                <span className="text-sm">
                  <span className="block font-medium">{period.start}</span>
                  <span className="block text-muted-foreground">{period.end}</span>
                </span>
                <div>{details(lessonAt(Number(day), i))}</div>
              </div>
              {BREAKS[i] ? (
                <p className="border-t bg-muted px-4 py-1.5 text-sm text-muted-foreground">
                  {BREAKS[i]}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </div>

      <div className="hidden overflow-x-auto rounded-lg border bg-card lg:block">
        <table className="w-full table-fixed text-left">
          <thead>
            <tr className="border-b">
              <th scope="col" className="w-24 px-4 py-3 text-sm font-medium text-muted-foreground">
                Time
              </th>
              {DAYS.map((name, i) => (
                <th
                  key={name}
                  scope="col"
                  className={`border-l px-3 py-3 font-semibold ${now && i === today ? "bg-accent text-primary" : ""}`}
                >
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          {PERIODS.map((period, i) => (
            <tbody key={period.start} className="border-b last:border-0">
              <tr>
                <th scope="row" className="px-4 py-3 text-left align-top text-sm font-normal">
                  <span className="block font-medium">{period.start}</span>
                  <span className="block text-muted-foreground">{period.end}</span>
                </th>
                {DAYS.map((name, dayIndex) => (
                  <td
                    key={name}
                    className={`border-l px-3 py-3 align-top ${now && dayIndex === today ? "bg-accent" : ""}`}
                  >
                    {details(lessonAt(dayIndex, i))}
                  </td>
                ))}
              </tr>
              {BREAKS[i] ? (
                <tr className="border-t bg-muted">
                  <td colSpan={6} className="px-4 py-1.5 text-sm text-muted-foreground">
                    {BREAKS[i]}
                  </td>
                </tr>
              ) : null}
            </tbody>
          ))}
        </table>
      </div>
    </>
  );
}
