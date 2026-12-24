import { cn } from "@/shared/lib/cn";

interface BrandMarkProps {
  readonly className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "text-muted-foreground group-hover:text-foreground inline-flex size-6 items-center justify-center transition-colors",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-6">
        <path
          d="M17.2 2.4c-3.9 2.2-6.8 5.4-8.8 9.2-.3.6.3 1.2.9.9 2.7-1.4 5.3-3.8 7.5-7 .5-.7.9-1.9.4-3.1Z"
          fillOpacity="0.92"
        />
        <path
          d="M16.4 8.2c-3.1 1.7-5.5 4.2-7.2 7.4-.3.5.3 1.1.8.8 2.2-1.1 4.4-3.1 6.1-5.8.4-.7.7-1.5.3-2.4Z"
          fillOpacity="0.72"
        />
        <path
          d="M15.2 13.8c-2.2 1.2-4 3-5.3 5.4-.2.4.2.9.7.7 1.6-.8 3.2-2.3 4.4-4.2.3-.5.5-1.2.2-1.9Z"
          fillOpacity="0.52"
        />
      </svg>
    </span>
  );
}
