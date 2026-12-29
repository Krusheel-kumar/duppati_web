import fs from "fs/promises";
import path from "path";
import { listProducts, updateProduct } from "@/lib/productRepo";

export type OrderStatus =
  | "NEW"
  | "ACCEPTED"
  | "PACKED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderItemRecord {
  productId: string;
  name: string;
  image: string;
  variant: string;
  quantity: number;
  unitPrice: number;
}

export interface CustomerAddressRecord {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderRecord {
  id: string;
  customerId?: string;
  status: OrderStatus;
  paymentMethod: string;
  paymentStatus: "PAID" | "COD_PENDING";
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode?: string | null;
  customer: CustomerAddressRecord;
  items: OrderItemRecord[];
  awbCode?: string;
  courierName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const DATA_DIR = process.env.VERCEL
  ? path.join("/tmp", "duppati_data")
  : path.join(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

async function readOrdersFile(): Promise<OrderRecord[]> {
  try {
    const raw = await fs.readFile(ORDERS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as OrderRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeOrdersFile(orders: OrderRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), "utf-8");
}

export async function listOrders(): Promise<OrderRecord[]> {
  const orders = await readOrdersFile();
  return orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createOrder(input: {
  customerId?: string;
  items: OrderItemRecord[];
  customer: CustomerAddressRecord;
  paymentMethod: string;
  subtotal?: number;
  discount?: number;
  shippingFee?: number;
  total?: number;
  couponCode?: string | null;
}): Promise<OrderRecord> {
  const orders = await readOrdersFile();
  const catalog = await listProducts(true);

  // Recompute item prices from catalog when available
  let computedSubtotal = 0;
  const verifiedItems: OrderItemRecord[] = [];

  for (const item of input.items) {
    const match = catalog.find((p) => p.id === item.productId);
    const unitPrice = match ? match.price : Math.max(1, Number(item.unitPrice) || 0);
    const qty = Math.max(1, Math.round(Number(item.quantity) || 1));
    computedSubtotal += unitPrice * qty;

    verifiedItems.push({
      productId: item.productId,
      name: match ? match.name : item.name,
      image: match ? match.images[0] : item.image,
      variant: item.variant || "Standard",
      quantity: qty,
      unitPrice,
    });

    // Deduct stock on real catalog item
    if (match) {
      const nextStock = Math.max(0, (match.stockQty ?? 15) - qty);
      await updateProduct(match.id, {
        stockQty: nextStock,
        inStock: nextStock > 0,
      });
    }
  }

  const discount = Math.max(0, Math.round(Number(input.discount) || 0));
  const shippingFee =
    input.shippingFee !== undefined
      ? Math.max(0, Math.round(Number(input.shippingFee)))
      : computedSubtotal >= 1999
      ? 0
      : 99;
  const total = Math.max(0, computedSubtotal - discount + shippingFee);

  const now = new Date().toISOString();
  const orderNumber = 100101 + orders.length;
  const isCod = input.paymentMethod.toUpperCase() === "COD";

  const order: OrderRecord = {
    id: `DUP-${orderNumber}`,
    customerId: input.customerId,
    status: "NEW",
    paymentMethod: input.paymentMethod.toUpperCase(),
    paymentStatus: isCod ? "COD_PENDING" : "PAID",
    subtotal: computedSubtotal,
    discount,
    shippingFee,
    total,
    couponCode: input.couponCode || null,
    customer: input.customer,
    items: verifiedItems,
    createdAt: now,
    updatedAt: now,
  };

  await writeOrdersFile([order, ...orders]);
  return order;
}

export async function updateOrderStatus(
  id: string,
  patch: {
    status: OrderStatus;
    awbCode?: string;
    courierName?: string;
    notes?: string;
  }
): Promise<OrderRecord | null> {
  const orders = await readOrdersFile();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;

  const current = orders[idx];

  // Restore stock if cancelling an active order
  if (patch.status === "CANCELLED" && current.status !== "CANCELLED") {
    const catalog = await listProducts(true);
    for (const item of current.items) {
      const match = catalog.find((p) => p.id === item.productId);
      if (match) {
        const restored = (match.stockQty ?? 0) + item.quantity;
        await updateProduct(match.id, {
          stockQty: restored,
          inStock: restored > 0,
        });
      }
    }
  }

  const awbCode =
    patch.awbCode ||
    (patch.status === "SHIPPED" && !current.awbCode
      ? `SR${Math.floor(100000000 + Math.random() * 900000000)}`
      : current.awbCode);

  const updated: OrderRecord = {
    ...current,
    status: patch.status,
    awbCode,
    courierName:
      patch.courierName ||
      (patch.status === "SHIPPED" ? current.courierName || "Shiprocket Express" : current.courierName),
    notes: patch.notes ?? current.notes,
    updatedAt: new Date().toISOString(),
  };

  orders[idx] = updated;
  await writeOrdersFile(orders);
  return updated;
}
