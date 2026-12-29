import { NextRequest, NextResponse } from "next/server";
import { createProduct, listProducts } from "@/lib/productRepo";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const products = await listProducts(true);
    return NextResponse.json({ products }, { status: 200 });
  } catch (err) {
    console.error("GET /api/admin/products error:", err);
    return NextResponse.json({ error: "Failed to load admin products" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (!body?.name || !body?.storeCategory || body?.price === undefined) {
      return NextResponse.json(
        { error: "name, storeCategory, and price are required" },
        { status: 400 }
      );
    }

    const created = await createProduct(body);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/products error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
