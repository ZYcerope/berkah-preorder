import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
  day: "numeric",
  month: "short",
});

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function formatCurrency(amountInCents: number) {
  return idrFormatter.format(amountInCents / 100).replace(/\u00A0/g, " ");
}

export function formatDateLabel(isoDate: string) {
  return shortDateFormatter.format(new Date(`${isoDate}T00:00:00`));
}

export function formatDateTime(isoDateTime: string) {
  return dateTimeFormatter.format(new Date(isoDateTime));
}

export function formatTimeLabel(time: string) {
  return time.replace(":", ".");
}

export function formatSlotLabel(
  date: string,
  startTime: string,
  endTime?: string | null,
) {
  const timeLabel = endTime
    ? `${formatTimeLabel(startTime)} - ${formatTimeLabel(endTime)}`
    : formatTimeLabel(startTime);

  return `${formatDateLabel(date)} | ${timeLabel}`;
}

export function createInitials(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((segment) => segment[0]?.toUpperCase() ?? "")
    .join("");
}
