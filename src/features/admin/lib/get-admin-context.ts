import "server-only";

import { db } from "@/services/db";

export async function getAdminContext() {
  const stores = await db.listStores();
  const baseStore = stores[0];

  if (!baseStore) {
    return null;
  }

  const store = await db.getStoreById(baseStore.id);

  if (!store) {
    return null;
  }

  const orders = await db.listOrdersByStoreId({ storeId: store.id });

  return {
    store,
    orders,
  };
}
