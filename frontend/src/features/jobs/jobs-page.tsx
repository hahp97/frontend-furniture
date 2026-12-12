"use client";

import { useJobHistory } from "@/lib/queries";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { JobsEmptyState } from "./components/jobs-empty-state";
import { JobListItem } from "./components/job-list-item";
import { isActive } from "./job-history";

export function JobsPage() {
  const { data: jobs } = useJobHistory();
  const activeCount = jobs?.filter((job) => isActive(job.status)).length ?? 0;

  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pt-6 pb-12 sm:px-7 sm:pt-8 lg:px-12">
      <header className="mb-5">
        <h1 className="text-3xl font-semibold tracking-tight">Jobs</h1>
      </header>
      <section aria-labelledby="job-history-title" className="rounded-xl border bg-card shadow-xs">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
          <div>
            <h2 id="job-history-title" className="text-base font-semibold">Job history</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">Jobs created in this browser tab.</p>
          </div>
          {jobs && jobs.length > 0 && (
            <Badge variant="outline" className="tabular-nums">{activeCount} active / {jobs.length} total</Badge>
          )}
        </header>
        {!jobs ? (
          <Skeleton role="status" className="m-5 h-20" aria-label="Loading jobs" />
        ) : jobs.length === 0 ? (
          <JobsEmptyState />
        ) : (
          <ul aria-label="Job history" className="divide-y px-5">
            {jobs.map((job) => <JobListItem key={job.job_id} job={job} />)}
          </ul>
        )}
      </section>
    </main>
  );
}
