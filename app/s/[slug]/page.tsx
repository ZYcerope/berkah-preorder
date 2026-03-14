import { notFound } from "next/navigation";

import { getStoreThemeById } from "@/features/admin/lib/store-theme-presets";
import { StoreMicrosite } from "@/features/store/components/store-microsite";
import { db } from "@/services/db";

type StorePageProps = {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    theme?: string;
  }>;
};

export default async function StorePage({
  params,
  searchParams,
}: StorePageProps) {
  const { slug } = await params;
  const { theme } = await searchParams;
  const store = await db.getStoreBySlug(slug);

  if (!store || !store.isActive) {
    notFound();
  }

  const themePreset = getStoreThemeById(theme);

  return (
    <main className="site-container py-8">
      <StoreMicrosite store={store} themePreset={themePreset} />
    </main>
  );
}
