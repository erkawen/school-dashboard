import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { Panel } from "@/components/page-parts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PAST_ATTENDANCE } from "@/lib/school/data";
import { summarizeAttendance } from "@/lib/school/stats";
import { useSchool } from "@/lib/school/store";

const dayLabel = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric" });

/** The given number of school days before `from`, oldest first. */
function previousSchoolDays(from: Date, count: number) {
  const days: Date[] = [];
  const cursor = new Date(from);
  while (days.length < count) {
    cursor.setDate(cursor.getDate() - 1);
    if (cursor.getDay() !== 0 && cursor.getDay() !== 6) days.unshift(new Date(cursor));
  }
  return days;
}

export function AttendanceTrend({ now }: { now: Date | null }) {
  const { students, attendance } = useSchool();
  const today = summarizeAttendance(students, attendance).rate;
  const points = now
    ? [
        ...previousSchoolDays(now, PAST_ATTENDANCE.length).map((date, i) => ({
          day: dayLabel.format(date),
          rate: PAST_ATTENDANCE[i] ?? 0,
        })),
        ...(today === null ? [] : [{ day: "Today", rate: Number(today.toFixed(1)) }]),
      ]
    : [];

  return (
    <Panel title="Attendance, last 10 school days">
      <div className="h-64 px-2 pb-3 pt-5 sm:pr-5">
        {points.length > 0 ? (
          <ChartContainer
            config={{ rate: { label: "In school (%)", color: "var(--chart-1)" } }}
            className="aspect-auto h-full w-full"
          >
            <LineChart data={points} margin={{ left: 0, right: 12, top: 4 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
              <YAxis
                domain={[85, 100]}
                ticks={[85, 90, 95, 100]}
                tickFormatter={(value: number) => `${value}%`}
                tickLine={false}
                axisLine={false}
                width={44}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                dataKey="rate"
                type="linear"
                stroke="var(--color-rate)"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "var(--color-rate)" }}
                isAnimationActive={false}
              />
            </LineChart>
          </ChartContainer>
        ) : null}
      </div>
    </Panel>
  );
}
