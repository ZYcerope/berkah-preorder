import type { OrderStatus } from "@/services/db/types";
import { Badge } from "@/components/ui/badge";
import { adminStatusLabels } from "@/lib/validation/admin";

const statusClasses: Record<OrderStatus, string> = {
  UNPAID: "border-secondary/60 bg-secondary/90 text-secondary-foreground",
  PAID: "border-primary/12 bg-primary/10 text-primary",
  READY: "border-accent/20 bg-accent/16 text-accent-foreground",
  PICKED_UP: "border-success/18 bg-success/10 text-success",
  CANCELED: "border-destructive/20 bg-destructive/10 text-destructive",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge className={statusClasses[status]}>{adminStatusLabels[status]}</Badge>
  );
}
