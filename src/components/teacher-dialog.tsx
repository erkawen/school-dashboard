import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { ClassSelect, OptionSelect } from "@/components/page-parts";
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
import { Switch } from "@/components/ui/switch";
import { TEACHER_SUBJECTS, type Teacher } from "@/lib/school/data";
import { useSchool } from "@/lib/school/store";

function TeacherForm({ teacher, onDone }: { teacher?: Teacher | undefined; onDone: () => void }) {
  const { saveTeacher } = useSchool();
  const [values, setValues] = useState<Omit<Teacher, "id">>({
    name: teacher?.name ?? "",
    subject: teacher?.subject ?? "Mathematics",
    email: teacher?.email ?? "",
    homeroom: teacher?.homeroom ?? null,
    onLeave: teacher?.onLeave ?? false,
  });

  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (!values.name.trim()) return;
        saveTeacher({ ...values, name: values.name.trim() }, teacher?.id);
        toast.success(teacher ? "Teacher details saved" : `${values.name.trim()} added`);
        onDone();
      }}
    >
      <div className="grid gap-2">
        <Label htmlFor="teacher-name">Full name</Label>
        <Input
          id="teacher-name"
          required
          value={values.name}
          onChange={(event) => setValues({ ...values, name: event.target.value })}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="teacher-email">Email</Label>
        <Input
          id="teacher-email"
          type="email"
          required
          value={values.email}
          onChange={(event) => setValues({ ...values, email: event.target.value })}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="teacher-subject">Subject</Label>
          <OptionSelect
            id="teacher-subject"
            label="Subject"
            value={values.subject}
            onChange={(subject) => setValues({ ...values, subject })}
            options={TEACHER_SUBJECTS.map((subject) => ({ value: subject, label: subject }))}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="teacher-homeroom">Homeroom</Label>
          <ClassSelect
            id="teacher-homeroom"
            label="Homeroom"
            value={values.homeroom ?? "none"}
            onChange={(value) => setValues({ ...values, homeroom: value === "none" ? null : value })}
            extra={{ value: "none", label: "No homeroom" }}
          />
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 rounded-md border p-3">
        <Label htmlFor="teacher-leave">On leave</Label>
        <Switch
          id="teacher-leave"
          checked={values.onLeave}
          onCheckedChange={(onLeave) => setValues({ ...values, onLeave })}
        />
      </div>
      <DialogFooter className="gap-2 sm:gap-0">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">{teacher ? "Save changes" : "Add teacher"}</Button>
      </DialogFooter>
    </form>
  );
}

export function TeacherDialog({ teacher, children }: { teacher?: Teacher; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{teacher ? "Edit teacher" : "Add teacher"}</DialogTitle>
          <DialogDescription>
            {teacher
              ? "Turn on leave to flag this teacher's lessons for cover."
              : "New teachers start without timetabled lessons."}
          </DialogDescription>
        </DialogHeader>
        <TeacherForm teacher={teacher} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
