import type { ReactNode } from "react";
import { SmoothScrollProvider } from "@/features/marketing/components/smooth-scroll-provider";

interface MarketingLayoutProps {
  readonly children: ReactNode;
}

export default function MarketingLayout({ children }: MarketingLayoutProps) {
  return <SmoothScrollProvider>{children}</SmoothScrollProvider>;
}
