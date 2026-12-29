import type { AttendanceMap, Student } from "./data";

export type AttendanceSummary = {
  total: number;
  present: number;
  late: number;
  absent: number;
  excused: number;
  unmarked: number;
  marked: number;
  /** Share of marked students who are in school (present or late), 0 to 100. Null when nobody is marked. */
  rate: number | null;
};

export function summarizeAttendance(
  students: Student[],
  attendance: AttendanceMap,
): AttendanceSummary {
  const counts = { present: 0, late: 0, absent: 0, excused: 0, unmarked: 0 };
  for (const student of students) counts[attendance[student.id] ?? "unmarked"] += 1;
  const marked = students.length - counts.unmarked;
  return {
    ...counts,
    total: students.length,
    marked,
    rate: marked === 0 ? null : ((counts.present + counts.late) / marked) * 100,
  };
}

/** A register only counts as submitted while every student in it is marked. */
export function isRegisterSubmitted(submitted: boolean | undefined, summary: AttendanceSummary) {
  return submitted === true && summary.unmarked === 0;
}

/** Index into DAYS. At the weekend this points to the coming Monday. */
export function schoolDayIndex(date: Date) {
  const day = date.getDay();
  return day === 0 || day === 6 ? 0 : day - 1;
}

export function daysAgoLabel(daysAgo: number) {
  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  return `${daysAgo} days ago`;
}

type SearchKey = Record<string, unknown>;

/** Reads one optional text value from the page address. */
export function textParam<K extends string>(raw: SearchKey, key: K) {
  const value = raw[key];
  const text = typeof value === "string" || typeof value === "number" ? String(value) : "";
  return (text ? { [key]: text } : {}) as Partial<Record<K, string>>;
}
