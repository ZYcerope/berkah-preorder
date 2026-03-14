import type { CSSProperties } from "react";

export type StoreThemePreset = {
  id: string;
  name: string;
  description: string;
  eyebrow: string;
  primary: string;
  primaryStrong: string;
  accent: string;
  glow: string;
  surface: string;
};

export const storeThemePresets: StoreThemePreset[] = [
  {
    id: "emerald-dawn",
    name: "Emerald Dawn",
    description:
      "Hijau dalam dengan aksen keemasan hangat untuk storefront yang terasa premium dan tenang.",
    eyebrow: "Default premium",
    primary: "#0f5346",
    primaryStrong: "#0b3b33",
    accent: "#d4aa45",
    glow: "rgba(219,191,103,0.24)",
    surface: "rgba(255, 249, 237, 0.72)",
  },
  {
    id: "ivory-sand",
    name: "Ivory Sand",
    description:
      "Palet yang lebih ringan untuk toko keluarga, hampers, dan menu bundling buka puasa.",
    eyebrow: "Warm hospitality",
    primary: "#7f6540",
    primaryStrong: "#55432b",
    accent: "#c8942a",
    glow: "rgba(240,212,145,0.22)",
    surface: "rgba(255, 245, 228, 0.82)",
  },
  {
    id: "night-market",
    name: "Night Market",
    description:
      "Nuansa malam Ramadhan yang tetap elegan untuk brand yang ingin terlihat lebih dramatis.",
    eyebrow: "Evening glow",
    primary: "#16433f",
    primaryStrong: "#102d2b",
    accent: "#f09d3f",
    glow: "rgba(240,157,63,0.22)",
    surface: "rgba(242, 247, 246, 0.7)",
  },
];

export function getStoreThemeById(themeId?: string | null) {
  if (!themeId) {
    return storeThemePresets[0];
  }

  return (
    storeThemePresets.find((preset) => preset.id === themeId) ??
    storeThemePresets[0]
  );
}

export function getStoreThemeStyle(theme: StoreThemePreset): CSSProperties {
  return {
    ["--store-theme-primary" as string]: theme.primary,
    ["--store-theme-primary-strong" as string]: theme.primaryStrong,
    ["--store-theme-accent" as string]: theme.accent,
    ["--store-theme-glow" as string]: theme.glow,
    ["--store-theme-surface" as string]: theme.surface,
  };
}
