"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { recordJob } from "../job-history";

type Props = { productId: string; productName?: string };

export function CreateJobButton({ productId, productName }: Props) {
  const client = useQueryClient();
  const router = useRouter();
  const submitting = useRef(false);
  const create = useMutation({
    mutationFn: () => api.post<{ job_id: string }>("/api/jobs").then(({ data }) => data),
    onSuccess: ({ job_id }) => {
      recordJob(client, {
        job_id,
        productId,
        productName,
        status: "queued",
        progress: 0,
        created_at: new Date().toISOString(),
        error: null,
      });
      toast.success("Job created", {
        description: productName ?? productId,
        action: { label: "View jobs", onClick: () => router.push("/jobs") },
      });
    },
    onError: (error) => toast.error("Could not create job", { description: error.message }),
    onSettled: () => { submitting.current = false; },
  });

  function submit() {
    if (submitting.current) return;
    submitting.current = true;
    create.mutate();
  }

  return (
    <Button
      type="button"
      size="lg"
      onClick={submit}
      disabled={create.isPending}
      aria-busy={create.isPending}
    >
      {create.isPending ? "Creating…" : "Create job"}
    </Button>
  );
}
