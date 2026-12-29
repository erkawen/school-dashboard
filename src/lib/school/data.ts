/** Sample data for the school. Everything here is made up and deterministic. */

export const SCHOOL_NAME = "Madura Intercultural School";
export const SCHOOL_SHORT_NAME = "Madura Intercultural";

export type AttendanceStatus = "present" | "late" | "absent" | "excused";

export const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  present: "Present",
  late: "Late",
  absent: "Absent",
  excused: "Excused",
};
export const ATTENDANCE_STATUSES: AttendanceStatus[] = ["present", "late", "absent", "excused"];

export type Student = {
  id: string;
  name: string;
  classId: string;
  guardian: string;
  guardianPhone: string;
};

export type Teacher = {
  id: string;
  name: string;
  subject: string;
  email: string;
  homeroom: string | null;
  onLeave: boolean;
};

export type Lesson = {
  day: number;
  period: number;
  classId: string;
  subject: string;
  teacherId: string;
  room: string;
};

export const AUDIENCES = ["Everyone", "Teachers", "Students", "Parents"] as const;
export type Audience = (typeof AUDIENCES)[number];

export type Announcement = {
  id: string;
  title: string;
  body: string;
  audience: Audience;
  daysAgo: number;
  pinned: boolean;
};

export type AttendanceMap = Record<string, AttendanceStatus | null>;

export const STAGES = ["Primary", "Secondary"] as const;
export type Stage = (typeof STAGES)[number];

/** Grades 1 to 12 with two classes each. The first twelve classes are primary. */
export const CLASSES = Array.from({ length: 12 }, (_, i) => [`${i + 1}A`, `${i + 1}B`]).flat();

export const stageOf = (classId: string): Stage =>
  Number.parseInt(classId, 10) <= 6 ? "Primary" : "Secondary";

const SECONDARY_SUBJECTS = [
  "Mathematics",
  "English",
  "Science",
  "Humanities",
  "Bahasa Indonesia",
  "Physical Education",
  "Art",
  "Computing",
  "Music",
];
const PRIMARY_SPECIALISTS = ["Physical Education", "Art", "Computing", "Music"];
const PRIMARY_SUBJECTS = ["Mathematics", "English", "Bahasa Indonesia", "Science", "Reading"];

/** What a teacher can be listed under. Primary class teachers cover the core subjects themselves. */
export const TEACHER_SUBJECTS = ["Primary class teacher", ...SECONDARY_SUBJECTS];

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export const PERIODS = [
  { start: "08:00", end: "08:50" },
  { start: "08:55", end: "09:45" },
  { start: "10:05", end: "10:55" },
  { start: "11:00", end: "11:50" },
  { start: "12:40", end: "13:30" },
  { start: "13:35", end: "14:25" },
];

/** Attendance rate on the nine school days before today, oldest first. */
export const PAST_ATTENDANCE = [94.1, 95.3, 93.8, 92.7, 94.9, 95.8, 94.4, 93.2, 94.6];

const FIRST_NAMES =
  "Amara,Daniel,Sofia,Rizky,Hannah,Mateo,Aisha,Lucas,Mei,Omar,Clara,Jonas,Priya,Samuel,Nadia,Leo,Ines,Kevin,Farah,Tobias,Grace,Arjun,Elena,Marcus,Yuki,Isaac,Lina,Victor,Zara,Felix,Dewi,Noah".split(
    ",",
  );
const LAST_NAMES =
  "Okafor,Santoso,Martin,Rahman,Chen,Alvarez,Bennett,Kowalski,Nair,Haddad,Lindgren,Costa,Tanaka,Mensah,Novak,Reyes,Fischer,Wijaya,Ahmed,Laurent,Park,Silva,Hughes,Iqbal,Moreau,Tran,Osei,Romano,Patel,Berg,Halim".split(
    ",",
  );
const GUARDIAN_NAMES =
  "Maria,Joseph,Helen,Ahmad,Ruth,Paulo,Siti,Andrew,Li,Karim,Anna,Peter,Sunita".split(",");

const pick = (list: string[], index: number) => list[index % list.length] ?? "";

const STUDENTS_PER_CLASS = 8;

export const initialStudents: Student[] = CLASSES.flatMap((classId, classIndex) =>
  Array.from({ length: STUDENTS_PER_CLASS }, (_, seat) => {
    const i = classIndex * STUDENTS_PER_CLASS + seat;
    const last = pick(LAST_NAMES, i * 11);
    return {
      id: `S-${1001 + i}`,
      name: `${pick(FIRST_NAMES, i * 7)} ${last}`,
      classId,
      guardian: `${pick(GUARDIAN_NAMES, i * 5)} ${last}`,
      guardianPhone: `555-01${String(i % 100).padStart(2, "0")}`,
    };
  }),
);

/** Classes whose register has not been taken yet today. */
const OPEN_REGISTERS = new Set(["2B", "5A", "9A", "11B"]);

export const initialSubmitted: Record<string, boolean> = Object.fromEntries(
  CLASSES.map((classId) => [classId, !OPEN_REGISTERS.has(classId)]),
);

export const initialAttendance: AttendanceMap = Object.fromEntries(
  initialStudents.map((student, i): [string, AttendanceStatus | null] => {
    if (OPEN_REGISTERS.has(student.classId)) return [student.id, null];
    if (i % 23 === 5) return [student.id, "absent"];
    if (i % 17 === 9) return [student.id, "late"];
    if (i % 31 === 12) return [student.id, "excused"];
    return [student.id, "present"];
  }),
);

/**
 * Twelve primary class teachers, four primary specialists, then two secondary teachers per
 * subject: the first nine teach grades 7 to 9, the last nine grades 10 to 12.
 */
const TEACHER_NAMES =
  "Margaret Doyle,Thomas Adeyemi,Laura Simmons,Hendra Gunawan,Beatriz Campos,Callum Fraser,Noor Aziz,Stefan Vogel,Julia Petrova,Rajesh Menon,Emily Carter,Francis Boateng,Ingrid Solberg,David Nguyen,Rosa Delgado,Peter Walsh,Ayu Lestari,Michel Dubois,Sri Handayani,Oliver Grant,Bambang Prasetyo,Chloe Martens,Kenji Mori,Fatima Zahra,Agus Setiawan,Helena Costa,William Osborne,Dian Permata,Anton Weber,Lucia Ferrari,Budi Hartono,Sarah Mitchell,Imran Qureshi,Nina Larsen".split(
    ",",
  );
const PRIMARY_TEACHERS = 12;
const SECONDARY_START = PRIMARY_TEACHERS + PRIMARY_SPECIALISTS.length;
const ON_LEAVE = new Set([4, 21]);

const teacherId = (index: number) => `T-${101 + index}`;

function assignment(index: number) {
  if (index < PRIMARY_TEACHERS) {
    return { subject: "Primary class teacher", homeroom: CLASSES[index] ?? null };
  }
  if (index < SECONDARY_START) {
    return { subject: pick(PRIMARY_SPECIALISTS, index - PRIMARY_TEACHERS), homeroom: null };
  }
  const secondary = index - SECONDARY_START;
  const seat = secondary % SECONDARY_SUBJECTS.length;
  const firstClass = secondary < SECONDARY_SUBJECTS.length ? 12 : 18;
  return {
    subject: pick(SECONDARY_SUBJECTS, seat),
    homeroom: seat < 6 ? (CLASSES[firstClass + seat] ?? null) : null,
  };
}

export const initialTeachers: Teacher[] = TEACHER_NAMES.map((name, i) => ({
  id: teacherId(i),
  name,
  ...assignment(i),
  email: `${name.toLowerCase().replace(" ", ".")}@madura-intercultural.example`,
  onLeave: ON_LEAVE.has(i),
}));

const SPECIAL_ROOMS: Record<string, [string, string]> = {
  Science: ["Lab 1", "Lab 2"],
  "Physical Education": ["Sports hall", "Field"],
  Art: ["Art studio", "Workshop"],
  Computing: ["IT room 1", "IT room 2"],
  Music: ["Music room", "Auditorium"],
};

/** Primary classes have one specialist lesson a day; their class teacher takes the rest. */
function primaryLesson(classIndex: number, day: number, period: number) {
  if (period === classIndex % PERIODS.length) {
    const specialist = (day + (classIndex >= 6 ? 2 : 0)) % PRIMARY_SPECIALISTS.length;
    const subject = pick(PRIMARY_SPECIALISTS, specialist);
    return {
      subject,
      teacherId: teacherId(PRIMARY_TEACHERS + specialist),
      room: `Primary ${subject === "Physical Education" ? "PE hall" : `${subject.toLowerCase()} room`}`,
    };
  }
  return {
    subject: pick(PRIMARY_SUBJECTS, day * 2 + period + classIndex),
    teacherId: teacherId(classIndex),
    room: `Room ${101 + classIndex}`,
  };
}

/** Order the nine subjects rotate in. Each class is one step along, so no teacher is double-booked. */
const ROTATION = [0, 4, 7, 2, 5, 8, 1, 3, 6];

function secondaryLesson(secondaryIndex: number, day: number, period: number) {
  const upper = secondaryIndex >= 6;
  const step = ROTATION[(day * PERIODS.length + period) % ROTATION.length] ?? 0;
  const subjectIndex = (step + (secondaryIndex % 6)) % SECONDARY_SUBJECTS.length;
  const subject = pick(SECONDARY_SUBJECTS, subjectIndex);
  const special = SPECIAL_ROOMS[subject];
  return {
    subject,
    teacherId: teacherId(SECONDARY_START + subjectIndex + (upper ? SECONDARY_SUBJECTS.length : 0)),
    room: special ? special[upper ? 1 : 0] : `Room ${201 + secondaryIndex}`,
  };
}

export const LESSONS: Lesson[] = CLASSES.flatMap((classId, classIndex) =>
  DAYS.flatMap((_, day) =>
    PERIODS.map((_period, period) => ({
      day,
      period,
      classId,
      ...(classIndex < 12
        ? primaryLesson(classIndex, day, period)
        : secondaryLesson(classIndex - 12, day, period)),
    })),
  ),
);

export const initialAnnouncements: Announcement[] = [
  {
    id: "A-1",
    title: "Parent-teacher evening next Thursday",
    body: "Meetings run from 16:00 to 19:00 in the main hall. Homeroom teachers will share booking slots with families by the end of this week.",
    audience: "Everyone",
    daysAgo: 0,
    pinned: true,
  },
  {
    id: "A-2",
    title: "Mid-term grades due Friday",
    body: "Please hand in all mid-term grades to the school office by 15:00 on Friday so that reports can be printed over the weekend.",
    audience: "Teachers",
    daysAgo: 1,
    pinned: false,
  },
  {
    id: "A-3",
    title: "Science fair entries open",
    body: "Students in grades 7 to 12 can enter alone or in teams of up to three. Entry forms are available from the science labs.",
    audience: "Students",
    daysAgo: 3,
    pinned: false,
  },
  {
    id: "A-4",
    title: "Change to the afternoon pick-up area",
    body: "The north gate is closed for repairs. Please collect students from the east car park until further notice.",
    audience: "Parents",
    daysAgo: 4,
    pinned: false,
  },
  {
    id: "A-5",
    title: "Library open until 17:00 during exams",
    body: "The library will stay open for two extra hours on weekdays throughout the exam period. A member of staff will be present.",
    audience: "Everyone",
    daysAgo: 7,
    pinned: false,
  },
];
