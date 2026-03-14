import { notFound } from "next/navigation";

import { Card, CardContent } from "@/components/ui/card";
import { CheckoutExperience } from "@/features/checkout/components/checkout-experience";
import { db } from "@/services/db";

type CheckoutPageProps = {
  searchParams: Promise<{
    store?: string | string[];
  }>;
};

function unwrapQueryValue(value?: string | string[]) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export default async function CheckoutPage({
  searchParams,
}: CheckoutPageProps) {
  const params = await searchParams;
  const requestedSlug = unwrapQueryValue(params.store);
  const storeSlug =
    requestedSlug ||
    (await db.listStores()).find((store) => store.isActive)?.slug;

  if (!storeSlug) {
    return (
      <main className="site-container py-8">
        <Card>
          <CardContent className="text-muted-foreground p-6 text-sm">
            Belum ada store aktif untuk checkout.
          </CardContent>
        </Card>
      </main>
    );
  }

  const store = await db.getStoreBySlug(storeSlug);

  if (!store) {
    notFound();
  }

  return (
    <main className="site-container py-8">
      <div className="mb-6 space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Checkout</h1>
        <p className="text-muted-foreground text-sm leading-7">
          Pastikan slot pickup dan detail pembeli sudah benar sebelum membuat
          order.
        </p>
      </div>
      <CheckoutExperience store={store} />
    </main>
  );
}
