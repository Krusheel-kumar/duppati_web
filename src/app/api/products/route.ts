import { NextRequest, NextResponse } from "next/server";
import { listProducts } from "@/lib/productRepo";

export async function GET(req: NextRequest) {
  try {
    const includeInactive = req.nextUrl.searchParams.get("includeInactive") === "true";
    const products = await listProducts(includeInactive);
    return NextResponse.json({ products }, { status: 200 });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}
