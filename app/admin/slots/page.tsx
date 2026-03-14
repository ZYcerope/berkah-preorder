import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SlotGeneratorForm } from "@/features/admin/components/slot-generator-form";
import { getAdminContext } from "@/features/admin/lib/get-admin-context";
import { formatDateLabel, formatSlotLabel } from "@/lib/utils";

export default async function AdminSlotsPage() {
  const context = await getAdminContext();

  if (!context) {
    return (
      <Card className="border-border/70 bg-white/90">
        <CardHeader>
          <CardTitle>Store belum tersedia</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          Seed data belum tersedia untuk halaman slot.
        </CardContent>
      </Card>
    );
  }

  const groupedSlots = Object.values(
    context.store.pickupSlots.reduce<
      Record<
        string,
        {
          date: string;
          slots: typeof context.store.pickupSlots;
        }
      >
    >((groups, slot) => {
      if (!groups[slot.date]) {
        groups[slot.date] = {
          date: slot.date,
          slots: [],
        };
      }

      groups[slot.date]?.slots.push(slot);
      return groups;
    }, {}),
  );

  const firstDate = context.store.pickupSlots[0]?.date ?? "";
  const lastDate =
    context.store.pickupSlots[context.store.pickupSlots.length - 1]?.date ??
    firstDate;

  return (
    <div className="space-y-6">
      <SlotGeneratorForm
        storeId={context.store.id}
        defaultStartDate={firstDate}
        defaultEndDate={lastDate}
      />

      <div className="grid gap-6 xl:grid-cols-2">
        {groupedSlots.length ? (
          groupedSlots.map((group) => (
            <Card key={group.date} className="border-border/70 bg-white/90">
              <CardHeader>
                <CardTitle>{formatDateLabel(group.date)}</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                {group.slots.map((slot) => (
                  <div
                    key={slot.id}
                    className="border-border/70 bg-secondary/35 flex items-center justify-between gap-4 rounded-[1.25rem] border px-4 py-3"
                  >
                    <div>
                      <p className="font-medium">
                        {formatSlotLabel(
                          slot.date,
                          slot.startTime,
                          slot.endTime,
                        )}
                      </p>
                      <p className="text-muted-foreground text-sm">
                        {slot.reservedCount}/{slot.capacity} reservasi
                      </p>
                    </div>
                    <Badge>{slot.status}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="border-border/70 bg-white/90 xl:col-span-2">
            <CardContent className="p-6 text-sm">
              Belum ada slot pickup. Gunakan generator di atas untuk membuat
              jadwal pickup buyer.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
