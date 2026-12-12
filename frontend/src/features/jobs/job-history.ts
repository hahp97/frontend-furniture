import type { QueryClient } from "@tanstack/react-query";
import type { Job, JobSnapshot, JobStatus } from "@/types/job";

export const historyKey = ["job-history"] as const;
const storageKey = "phiro.job-history.v1";

export function isActive(status: JobStatus) {
  return status === "queued" || status === "running";
}

export function readHistory(): Job[] {
  try {
    const jobs = JSON.parse(sessionStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(jobs) ? jobs : [];
  } catch {
    return [];
  }
}

function persist(jobs: Job[]) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(jobs));
  } catch {
    // The query cache still keeps history when browser storage is unavailable.
  }
}

export function recordJob(client: QueryClient, job: Job) {
  const jobs = client.setQueryData<Job[]>(historyKey, (current = readHistory()) => [job, ...current]);
  if (jobs) persist(jobs);
}

export function updateJob(client: QueryClient, snapshot: JobSnapshot) {
  const jobs = client.setQueryData<Job[]>(historyKey, (current) =>
    current?.map((job) =>
      job.job_id === snapshot.job_id && isActive(job.status)
        ? { ...job, ...snapshot }
        : job,
    ),
  );
  if (jobs && !isActive(snapshot.status)) persist(jobs);
}
