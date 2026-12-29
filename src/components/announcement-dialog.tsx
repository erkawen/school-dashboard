import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { OptionSelect } from "@/components/page-parts";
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
import { Textarea } from "@/components/ui/textarea";
import { AUDIENCES, type Audience } from "@/lib/school/data";
import { useSchool } from "@/lib/school/store";

export function AnnouncementDialog({ children }: { children: ReactNode }) {
  const { addAnnouncement } = useSchool();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<Audience>("Everyone");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <form
          className="grid gap-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (!title.trim() || !body.trim()) return;
            addAnnouncement({ title: title.trim(), body: body.trim(), audience });
            toast.success("Announcement posted");
            setTitle("");
            setBody("");
            setAudience("Everyone");
            setOpen(false);
          }}
        >
          <DialogHeader>
            <DialogTitle>New announcement</DialogTitle>
            <DialogDescription>It appears at the top of the announcements page.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="announcement-title">Title</Label>
            <Input
              id="announcement-title"
              required
              maxLength={90}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="announcement-body">Message</Label>
            <Textarea
              id="announcement-body"
              required
              rows={5}
              value={body}
              onChange={(event) => setBody(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="announcement-audience">Who it is for</Label>
            <OptionSelect
              id="announcement-audience"
              label="Who it is for"
              value={audience}
              onChange={(value) => setAudience(value as Audience)}
              options={AUDIENCES.map((option) => ({ value: option, label: option }))}
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Post announcement</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
