import type { DatabaseRepository } from "@/services/db/contracts";

function notImplemented(methodName: string): never {
  throw new Error(
    `Supabase repository method "${methodName}" is not wired yet. Use APP_MODE=demo for local development until the Supabase adapter is completed.`,
  );
}

export const supabaseRepository: DatabaseRepository = {
  async listStores() {
    return notImplemented("listStores");
  },
  async getStoreBySlug() {
    return notImplemented("getStoreBySlug");
  },
  async getStoreById() {
    return notImplemented("getStoreById");
  },
  async listProductsByStoreId() {
    return notImplemented("listProductsByStoreId");
  },
  async listPickupSlotsByStoreId() {
    return notImplemented("listPickupSlotsByStoreId");
  },
  async listOrdersByStoreId() {
    return notImplemented("listOrdersByStoreId");
  },
  async getOrderById() {
    return notImplemented("getOrderById");
  },
  async createOrder() {
    return notImplemented("createOrder");
  },
  async upsertPayment() {
    return notImplemented("upsertPayment");
  },
  async applyPaymentUpdate() {
    return notImplemented("applyPaymentUpdate");
  },
  async updateStore() {
    return notImplemented("updateStore");
  },
  async createProduct() {
    return notImplemented("createProduct");
  },
  async updateProduct() {
    return notImplemented("updateProduct");
  },
  async deleteProduct() {
    return notImplemented("deleteProduct");
  },
  async generatePickupSlots() {
    return notImplemented("generatePickupSlots");
  },
  async updateOrderStatus() {
    return notImplemented("updateOrderStatus");
  },
  async verifyPickup() {
    return notImplemented("verifyPickup");
  },
  async resetDemoData() {
    return notImplemented("resetDemoData");
  },
};
