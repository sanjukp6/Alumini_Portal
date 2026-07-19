import { Badge } from "@/components/ui/badge";
import type { ReferralStatus } from "@/lib/types";

const statusConfig: Record<
  ReferralStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  pending: { label: "Pending", variant: "outline" },
  approved: { label: "Approved", variant: "default" },
  rejected: { label: "Declined", variant: "destructive" },
  hired: { label: "Hired", variant: "default" },
};

export function ReferralStatusBadge({ status }: { status: ReferralStatus }) {
  const config = statusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
