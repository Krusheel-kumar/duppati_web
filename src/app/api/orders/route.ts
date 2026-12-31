import { NextRequest, NextResponse } from "next/server";
import { createOrder, listOrders } from "@/lib/orderRepo";
import { getSessionCustomer, updateCustomerAddress } from "@/lib/customerRepo";

export async function GET() {
  try {
    const sessionCustomer = await getSessionCustomer();
    if (!sessionCustomer) {
      return NextResponse.json({ orders: [] }, { status: 200 });
    }

    const all = await listOrders();
    const myOrders = all.filter(
      (o) =>
        o.customerId === sessionCustomer.id ||
        o.customer.phone === sessionCustomer.phone ||
        o.customer.email.toLowerCase() === sessionCustomer.email.toLowerCase()
    );

    return NextResponse.json({ orders: myOrders }, { status: 200 });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Failed to fetch customer orders" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionCustomer = await getSessionCustomer();
    if (!sessionCustomer) {
      return NextResponse.json(
        { error: "Please sign in or create an account to place an order." },
        { status: 401 }
      );
    }

    const body = await req.json();
    if (!Array.isArray(body?.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Order items are required" }, { status: 400 });
    }
    if (!body?.customer?.name || !body?.customer?.phone || !body?.customer?.pincode) {
      return NextResponse.json(
        { error: "Customer name, phone, and pincode are required" },
        { status: 400 }
      );
    }

    const order = await createOrder({
      items: body.items,
      couponCode: body.couponCode || null,
      customer: body.customer,
      paymentMethod: "COD",
      customerId: sessionCustomer.id,
    });

    // Persist shipping address to customer's profile for faster future checkouts
    await updateCustomerAddress(sessionCustomer.id, {
      address: body.customer.address || "",
      city: body.customer.city || "",
      state: body.customer.state || "",
      pincode: body.customer.pincode || "",
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Failed to place order" }, { status: 500 });
  }
}
