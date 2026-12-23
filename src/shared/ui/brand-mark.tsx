import { cn } from "@/shared/lib/cn";

interface BrandMarkProps {
  readonly className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "border-border bg-surface text-primary inline-flex size-10 items-center justify-center rounded-lg border shadow-sm",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        <path d="M12 3c2.5 2.4 4 5.2 4 8.2 0 3.2-1.8 5.8-4 7.8-2.2-2-4-4.6-4-7.8 0-3 1.5-5.8 4-8.2Z" />
        <path d="M5 10.5c1.8.4 3.4 1.5 4.4 3.1" />
        <path d="M19 10.5c-1.8.4-3.4 1.5-4.4 3.1" />
        <path d="M8.5 20.5h7" />
      </svg>
    </span>
  );
}
