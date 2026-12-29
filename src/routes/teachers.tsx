import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Pencil, Plus } from "lucide-react";

import { OptionSelect, PageHeader, SearchField, StatusTag } from "@/components/page-parts";
import { TeacherDialog } from "@/components/teacher-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LESSONS, TEACHER_SUBJECTS } from "@/lib/school/data";
import { pageHead } from "@/lib/school/page-head";
import { textParam } from "@/lib/school/stats";
import { useSchool } from "@/lib/school/store";

type TeacherSearch = { q?: string | undefined; subject?: string | undefined };

export const Route = createFileRoute("/teachers")({
  validateSearch: (raw: Record<string, unknown>): TeacherSearch => ({
    ...textParam(raw, "q"),
    ...textParam(raw, "subject"),
  }),
  head: () => pageHead("Teachers", "Teachers by subject, homeroom, weekly lessons and leave."),
  component: Teachers,
});

function Teachers() {
  const { teachers } = useSchool();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const update = (changes: TeacherSearch) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, ...changes }), replace: true });

  const query = (search.q ?? "").toLowerCase().trim();
  const rows = teachers.filter(
    (t) =>
      (!query || `${t.name} ${t.email} ${t.homeroom ?? ""}`.toLowerCase().includes(query)) &&
      (!search.subject || t.subject === search.subject),
  );
  const away = teachers.filter((t) => t.onLeave).length;

  return (
    <>
      <PageHeader
        title="Teachers"
        description={`${teachers.length} teachers, ${away} on leave today`}
      >
        <TeacherDialog>
          <Button>
            <Plus />
            Add teacher
          </Button>
        </TeacherDialog>
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        <SearchField
          label="Search name or email"
          value={search.q ?? ""}
          onChange={(q) => update({ q: q || undefined })}
        />
        <OptionSelect
          label="Filter by subject"
          value={search.subject ?? "all"}
          onChange={(value) => update({ subject: value === "all" ? undefined : value })}
          className="w-full sm:w-52"
          options={[
            { value: "all", label: "All subjects" },
            ...TEACHER_SUBJECTS.map((subject) => ({ value: subject, label: subject })),
          ]}
        />
        {search.q || search.subject ? (
          <Button variant="ghost" onClick={() => update({ q: undefined, subject: undefined })}>
            Clear filters
          </Button>
        ) : null}
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4 sm:pl-5">Teacher</TableHead>
              <TableHead className="hidden md:table-cell">Subject</TableHead>
              <TableHead className="hidden sm:table-cell">Homeroom</TableHead>
              <TableHead className="hidden text-right lg:table-cell">Lessons a week</TableHead>
              <TableHead className="lg:pl-6">Status</TableHead>
              <TableHead className="w-24 pr-4 sm:pr-5">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((teacher) => (
              <TableRow key={teacher.id}>
                <TableCell className="pl-4 sm:pl-5">
                  <span className="block font-medium">{teacher.name}</span>
                  <span className="block text-muted-foreground md:hidden">{teacher.subject}</span>
                  <span className="hidden text-muted-foreground md:block">{teacher.email}</span>
                </TableCell>
                <TableCell className="hidden md:table-cell">{teacher.subject}</TableCell>
                <TableCell className="hidden sm:table-cell">{teacher.homeroom ?? "None"}</TableCell>
                <TableCell className="hidden text-right lg:table-cell">
                  {LESSONS.filter((l) => l.teacherId === teacher.id).length}
                </TableCell>
                <TableCell className="lg:pl-6">
                  <StatusTag tone={teacher.onLeave ? "amber" : "blue"}>
                    {teacher.onLeave ? "On leave" : "Working"}
                  </StatusTag>
                </TableCell>
                <TableCell className="whitespace-nowrap pr-3 text-right sm:pr-4">
                  <Button asChild size="icon" variant="ghost">
                    <Link
                      to="/schedule"
                      search={{ view: "teacher", teacher: teacher.id }}
                      aria-label={`Schedule for ${teacher.name}`}
                    >
                      <CalendarDays />
                    </Link>
                  </Button>
                  <TeacherDialog teacher={teacher}>
                    <Button size="icon" variant="ghost" aria-label={`Edit ${teacher.name}`}>
                      <Pencil />
                    </Button>
                  </TeacherDialog>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                  No teachers match these filters.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
