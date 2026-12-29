import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AttendanceTag, ClassSelect, OptionSelect, PageHeader, SearchField } from "@/components/page-parts";
import { StudentDialog } from "@/components/student-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ATTENDANCE_LABELS, ATTENDANCE_STATUSES, type Student } from "@/lib/school/data";
import { pageHead } from "@/lib/school/page-head";
import { textParam } from "@/lib/school/stats";
import { useSchool } from "@/lib/school/store";

type StudentSearch = {
  q?: string | undefined;
  class?: string | undefined;
  today?: string | undefined;
  page?: number | undefined;
};

export const Route = createFileRoute("/students")({
  validateSearch: (raw: Record<string, unknown>): StudentSearch => ({
    ...textParam(raw, "q"),
    ...textParam(raw, "class"),
    ...textParam(raw, "today"),
    ...(typeof raw["page"] === "number" ? { page: raw["page"] } : {}),
  }),
  head: () => pageHead("Students", "Search, add and update student records by class."),
  component: Students,
});

const PAGE_SIZE = 12;

function Students() {
  const { students, attendance, removeStudent } = useSchool();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [removing, setRemoving] = useState<Student | null>(null);

  const update = (changes: StudentSearch) =>
    navigate({
      to: ".",
      search: (prev) => ({ ...prev, page: undefined, ...changes }),
      replace: true,
    });

  const query = (search.q ?? "").toLowerCase().trim();
  const matches = students.filter(
    (s) =>
      (!query || `${s.name} ${s.id} ${s.guardian}`.toLowerCase().includes(query)) &&
      (!search.class || s.classId === search.class) &&
      (!search.today || (attendance[s.id] ?? "unmarked") === search.today),
  );
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.floor(search.page ?? 1)), pages);
  const start = (page - 1) * PAGE_SIZE;
  const rows = matches.slice(start, start + PAGE_SIZE);
  const filtered = Boolean(search.q || search.class || search.today);

  return (
    <>
      <PageHeader title="Students" description={`${students.length} students in grades 1 to 12`}>
        <StudentDialog>
          <Button>
            <Plus />
            Add student
          </Button>
        </StudentDialog>
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2">
        <SearchField
          label="Search name or number"
          value={search.q ?? ""}
          onChange={(q) => update({ q: q || undefined })}
        />
        <div className="flex w-full gap-2 sm:w-auto">
          <ClassSelect
            label="Filter by class"
            value={search.class ?? "all"}
            onChange={(value) => update({ class: value === "all" ? undefined : value })}
            extra={{ value: "all", label: "All classes" }}
            className="flex-1 sm:w-36"
          />
          <OptionSelect
            label="Filter by attendance today"
            value={search.today ?? "all"}
            onChange={(value) => update({ today: value === "all" ? undefined : value })}
            className="flex-1 sm:w-44"
            options={[
              { value: "all", label: "Any attendance" },
              ...ATTENDANCE_STATUSES.map((s) => ({ value: s, label: ATTENDANCE_LABELS[s] })),
              { value: "unmarked", label: "Not marked" },
            ]}
          />
        </div>
        {filtered ? (
          <Button
            variant="ghost"
            onClick={() => update({ q: undefined, class: undefined, today: undefined })}
          >
            Clear filters
          </Button>
        ) : null}
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4 sm:pl-5">Student</TableHead>
              <TableHead className="hidden sm:table-cell">Class</TableHead>
              <TableHead className="hidden lg:table-cell">Guardian</TableHead>
              <TableHead>Today</TableHead>
              <TableHead className="w-24 pr-4 sm:pr-5">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((student) => (
              <TableRow key={student.id}>
                <TableCell className="pl-4 sm:pl-5">
                  <span className="block font-medium">{student.name}</span>
                  <span className="block text-muted-foreground">
                    {student.id}
                    <span className="sm:hidden">, class {student.classId}</span>
                  </span>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{student.classId}</TableCell>
                <TableCell className="hidden lg:table-cell">
                  <span className="block">{student.guardian}</span>
                  <span className="block text-muted-foreground">{student.guardianPhone}</span>
                </TableCell>
                <TableCell>
                  <AttendanceTag status={attendance[student.id]} />
                </TableCell>
                <TableCell className="whitespace-nowrap pr-3 text-right sm:pr-4">
                  <StudentDialog student={student}>
                    <Button size="icon" variant="ghost" aria-label={`Edit ${student.name}`}>
                      <Pencil />
                    </Button>
                  </StudentDialog>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Remove ${student.name}`}
                    onClick={() => setRemoving(student)}
                  >
                    <Trash2 />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                  No students match these filters.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
        <div className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm sm:px-5">
          <p className="text-muted-foreground">
            {matches.length === 0
              ? "0 students"
              : `${start + 1} to ${start + rows.length} of ${matches.length}`}
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => update({ page: page - 1 })}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= pages}
              onClick={() => update({ page: page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      <AlertDialog open={removing !== null} onOpenChange={(open) => !open && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {removing?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              They will be taken off the class {removing?.classId} register.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep student</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (!removing) return;
                removeStudent(removing.id);
                toast.success(`${removing.name} removed`);
              }}
            >
              Remove student
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
