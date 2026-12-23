import type { LucideIcon, LucideProps } from "lucide-react";

export const ICON_STROKE_WIDTH = 1.5 as const;

interface EditorialIconProps extends Omit<LucideProps, "strokeWidth"> {
  readonly icon: LucideIcon;
  readonly strokeWidth?: number;
}

export function EditorialIcon({
  icon: Icon,
  strokeWidth = ICON_STROKE_WIDTH,
  ...props
}: EditorialIconProps) {
  return <Icon strokeWidth={strokeWidth} {...props} />;
}
