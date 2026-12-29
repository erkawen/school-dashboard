import { Link, type LinkProps } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { Panel } from "@/components/page-parts";
import { DAYS, LESSONS } from "@/lib/school/data";
import { summarizeAttendance } from "@/lib/school/stats";
import { useSchool } from "@/lib/school/store";

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

function Item({ children, note, ...link }: LinkProps & { children: ReactNode; note: string }) {
  return (
    <li>
      <Link
        {...link}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 outline-hidden transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-5"
      >
        <span>
          <span className="block font-medium">{children}</span>
          <span className="block text-sm text-muted-foreground">{note}</span>
        </span>
        <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
      </Link>
    </li>
  );
}

/** What the office should follow up on, worked out from the registers and the timetable. */
export function AttentionPanel({ day }: { day: number }) {
  const { students, teachers, attendance } = useSchool();
  const summary = summarizeAttendance(students, attendance);
  const away = teachers.filter((t) => t.onLeave);
  const dayName = DAYS[day] ?? "";

  return (
    <Panel title="Needs attention">
      {summary.absent + summary.late + away.length === 0 ? (
        <p className="px-5 py-8 text-center text-muted-foreground">Nothing to follow up on.</p>
      ) : (
        <ul className="divide-y">
          {summary.absent > 0 ? (
            <Item to="/students" search={{ today: "absent" }} note="Contact their guardians">
              {plural(summary.absent, "student")} absent without a reason
            </Item>
          ) : null}
          {away.map((teacher) => {
            const lessons = LESSONS.filter((l) => l.teacherId === teacher.id && l.day === day);
            return (
              <Item
                key={teacher.id}
                to="/schedule"
                search={{ view: "teacher", teacher: teacher.id }}
                note={`${plural(lessons.length, "lesson")} on ${dayName} ${lessons.length === 1 ? "needs" : "need"} cover`}
              >
                {teacher.name} is on leave
              </Item>
            );
          })}
          {summary.late > 0 ? (
            <Item to="/students" search={{ today: "late" }} note="See who and which class">
              {plural(summary.late, "student")} arrived late
            </Item>
          ) : null}
        </ul>
      )}
    </Panel>
  );
}
