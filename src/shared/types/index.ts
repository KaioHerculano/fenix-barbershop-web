export interface PlatformProfile {
  readonly id: "customer" | "barber" | "owner";
  readonly badge: string;
  readonly title: string;
  readonly description: string;
}
