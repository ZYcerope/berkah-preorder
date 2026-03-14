"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { Clock3, ReceiptText, ScanLine, TimerReset } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AdminDataTable } from "@/features/admin/components/admin-data-table";
import { OrderStatusBadge } from "@/features/admin/components/order-status-badge";
import { adminStatusLabels } from "@/lib/validation/admin";
import { formatCurrency, formatDateTime, formatSlotLabel } from "@/lib/utils";
import type { OrderAggregate } from "@/services/db/contracts";
import type { OrderStatus } from "@/services/db/types";

const statusOptions: Array<{ label: string; value: string }> = [
  { label: "Semua status", value: "ALL" },
  { label: "Belum bayar", value: "UNPAID" },
  { label: "Sudah dibayar", value: "PAID" },
  { label: "Siap diambil", value: "READY" },
  { label: "Sudah diambil", value: "PICKED_UP" },
  { label: "Dibatalkan", value: "CANCELED" },
];

const sortOptions = [
  { label: "Pickup terdekat", value: "pickup" },
  { label: "Order terbaru", value: "latest" },
  { label: "Total terbesar", value: "total" },
];

function matchesSearch(order: OrderAggregate, search: string) {
  if (!search) {
    return true;
  }

  const haystack = [
    order.customerName,
    order.customerWhatsapp,
    order.ticket?.code,
    order.slot?.date,
    order.slot?.startTime,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  return haystack.includes(search);
}

export function AdminOrdersExperience({
  orders,
}: {
  orders: OrderAggregate[];
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("pickup");
  const deferredSearch = useDeferredValue(search.trim().toLowerCase());

  const filteredOrders = useMemo(
    () =>
      [...orders]
        .filter((order) =>
          statusFilter === "ALL" ? true : order.status === statusFilter,
        )
        .filter((order) => matchesSearch(order, deferredSearch))
        .sort((left, right) => {
          if (sortBy === "latest") {
            return right.createdAt.localeCompare(left.createdAt);
          }

          if (sortBy === "total") {
            return right.totalCents - left.totalCents;
          }

          const leftSlot = left.slot
            ? `${left.slot.date}T${left.slot.startTime}`
            : left.createdAt;
          const rightSlot = right.slot
            ? `${right.slot.date}T${right.slot.startTime}`
            : right.createdAt;

          return leftSlot.localeCompare(rightSlot);
        }),
    [deferredSearch, orders, sortBy, statusFilter],
  );

  const rushGroups = Object.values(
    filteredOrders.reduce<
      Record<
        string,
        {
          label: string;
          orders: OrderAggregate[];
        }
      >
    >((groups, order) => {
      const label = order.slot
        ? formatSlotLabel(
            order.slot.date,
            order.slot.startTime,
            order.slot.endTime,
          )
        : "Tanpa slot";

      if (!groups[label]) {
        groups[label] = {
          label,
          orders: [],
        };
      }

      groups[label]?.orders.push(order);
      return groups;
    }, {}),
  );

  const readyCount = orders.filter((order) => order.status === "READY").length;
  const paidCount = orders.filter((order) => order.status === "PAID").length;
  const unpaidCount = orders.filter(
    (order) => order.status === "UNPAID",
  ).length;
  const pickedUpCount = orders.filter(
    (order) => order.status === "PICKED_UP",
  ).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Perlu disiapkan",
            value: paidCount,
            description: "Order sudah lunas dan menunggu diproses.",
            icon: ReceiptText,
          },
          {
            label: "Siap pickup",
            value: readyCount,
            description: "Antrean yang bisa langsung masuk ke scanner pickup.",
            icon: Clock3,
          },
          {
            label: "Belum dibayar",
            value: unpaidCount,
            description: "Cocok dipantau untuk follow-up buyer.",
            icon: TimerReset,
          },
          {
            label: "Sudah diambil",
            value: pickedUpCount,
            description: "Tiket yang sudah tervalidasi dan selesai.",
            icon: ScanLine,
          },
        ].map((item) => (
          <div key={item.label} className="metric-card">
            <span className="bg-primary/10 text-primary inline-flex size-11 items-center justify-center rounded-2xl">
              <item.icon className="size-5" aria-hidden="true" />
            </span>
            <p className="text-foreground mt-4 text-sm font-semibold">
              {item.label}
            </p>
            <p className="font-display text-foreground mt-2 text-4xl font-semibold tracking-[-0.04em]">
              {item.value}
            </p>
            <p className="text-muted-foreground mt-2 text-sm leading-6">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="table" className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <Badge variant="accent" className="w-fit">
              Operasional order
            </Badge>
            <div className="space-y-1">
              <h2 className="font-display text-foreground text-3xl font-semibold tracking-[-0.04em]">
                Triage order dengan mode detail atau Rush Mode.
              </h2>
              <p className="text-muted-foreground max-w-2xl text-sm leading-7">
                Gunakan mode normal untuk pencarian dan inspeksi detail. Pindah
                ke Rush Mode saat jam pickup mulai padat agar seller membaca
                antrean per slot dengan lebih cepat.
              </p>
            </div>
          </div>
          <TabsList>
            <TabsTrigger value="table">Mode normal</TabsTrigger>
            <TabsTrigger value="rush">Rush Mode</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="table">
          <AdminDataTable
            title="Daftar order"
            description="Pencarian cepat berdasarkan nama buyer, WhatsApp, kode pickup, atau jadwal slot."
            countLabel={`${filteredOrders.length} order tampil`}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Cari buyer, WA, kode tiket, atau slot"
            filterValue={statusFilter}
            onFilterChange={setStatusFilter}
            filterOptions={statusOptions}
            sortValue={sortBy}
            onSortChange={setSortBy}
            sortOptions={sortOptions}
          >
            {!filteredOrders.length ? (
              <div className="surface-muted text-muted-foreground rounded-[1.5rem] p-6 text-sm">
                Belum ada order yang cocok dengan filter ini.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pelanggan</TableHead>
                    <TableHead>Slot</TableHead>
                    <TableHead>Pembayaran</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead className="text-right">Detail</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="font-medium">{order.customerName}</p>
                          <p className="text-muted-foreground text-sm">
                            {order.customerWhatsapp}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            Masuk {formatDateTime(order.createdAt)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {order.slot ? (
                          <div className="space-y-1">
                            <p className="font-medium">
                              {formatSlotLabel(
                                order.slot.date,
                                order.slot.startTime,
                                order.slot.endTime,
                              )}
                            </p>
                            <p className="text-muted-foreground text-xs">
                              Kapasitas {order.slot.reservedCount}/
                              {order.slot.capacity}
                            </p>
                          </div>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge variant="outline">
                            {order.payment?.status || "Belum dibuat"}
                          </Badge>
                          {order.ticket ? (
                            <p className="text-muted-foreground text-xs">
                              {order.ticket.code}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell>
                        <OrderStatusBadge status={order.status} />
                      </TableCell>
                      <TableCell>{formatCurrency(order.totalCents)}</TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/admin/orders/${order.id}`}>
                              Lihat detail
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </AdminDataTable>
        </TabsContent>

        <TabsContent value="rush" className="space-y-4">
          {!rushGroups.length ? (
            <div className="surface-muted text-muted-foreground rounded-[1.5rem] p-6 text-sm">
              Tidak ada order untuk ditampilkan di Rush Mode.
            </div>
          ) : (
            rushGroups.map((group) => (
              <div
                key={group.label}
                className="surface-card rounded-[1.75rem] p-5"
              >
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-display text-foreground text-xl font-semibold tracking-[-0.03em]">
                      {group.label}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {group.orders.length} order dalam kelompok ini
                    </p>
                  </div>
                  <Badge variant="accent">Fokus operasional</Badge>
                </div>

                <div className="grid gap-3">
                  {group.orders.map((order) => (
                    <div
                      key={order.id}
                      className="surface-muted flex flex-col gap-4 rounded-[1.35rem] p-4 md:flex-row md:items-center md:justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-foreground font-semibold">
                            {order.customerName}
                          </p>
                          <OrderStatusBadge status={order.status} />
                        </div>
                        <p className="text-muted-foreground text-sm">
                          {order.customerWhatsapp}
                        </p>
                        <p className="text-muted-foreground text-sm">
                          {order.items
                            .map(
                              (item) =>
                                `${item.quantity}x ${item.nameSnapshot}`,
                            )
                            .join(", ")}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">
                          {adminStatusLabels[order.status as OrderStatus]}
                        </Badge>
                        <Badge variant="outline">
                          {order.payment?.status || "Belum dibuat"}
                        </Badge>
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/admin/orders/${order.id}`}>Buka</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
