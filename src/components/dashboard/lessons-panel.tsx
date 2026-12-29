import { useState } from "react";

import { OptionSelect, Panel, Segmented } from "@/components/page-parts";
import { DAYS, LESSONS, PERIODS, stageOf, type Stage } from "@/lib/school/data";
import { useSchool } from "@/lib/school/store";

/** Period running right now, or the next one to start. Falls back to the first. */
function currentPeriod(now: Date | null) {
  if (!now || now.getDay() === 0 || now.getDay() === 6) return 0;
  const time = now.toTimeString().slice(0, 5);
  const index = PERIODS.findIndex((period) => time < period.end);
  return index === -1 ? 0 : index;
}

export function LessonsPanel({ day, now }: { day: number; now: Date | null }) {
  const { teachers } = useSchool();
  const [stage, setStage] = useState<Stage>("Primary");
  const [chosen, setChosen] = useState<number | null>(null);
  const period = chosen ?? currentPeriod(now);
  const lessons = LESSONS.filter(
    (l) => l.day === day && l.period === period && stageOf(l.classId) === stage,
  );

  return (
    <Panel
      title={`${DAYS[day] ?? ""}'s lessons`}
      action={
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <OptionSelect
            label="Period"
            value={String(period)}
            onChange={(value) => setChosen(Number(value))}
            className="w-full sm:w-52"
            options={PERIODS.map((p, i) => ({
              value: String(i),
              label: `Period ${i + 1}, ${p.start} to ${p.end}`,
            }))}
          />
          <Segmented
            label="School stage"
            value={stage}
            onChange={setStage}
            className="w-full sm:w-auto"
            options={[
              { value: "Primary", label: "Primary" },
              { value: "Secondary", label: "Secondary" },
            ]}
          />
        </div>
      }
    >
      <ul className="grid gap-x-8 px-4 py-2 sm:grid-cols-2 sm:px-5">
        {lessons.map((lesson) => {
          const teacher = teachers.find((t) => t.id === lesson.teacherId);
          return (
            <li
              key={lesson.classId}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-baseline gap-2 border-b py-2.5 last:border-0 sm:nth-last-2:border-0"
            >
              <span className="font-semibold text-primary">{lesson.classId}</span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{lesson.subject}</span>
                <span className="block truncate text-sm text-muted-foreground">
                  {teacher?.onLeave ? (
                    <span className="text-warning">{teacher.name}, needs cover</span>
                  ) : (
                    (teacher?.name ?? "No teacher")
                  )}
                </span>
              </span>
              <span className="text-right text-sm text-muted-foreground">{lesson.room}</span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
