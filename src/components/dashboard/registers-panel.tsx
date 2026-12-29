import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { Panel, Segmented, StatusTag } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CLASSES, stageOf } from "@/lib/school/data";
import { isRegisterSubmitted, summarizeAttendance } from "@/lib/school/stats";
import { useSchool } from "@/lib/school/store";

type View = "open" | "Primary" | "Secondary";

export function RegistersPanel() {
  const { students, teachers, attendance, submitted } = useSchool();
  const [view, setView] = useState<View>("open");

  const registers = CLASSES.map((classId) => {
    const summary = summarizeAttendance(
      students.filter((s) => s.classId === classId),
      attendance,
    );
    return {
      classId,
      summary,
      done: isRegisterSubmitted(submitted[classId], summary),
      teacher: teachers.find((t) => t.homeroom === classId),
    };
  });
  const openCount = registers.filter((r) => !r.done).length;
  const rows = registers.filter((r) => (view === "open" ? !r.done : stageOf(r.classId) === view));

  return (
    <Panel
      title="Class registers"
      action={
        <Segmented
          label="Which registers to show"
          value={view}
          onChange={setView}
          options={[
            { value: "open", label: `To do (${openCount})` },
            { value: "Primary", label: "Primary" },
            { value: "Secondary", label: "Secondary" },
          ]}
        />
      }
    >
      {rows.length === 0 ? (
        <p className="px-5 py-10 text-center text-muted-foreground">
          Every register has been submitted today.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4 sm:pl-5">Class</TableHead>
              <TableHead className="hidden sm:table-cell">Homeroom teacher</TableHead>
              <TableHead className="text-right">In school</TableHead>
              <TableHead className="hidden text-right sm:table-cell">Away</TableHead>
              <TableHead className="pl-4">Register</TableHead>
              <TableHead className="pr-4 sm:pr-5">
                <span className="sr-only">Action</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ classId, summary, done, teacher }) => (
              <TableRow key={classId}>
                <TableCell className="pl-4 font-semibold sm:pl-5">{classId}</TableCell>
                <TableCell className="hidden sm:table-cell">
                  {teacher ? teacher.name : "Not assigned"}
                  {teacher?.onLeave ? (
                    <span className="text-muted-foreground"> (on leave)</span>
                  ) : null}
                </TableCell>
                <TableCell className="text-right">
                  {summary.present + summary.late} of {summary.total}
                </TableCell>
                <TableCell className="hidden text-right sm:table-cell">
                  {summary.absent + summary.excused}
                </TableCell>
                <TableCell className="pl-4">
                  <StatusTag tone={done ? "blue" : "amber"}>{done ? "Submitted" : "To do"}</StatusTag>
                </TableCell>
                <TableCell className="pr-4 text-right sm:pr-5">
                  <Button asChild size="sm" variant={done ? "ghost" : "outline"}>
                    <Link
                      to="/attendance"
                      search={{ class: classId }}
                      aria-label={`${done ? "View" : "Take"} register for ${classId}`}
                    >
                      {done ? "View" : "Take"}
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Panel>
  );
}
