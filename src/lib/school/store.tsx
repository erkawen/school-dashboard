import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import {
  initialAnnouncements,
  initialAttendance,
  initialStudents,
  initialSubmitted,
  initialTeachers,
  type Announcement,
  type AttendanceMap,
  type AttendanceStatus,
  type Student,
  type Teacher,
} from "./data";

type School = {
  students: Student[];
  teachers: Teacher[];
  announcements: Announcement[];
  attendance: AttendanceMap;
  submitted: Record<string, boolean>;
  saveStudent: (values: Omit<Student, "id">, id?: string) => void;
  removeStudent: (id: string) => void;
  saveTeacher: (values: Omit<Teacher, "id">, id?: string) => void;
  mark: (studentIds: string[], status: AttendanceStatus | null) => void;
  submitRegister: (classId: string) => void;
  addAnnouncement: (values: Pick<Announcement, "title" | "body" | "audience">) => void;
  togglePin: (id: string) => void;
  removeAnnouncement: (id: string) => void;
  restoreAnnouncement: (announcement: Announcement) => void;
};

const SchoolContext = createContext<School | null>(null);

/** Next free id such as "S-1097", based on the highest number in use. */
function nextId(prefix: string, items: { id: string }[]) {
  const highest = items.reduce((max, item) => Math.max(max, Number(item.id.split("-")[1])), 0);
  return `${prefix}-${highest + 1}`;
}

export function SchoolProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState(initialStudents);
  const [teachers, setTeachers] = useState(initialTeachers);
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [attendance, setAttendance] = useState(initialAttendance);
  const [submitted, setSubmitted] = useState(initialSubmitted);

  const value = useMemo<School>(
    () => ({
      students,
      teachers,
      announcements,
      attendance,
      submitted,
      saveStudent: (values, id) =>
        setStudents((list) =>
          id
            ? list.map((s) => (s.id === id ? { ...values, id } : s))
            : [{ ...values, id: nextId("S", list) }, ...list],
        ),
      removeStudent: (id) => {
        setStudents((list) => list.filter((s) => s.id !== id));
        setAttendance((map) => ({ ...map, [id]: null }));
      },
      saveTeacher: (values, id) =>
        setTeachers((list) => {
          // A class has one homeroom teacher, so taking it over frees it from the previous one.
          const others = list.map((t) =>
            values.homeroom && t.id !== id && t.homeroom === values.homeroom
              ? { ...t, homeroom: null }
              : t,
          );
          return id
            ? others.map((t) => (t.id === id ? { ...values, id } : t))
            : [{ ...values, id: nextId("T", list) }, ...others];
        }),
      mark: (studentIds, status) =>
        setAttendance((map) => ({
          ...map,
          ...Object.fromEntries(studentIds.map((id) => [id, status])),
        })),
      submitRegister: (classId) => setSubmitted((map) => ({ ...map, [classId]: true })),
      addAnnouncement: (values) =>
        setAnnouncements((list) => [
          { ...values, id: nextId("A", list), daysAgo: 0, pinned: false },
          ...list,
        ]),
      togglePin: (id) =>
        setAnnouncements((list) =>
          list.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a)),
        ),
      removeAnnouncement: (id) => setAnnouncements((list) => list.filter((a) => a.id !== id)),
      restoreAnnouncement: (announcement) => setAnnouncements((list) => [announcement, ...list]),
    }),
    [students, teachers, announcements, attendance, submitted],
  );

  return <SchoolContext.Provider value={value}>{children}</SchoolContext.Provider>;
}

export function useSchool() {
  const school = useContext(SchoolContext);
  if (!school) throw new Error("useSchool must be used inside SchoolProvider");
  return school;
}
