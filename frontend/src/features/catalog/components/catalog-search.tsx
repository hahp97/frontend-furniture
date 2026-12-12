import { useRef } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CatalogSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function CatalogSearch({ value, onChange }: CatalogSearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div role="search" className="relative w-full text-foreground">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={inputRef}
        aria-label="Search products by name"
        name="q"
        autoComplete="off"
        placeholder="Search by name…"
        maxLength={100}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-lg border-input bg-card pr-12 pl-10 shadow-none"
      />
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          className="absolute top-1/2 right-0 size-11 -translate-y-1/2"
        >
          <X aria-hidden="true" className="size-4" />
        </Button>
      )}
    </div>
  );
}
