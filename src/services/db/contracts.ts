import type {
  CreateOrderInput,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
  PaymentStatus,
  PickupSlot,
  PickupTicket,
  Product,
  Store,
} from "@/services/db/types";

export type StoreAggregate = Store & {
  products: Product[];
  pickupSlots: PickupSlot[];
};

export type OrderAggregate = Order & {
  items: OrderItem[];
  payment: Payment | null;
  ticket: PickupTicket | null;
  slot: PickupSlot | null;
  store: Store | null;
};

export type ListOrdersOptions = {
  storeId: string;
  status?: OrderStatus;
};

export type UpsertPaymentInput = {
  orderId: string;
  provider: string;
  providerPaymentId: string;
  paymentUrl: string;
  status: PaymentStatus;
  rawPayload: Record<string, unknown> | null;
};

export type ApplyPaymentUpdateInput = {
  orderId?: string;
  providerPaymentId?: string;
  status: PaymentStatus;
  amountCents?: number | null;
  rawPayload: Record<string, unknown> | null;
};

export type UpdateStoreInput = {
  storeId: string;
  name: string;
  slug: string;
  description: string;
  address: string;
  pickupInstructions: string;
  whatsapp: string;
  bannerUrl?: string | null;
  isActive: boolean;
};

export type CreateProductInput = {
  storeId: string;
  name: string;
  priceCents: number;
  description: string;
  imageUrl?: string | null;
  dailyQuota: number;
  isActive: boolean;
};

export type UpdateProductInput = CreateProductInput & {
  productId: string;
};

export type GeneratePickupSlotsInput = {
  storeId: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  intervalMinutes: number;
  capacity: number;
};

export type UpdateOrderStatusInput = {
  orderId: string;
  status: Extract<OrderStatus, "READY" | "PICKED_UP" | "CANCELED">;
};

export type VerifyPickupInput = {
  code?: string;
  qrPayload?: string;
};

export type VerifyPickupResult = {
  order: OrderAggregate;
  alreadyUsed: boolean;
  matchedBy: "code" | "qrPayload";
};

export interface DatabaseRepository {
  listStores(): Promise<Store[]>;
  getStoreBySlug(slug: string): Promise<StoreAggregate | null>;
  getStoreById(storeId: string): Promise<StoreAggregate | null>;
  listProductsByStoreId(storeId: string): Promise<Product[]>;
  listPickupSlotsByStoreId(
    storeId: string,
    date?: string,
  ): Promise<PickupSlot[]>;
  listOrdersByStoreId(options: ListOrdersOptions): Promise<OrderAggregate[]>;
  getOrderById(orderId: string): Promise<OrderAggregate | null>;
  createOrder(input: CreateOrderInput): Promise<OrderAggregate>;
  upsertPayment(input: UpsertPaymentInput): Promise<OrderAggregate>;
  applyPaymentUpdate(
    input: ApplyPaymentUpdateInput,
  ): Promise<OrderAggregate | null>;
  updateStore(input: UpdateStoreInput): Promise<StoreAggregate>;
  createProduct(input: CreateProductInput): Promise<Product>;
  updateProduct(input: UpdateProductInput): Promise<Product>;
  deleteProduct(productId: string): Promise<Product>;
  generatePickupSlots(input: GeneratePickupSlotsInput): Promise<PickupSlot[]>;
  updateOrderStatus(input: UpdateOrderStatusInput): Promise<OrderAggregate>;
  verifyPickup(input: VerifyPickupInput): Promise<VerifyPickupResult>;
  resetDemoData(baseDate?: Date): Promise<void>;
}
