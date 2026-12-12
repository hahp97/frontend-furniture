import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { assetUrl } from "@/lib/api";
import type { JobSnapshot } from "@/types/job";
import { isActive, updateJob } from "./job-history";

export function useJobEvents(jobId: string, active: boolean) {
  const client = useQueryClient();
  const [connectionError, setConnectionError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active) return;

    const events = new EventSource(assetUrl(`/api/jobs/${jobId}/events`));
    events.addEventListener("status", (event: MessageEvent<string>) => {
      const snapshot: JobSnapshot = JSON.parse(event.data);
      updateJob(client, snapshot);
      setConnectionError(false);
      if (!isActive(snapshot.status)) events.close();
    });
    events.onerror = () => {
      setConnectionError(true);
    };
    return () => events.close();
  }, [active, attempt, client, jobId]);

  return {
    connectionError: active && connectionError,
    reconnect: () => {
      setConnectionError(false);
      setAttempt((current) => current + 1);
    },
  };
}
