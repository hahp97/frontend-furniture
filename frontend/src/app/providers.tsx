"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { ApiError } from "@/lib/api";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        refetchOnWindowFocus: false,
        retry: (attempt, error) =>
          attempt < 1 && (!(error instanceof ApiError) || error.status === 429 || error.status >= 500),
        retryDelay: (_, error) =>
          error instanceof ApiError && error.retryAfter !== null ? error.retryAfter * 1000 : 1000,
      },
    },
  }));
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster position="bottom-right" style={{ fontFamily: "var(--font-sans)" }} closeButton />
    </QueryClientProvider>
  );
}
