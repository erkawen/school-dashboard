import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { NAV_ITEMS } from "@/components/app-sidebar";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useSchool } from "@/lib/school/store";

/** Finds a page, student or teacher from anywhere in the app. */
export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const { students, teachers } = useSchool();
  const navigate = useNavigate();

  const go = (action: () => unknown) => {
    setOpen(false);
    action();
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="min-w-0 max-w-sm flex-1 justify-start font-normal text-muted-foreground shadow-none"
      >
        <Search />
        <span className="truncate">Find a student or teacher</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="overflow-hidden p-0">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">
            Type a name to open a student, a teacher or a page.
          </DialogDescription>
          <Command>
            <CommandInput placeholder="Type a name, class or page" className="h-12" />
            <CommandList>
              <CommandEmpty>Nothing matches that search.</CommandEmpty>
              <CommandGroup heading="Pages">
                {NAV_ITEMS.map((item) => (
                  <CommandItem
                    key={item.to}
                    value={item.title}
                    onSelect={() => go(() => navigate({ to: item.to }))}
                  >
                    <item.icon />
                    {item.title}
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandGroup heading="Teachers">
                {teachers.map((teacher) => (
                  <CommandItem
                    key={teacher.id}
                    value={`${teacher.name} ${teacher.id}`}
                    onSelect={() =>
                      go(() => navigate({ to: "/teachers", search: { q: teacher.name } }))
                    }
                  >
                    {teacher.name}
                    <span className="ml-auto text-xs text-muted-foreground">{teacher.subject}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandGroup heading="Students">
                {students.map((student) => (
                  <CommandItem
                    key={student.id}
                    value={`${student.name} ${student.classId} ${student.id}`}
                    onSelect={() =>
                      go(() => navigate({ to: "/students", search: { q: student.name } }))
                    }
                  >
                    {student.name}
                    <span className="ml-auto text-xs text-muted-foreground">
                      Class {student.classId}
                    </span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
