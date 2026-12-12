import { ArrowRight, ListChecks } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle,
} from "@/components/ui/empty";

export function JobsEmptyState() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon"><ListChecks aria-hidden="true" /></EmptyMedia>
        <EmptyTitle>No jobs yet</EmptyTitle>
        <EmptyDescription>Choose a product in the catalog and select <strong>Create job</strong> to track its progress here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link href="/catalog">Browse catalog <ArrowRight data-icon="inline-end" aria-hidden="true" /></Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
