import { Link } from "@tanstack/react-router";

import { Panel } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { daysAgoLabel } from "@/lib/school/stats";
import { useSchool } from "@/lib/school/store";

export function AnnouncementsPanel() {
  const { announcements } = useSchool();
  const latest = [...announcements]
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.daysAgo - b.daysAgo)
    .slice(0, 3);

  return (
    <Panel
      title="Announcements"
      action={
        <Button asChild size="sm" variant="ghost" className="-mr-2">
          <Link to="/announcements">View all</Link>
        </Button>
      }
    >
      {latest.length === 0 ? (
        <p className="px-5 py-8 text-center text-muted-foreground">No announcements yet.</p>
      ) : (
        <ul className="divide-y">
          {latest.map((item) => (
            <li key={item.id} className="px-4 py-3 sm:px-5">
              <p className="font-medium">{item.title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {daysAgoLabel(item.daysAgo)}, for {item.audience.toLowerCase()}
                {item.pinned ? ", pinned" : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
