import { createFileRoute } from "@tanstack/react-router";
import { Pin, PinOff, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AnnouncementDialog } from "@/components/announcement-dialog";
import { OptionSelect, PageHeader, StatusTag } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { AUDIENCES } from "@/lib/school/data";
import { pageHead } from "@/lib/school/page-head";
import { daysAgoLabel, textParam } from "@/lib/school/stats";
import { useSchool } from "@/lib/school/store";

export const Route = createFileRoute("/announcements")({
  validateSearch: (raw: Record<string, unknown>): { audience?: string } =>
    textParam(raw, "audience"),
  head: () => pageHead("Announcements", "Post and manage news for teachers, students and parents."),
  component: Announcements,
});

function Announcements() {
  const { announcements, togglePin, removeAnnouncement, restoreAnnouncement } = useSchool();
  const { audience } = Route.useSearch();
  const navigate = Route.useNavigate();
  const rows = announcements
    .filter((a) => !audience || a.audience === audience)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.daysAgo - b.daysAgo);

  return (
    <>
      <PageHeader title="Announcements" description="News for teachers, students and parents">
        <AnnouncementDialog>
          <Button>
            <Plus />
            New announcement
          </Button>
        </AnnouncementDialog>
      </PageHeader>

      <OptionSelect
        label="Filter by audience"
        value={audience ?? "all"}
        onChange={(value) =>
          navigate({ to: ".", search: value === "all" ? {} : { audience: value }, replace: true })
        }
        className="mb-4 w-full sm:w-52"
        options={[
          { value: "all", label: "All audiences" },
          ...AUDIENCES.map((option) => ({ value: option, label: `For ${option.toLowerCase()}` })),
        ]}
      />

      {rows.length === 0 ? (
        <p className="rounded-lg border px-5 py-12 text-center text-muted-foreground">
          No announcements here yet.
        </p>
      ) : (
        <ul className="divide-y rounded-lg border bg-card">
          {rows.map((item) => (
            <li
              key={item.id}
              className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 px-4 py-5 sm:px-6"
            >
              <article className="min-w-0">
                <h2 className="text-lg font-semibold leading-snug">{item.title}</h2>
                <p className="mt-1.5 max-w-prose whitespace-pre-line break-words">{item.body}</p>
                <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <StatusTag tone="blue">{item.audience}</StatusTag>
                  {daysAgoLabel(item.daysAgo)}
                  {item.pinned ? <span>Pinned</span> : null}
                </p>
              </article>
              <div className="flex flex-col sm:flex-row sm:items-start">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`${item.pinned ? "Unpin" : "Pin"} ${item.title}`}
                  onClick={() => togglePin(item.id)}
                >
                  {item.pinned ? <PinOff /> : <Pin />}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => {
                    removeAnnouncement(item.id);
                    toast("Announcement deleted", {
                      action: { label: "Undo", onClick: () => restoreAnnouncement(item) },
                    });
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
