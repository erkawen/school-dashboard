import { describe, expect, it } from "vitest";

import { initialStudents, LESSONS } from "@/lib/school/data";
import { isRegisterSubmitted, summarizeAttendance } from "@/lib/school/stats";

const four = initialStudents.slice(0, 4);
const ids = four.map((s) => s.id);
const marks = (...statuses: ("present" | "late" | "absent" | "excused" | null)[]) =>
  Object.fromEntries(ids.map((id, i) => [id, statuses[i] ?? null]));

describe("attendance", () => {
  it("counts late students as in school and leaves unmarked students out of the rate", () => {
    const summary = summarizeAttendance(four, marks("present", "late", "absent", null));
    expect(summary.marked).toBe(3);
    expect(summary.rate).toBeCloseTo(66.67, 1);
  });

  it("reopens a submitted register when a student in it is unmarked", () => {
    const complete = summarizeAttendance(four, marks("present", "late", "absent", "excused"));
    const gap = summarizeAttendance(four, marks("present", "late", "absent", null));
    expect(isRegisterSubmitted(true, complete)).toBe(true);
    expect(isRegisterSubmitted(true, gap)).toBe(false);
  });
});

it("never books a teacher or a room twice in the same period", () => {
  for (const field of ["teacherId", "room"] as const) {
    const slots = LESSONS.map((l) => `${l.day}-${l.period}-${l[field]}`);
    expect(new Set(slots).size).toBe(slots.length);
  }
});
