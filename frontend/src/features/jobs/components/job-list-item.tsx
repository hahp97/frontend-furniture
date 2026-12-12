"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { api } from "@/lib/api";
import { isActive, updateJob } from "../job-history";
import type { Job, JobSnapshot } from "@/types/job";
import { useJobEvents } from "../use-job-events";

const statuses = {
  queued: { label: "Queued", variant: "secondary" },
  running: { label: "In progress", variant: "default" },
  done: { label: "Completed", variant: "secondary" },
  cancelled: { label: "Cancelled", variant: "outline" },
  failed: { label: "Failed", variant: "destructive" },
} as const;

export function JobListItem({ job }: { job: Job }) {
  const client = useQueryClient();
  const active = isActive(job.status);
  const status = statuses[job.status];
  const { connectionError, reconnect } = useJobEvents(job.job_id, active);
  const cancel = useMutation({
    mutationFn: () => api.post<JobSnapshot>(`/api/jobs/${job.job_id}/cancel`).then(({ data }) => data),
    onSuccess: (snapshot) => {
      updateJob(client, snapshot);
      toast.success("Job cancelled", { description: job.productName ?? job.productId });
    },
    onError: (error) => toast.error("Could not cancel job", { description: error.message }),
  });

  return (
    <li className="grid min-w-0 gap-3 py-4 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_7rem] md:items-center md:gap-12">
      <div className="min-w-0">
        <Link className="font-medium underline-offset-4 hover:underline" href={`/products/${job.productId}`}>
          {job.productName ?? job.productId}
        </Link>
        <p className="mt-1.5 font-mono text-xs wrap-anywhere text-muted-foreground">{job.job_id}</p>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <Badge variant={status.variant}>{status.label}</Badge>
          <span className="text-xs tabular-nums">{job.progress}%</span>
        </div>
        <Progress value={job.progress} aria-label="Job progress" />
        {job.error && <p className="text-sm text-destructive">{job.error}</p>}
        {connectionError && (
          <p className="text-sm text-muted-foreground">
            Live updates paused.{" "}
            <button type="button" onClick={reconnect} className="underline underline-offset-2">
              Reconnect
            </button>
          </p>
        )}
      </div>
      {active && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => cancel.mutate()}
          disabled={cancel.isPending}
          className="justify-self-start md:justify-self-end"
        >
          {cancel.isPending ? "Cancelling…" : "Cancel job"}
        </Button>
      )}
    </li>
  );
}
