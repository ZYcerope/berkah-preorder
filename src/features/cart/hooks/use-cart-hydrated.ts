"use client";

import { useSyncExternalStore } from "react";

import { useCartStore } from "@/features/cart/store/cart-store";

function subscribe(onStoreChange: () => void) {
  const unsubscribeHydrate = useCartStore.persist.onHydrate(onStoreChange);
  const unsubscribeFinish =
    useCartStore.persist.onFinishHydration(onStoreChange);

  return () => {
    unsubscribeHydrate();
    unsubscribeFinish();
  };
}

function getSnapshot() {
  return useCartStore.persist.hasHydrated();
}

export function useCartHydrated() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
