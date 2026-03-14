"use client";

import Link from "next/link";
import { Bell, Dot } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { AdminNotification } from "@/features/admin/lib/notifications";

function severityToVariant(severity: AdminNotification["severity"]) {
  if (severity === "warning") {
    return "warning";
  }

  if (severity === "success") {
    return "success";
  }

  return "outline";
}

export function AdminNotificationMenu({
  notifications,
}: {
  notifications: AdminNotification[];
}) {
  const unreadCount = notifications.filter(
    (item) => item.severity === "warning",
  ).length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="relative"
        >
          <Bell className="size-4" aria-hidden="true" />
          {unreadCount > 0 ? (
            <span className="bg-accent text-accent-foreground absolute -top-1 -right-1 inline-flex min-w-5 items-center justify-center rounded-full px-1 text-[0.62rem] font-semibold">
              {unreadCount}
            </span>
          ) : null}
          <span className="sr-only">Buka notification center</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-[22rem] rounded-[1.35rem] p-2"
      >
        <DropdownMenuLabel className="flex items-center justify-between gap-3">
          <span>Notification center</span>
          <Badge variant="outline">{notifications.length} item</Badge>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {notifications.slice(0, 4).map((notification) => (
          <DropdownMenuItem
            key={notification.id}
            asChild
            className="rounded-[1rem] p-0"
          >
            <Link
              href={notification.href}
              className="flex flex-col items-start gap-2 px-3 py-3"
            >
              <div className="flex w-full items-center justify-between gap-3">
                <span className="text-sm font-semibold">
                  {notification.title}
                </span>
                <Badge variant={severityToVariant(notification.severity)}>
                  {notification.timeLabel}
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm leading-6">
                {notification.description}
              </p>
            </Link>
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild className="rounded-[1rem]">
          <Link href="/admin/notifications" className="font-semibold">
            <Dot className="size-4" aria-hidden="true" />
            Buka semua notifikasi
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
