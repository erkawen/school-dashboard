import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { ClassSelect } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Student } from "@/lib/school/data";
import { useSchool } from "@/lib/school/store";

function StudentForm({ student, onDone }: { student?: Student | undefined; onDone: () => void }) {
  const { saveStudent } = useSchool();
  const [values, setValues] = useState({
    name: student?.name ?? "",
    classId: student?.classId ?? "1A",
    guardian: student?.guardian ?? "",
    guardianPhone: student?.guardianPhone ?? "",
  });
  const field = (key: "name" | "guardian" | "guardianPhone", label: string, type = "text") => (
    <div className="grid gap-2">
      <Label htmlFor={`student-${key}`}>{label}</Label>
      <Input
        id={`student-${key}`}
        type={type}
        required
        value={values[key]}
        onChange={(event) => setValues({ ...values, [key]: event.target.value })}
      />
    </div>
  );

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!values.name.trim()) return;
        saveStudent({ ...values, name: values.name.trim() }, student?.id);
        toast.success(student ? "Student details saved" : `${values.name.trim()} added`);
        onDone();
      }}
    >
      {field("name", "Full name")}
      <div className="grid gap-2">
        <Label htmlFor="student-class">Class</Label>
        <ClassSelect
          id="student-class"
          label="Class"
          value={values.classId}
          onChange={(classId) => setValues({ ...values, classId })}
        />
      </div>
      {field("guardian", "Parent or guardian")}
      {field("guardianPhone", "Guardian's phone", "tel")}
      <DialogFooter className="gap-2 sm:gap-0">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">{student ? "Save changes" : "Add student"}</Button>
      </DialogFooter>
    </form>
  );
}

export function StudentDialog({ student, children }: { student?: Student; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{student ? "Edit student" : "Add student"}</DialogTitle>
          <DialogDescription>
            {student ? `Student number ${student.id}` : "A student number is given automatically."}
          </DialogDescription>
        </DialogHeader>
        <StudentForm student={student} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
