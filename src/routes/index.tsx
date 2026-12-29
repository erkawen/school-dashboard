import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardCheck, Megaphone } from "lucide-react";

import { AnnouncementDialog } from "@/components/announcement-dialog";
import { AnnouncementsPanel } from "@/components/dashboard/announcements-panel";
import { AttendanceTrend } from "@/components/dashboard/attendance-trend";
import { AttentionPanel } from "@/components/dashboard/attention-panel";
import { LessonsPanel } from "@/components/dashboard/lessons-panel";
import { RegistersPanel } from "@/components/dashboard/registers-panel";
import { TodaySummary } from "@/components/dashboard/today-summary";
import { PageHeader } from "@/components/page-parts";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { SCHOOL_NAME } from "@/lib/school/data";
import { pageHead } from "@/lib/school/page-head";
import { schoolDayIndex } from "@/lib/school/stats";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead("Dashboard", "Today's attendance, open registers, lessons and announcements at a glance."),
  component: Dashboard,
});

const longDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function Dashboard() {
  const now = useNow();
  const day = now ? schoolDayIndex(now) : 0;

  return (
    <>
      <PageHeader title={SCHOOL_NAME} description={now ? longDate.format(now) : "Today"}>
        <AnnouncementDialog>
          <Button variant="outline">
            <Megaphone />
            New announcement
          </Button>
        </AnnouncementDialog>
        <Button asChild>
          <Link to="/attendance">
            <ClipboardCheck />
            Take attendance
          </Link>
        </Button>
      </PageHeader>
      <div className="grid gap-6">
        <TodaySummary />
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
          <div className="grid min-w-0 gap-6">
            <RegistersPanel />
            <LessonsPanel day={day} now={now} />
          </div>
          <div className="grid min-w-0 gap-6 md:grid-cols-2 xl:grid-cols-1">
            <AttentionPanel day={day} />
            <AnnouncementsPanel />
            <div className="min-w-0 md:col-span-2 xl:col-span-1">
              <AttendanceTrend now={now} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
