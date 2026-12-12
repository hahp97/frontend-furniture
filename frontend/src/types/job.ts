export type JobStatus = "queued" | "running" | "done" | "cancelled" | "failed";

export type JobSnapshot = {
  job_id: string;
  status: JobStatus;
  progress: number;
  created_at: string;
  error: string | null;
};

export type Job = JobSnapshot & {
  productId: string;
  productName?: string;
};
