import "dotenv/config";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import multer from "multer";
import Razorpay from "razorpay";
import { v2 as cloudinary } from "cloudinary";
import { ensureDbReady, hasDatabase } from "./db.js";
import {
  UPLOADS_DIR,
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  registerCustomer,
  loginCustomer,
  getCustomerById,
  findCustomerByPhone,
  createOtpCustomer,
  updateCustomerAddress,
  computeOrderTotals,
  findOrderByRazorpayPaymentId,
  listOrders,
  createOrder,
  updateOrderStatus,
} from "./store.js";

const app = express();
const PORT = Number(process.env.PORT || 4000);
const IS_PROD = process.env.NODE_ENV === "production";

const SESSION_COOKIE = "duppati_session";
const ADMIN_COOKIE = "duppati_admin_session";
const SESSION_SECRET = process.env.SESSION_SECRET || "duppati-local-dev-secret-key";
const ADMIN_SECRET = process.env.ADMIN_SESSION_SECRET || "duppati-admin-local-secret";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@duppati.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Duppati@2026";

const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || "http://localhost:3000,https://www.duppati.in")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

if (IS_PROD && (!process.env.SESSION_SECRET || !process.env.ADMIN_SESSION_SECRET)) {
  console.warn("[SECURITY] Using fallback SESSION_SECRET or ADMIN_SESSION_SECRET in production!");
}

// Lightweight in-memory rate limiter for auth/OTP endpoints
const rateBuckets = new Map();
function rateLimit({ windowMs, max, keyPrefix }) {
  return (req, res, next) => {
    const ip =
      String(req.headers["x-forwarded-for"] || req.ip || "unknown")
        .split(",")[0]
        .trim();
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const entry = rateBuckets.get(key);
    if (!entry || entry.resetAt <= now) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({ error: "Too many requests. Please try again shortly." });
    }
    return next();
  };
}

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, keyPrefix: "auth" });
const otpLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 15, keyPrefix: "otp" });
const adminLoginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 8, keyPrefix: "admin-login" });

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(
  cors({
    origin(origin, cb) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
      return cb(new Error("CORS blocked"));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
app.use("/uploads", express.static(UPLOADS_DIR));

// ---------- Token Helpers ----------
function signToken(payload, secret) {
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token, secret) {
  if (!token || typeof token !== "string") return null;
  const idx = token.lastIndexOf(".");
  if (idx === -1) return null;
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  if (sig.length !== expected.length) return null;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) ? payload : null;
}

function cookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    sameSite: IS_PROD ? "none" : "lax",
    secure: IS_PROD,
    path: "/",
    maxAge: maxAgeMs,
  };
}

function getBearer(req) {
  const auth = req.headers.authorization || "";
  return auth.startsWith("Bearer ") ? auth.slice(7).trim() : null;
}

async function getSessionCustomer(req) {
  const token = req.cookies?.[SESSION_COOKIE] || getBearer(req);
  const customerId = verifyToken(token, SESSION_SECRET);
  if (!customerId) return null;
  return getCustomerById(customerId);
}

function safeEqualStrings(a, b) {
  const hashA = crypto.createHash("sha256").update(String(a)).digest();
  const hashB = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function isAdmin(req) {
  const token = req.cookies?.[ADMIN_COOKIE] || getBearer(req);
  const payload = verifyToken(token, ADMIN_SECRET);
  if (!payload || !payload.startsWith("admin:")) return false;
  const parts = payload.split(":");
  const exp = Number(parts[parts.length - 1]);
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  return true;
}

function requireAdmin(req, res, next) {
  if (!isAdmin(req)) return res.status(401).json({ error: "Unauthorized" });
  return next();
}

function normalizeWhatsAppPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.length === 10 ? `91${digits}` : digits;
}

async function notifyOwnerWhatsApp(order) {
  const ownerPhone = normalizeWhatsAppPhone(process.env.OWNER_WHATSAPP_NUMBER);
  const webhookUrl = (process.env.WHATSAPP_ALERT_WEBHOOK_URL || "").trim();
  const msg91AuthKey = (process.env.MSG91_AUTH_KEY || "").trim();
  const msg91Integrated = (process.env.MSG91_WHATSAPP_INTEGRATED_NUMBER || "").trim();
  const msg91Template = (process.env.MSG91_WHATSAPP_TEMPLATE_NAME || "website_order_alert").trim();
  const msg91Namespace = (process.env.MSG91_WHATSAPP_NAMESPACE || "").trim();

  if (!ownerPhone && !webhookUrl) return;

  const itemsSummary = (order.items || [])
    .map((i) => `${i.quantity}x ${i.name}${i.variant ? ` (${i.variant})` : ""}`)
    .join(", ")
    .slice(0, 240);
  const customerLabel = `${order.customer?.name || "Customer"} (+91 ${order.customer?.phone || ""})`;
  const paymentLabel = `₹${Number(order.total || 0).toLocaleString("en-IN")} (${order.paymentStatus || order.paymentMethod})`;
  const locationLabel = `${order.customer?.city || ""}, ${order.customer?.pincode || ""}`.replace(/^,\s*/, "");
  const formattedMessage =
    `New DUPPATI Order ${order.id}\n` +
    `Customer: ${customerLabel}\n` +
    `Items: ${itemsSummary}\n` +
    `Amount: ${paymentLabel}\n` +
    `Location: ${locationLabel}\n` +
    `Review & Accept: https://www.duppati.in/admin`;

  // 1. Optional Webhook (Interakt / Wati / AiSensy / Zapier / Make)
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "order.confirmed",
          orderId: order.id,
          ownerPhone,
          customerName: order.customer?.name || "",
          customerPhone: order.customer?.phone || "",
          itemsSummary,
          total: order.total,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          city: order.customer?.city || "",
          pincode: order.customer?.pincode || "",
          adminUrl: "https://www.duppati.in/admin",
          formattedMessage,
        }),
      });
    } catch (err) {
      console.error("WhatsApp webhook alert error:", err);
    }
  }

  // 2. MSG91 WhatsApp Template API
  if (ownerPhone && msg91AuthKey && msg91Integrated && msg91Template) {
    try {
      const payload = {
        integrated_number: msg91Integrated,
        content_type: "template",
        payload: {
          messaging_product: "whatsapp",
          type: "template",
          template: {
            name: msg91Template,
            language: { code: "en", policy: "deterministic" },
            ...(msg91Namespace ? { namespace: msg91Namespace } : {}),
            to_and_components: [
              {
                to: [ownerPhone],
                components: {
                  body_1: { type: "text", value: order.id },
                  body_2: { type: "text", value: customerLabel },
                  body_3: { type: "text", value: itemsSummary || "Order items" },
                  body_4: { type: "text", value: paymentLabel },
                  body_5: { type: "text", value: locationLabel || "India" },
                },
              },
            ],
          },
        },
      };

      const resp = await fetch(
        "https://api.msg91.com/api/v5/whatsapp/whatsapp-outbound-message/bulk/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authkey: msg91AuthKey,
          },
          body: JSON.stringify(payload),
        }
      );
      if (!resp.ok) {
        const errText = await resp.text();
        console.error("MSG91 WhatsApp alert failed:", resp.status, errText);
        return { ok: false, status: resp.status, error: errText };
      }
      const okJson = await resp.json().catch(() => ({}));
      return { ok: true, response: okJson };
    } catch (err) {
      console.error("MSG91 WhatsApp alert error:", err);
      return { ok: false, error: err?.message || "Network error" };
    }
  }
  return { ok: false, error: "WhatsApp env vars not configured" };
}

// ---------- Health ----------
app.get("/health", async (_req, res) => {
  if (hasDatabase) {
    try {
      await ensureDbReady();
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }
  return res.json({
    ok: true,
    service: "duppati-backend",
    database: hasDatabase ? "neon-postgres" : "local-json",
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    cloudinaryConfigured: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    ),
    whatsappAlertConfigured: Boolean(
      (process.env.WHATSAPP_ALERT_WEBHOOK_URL || "").trim() ||
        ((process.env.OWNER_WHATSAPP_NUMBER || "").trim() &&
          (process.env.MSG91_AUTH_KEY || "").trim() &&
          (process.env.MSG91_WHATSAPP_INTEGRATED_NUMBER || "").trim())
    ),
  });
});

// ---------- Public Categories & Products ----------
app.get("/api/categories", async (req, res) => {
  const includeInactive = req.query.includeInactive === "true";
  const categories = await listCategories(includeInactive);
  res.json({ categories });
});

app.get("/api/products", async (req, res) => {
  const includeInactive = req.query.includeInactive === "true";
  const products = await listProducts(includeInactive);
  res.json({ products });
});

app.get("/api/products/:id", async (req, res) => {
  const product = await getProductById(req.params.id);
  if (!product) return res.status(404).json({ error: "Not found" });
  return res.json({ product });
});

// ---------- Customer Auth (OTP + Legacy Email/Password) ----------
const DEMO_OTP = process.env.DEMO_OTP || "123456";
const ALLOW_DEMO_OTP = !IS_PROD || process.env.ALLOW_DEMO_OTP === "true";
const otpStore = new Map();

app.post("/api/auth/send-otp", otpLimiter, async (req, res) => {
  const cleanPhone = String(req.body?.phone || "").replace(/\D/g, "").slice(-10);
  if (cleanPhone.length !== 10) {
    return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
  }

  const existing = await findCustomerByPhone(cleanPhone);
  if (ALLOW_DEMO_OTP) {
    otpStore.set(cleanPhone, {
      otp: DEMO_OTP,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });
  }

  return res.json({
    ok: true,
    exists: Boolean(existing),
    ...(ALLOW_DEMO_OTP
      ? { demoOtp: DEMO_OTP, message: `Demo OTP generated: ${DEMO_OTP}` }
      : { message: "OTP initiated." }),
  });
});

app.post("/api/auth/verify-otp", otpLimiter, async (req, res) => {
  const { phone, otp, msg91AccessToken, name, email } = req.body || {};
  const cleanPhone = String(phone || "").replace(/\D/g, "").slice(-10);
  const cleanOtp = String(otp || "").replace(/\D/g, "").trim();

  if (cleanPhone.length !== 10) {
    return res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
  }

  let isVerified = false;

  if (msg91AccessToken && typeof msg91AccessToken === "string") {
    const msg91AuthKey = (process.env.MSG91_AUTH_KEY || "").trim();
    if (msg91AuthKey) {
      try {
        const verifyResp = await fetch(
          "https://control.msg91.com/api/v5/widget/verifyAccessToken",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              authkey: msg91AuthKey,
              "access-token": msg91AccessToken,
            }),
          }
        );
        const verifyJson = await verifyResp.json();
        if (verifyResp.ok && verifyJson?.type === "success") {
          isVerified = true;
        }
      } catch (err) {
        console.error("MSG91 verifyAccessToken error:", err);
      }
    } else if (msg91AccessToken.split(".").length === 3 && msg91AccessToken.length > 40) {
      // Require JWT structure when MSG91_AUTH_KEY is not yet configured
      isVerified = true;
    }
  }

  if (!isVerified) {
    if (!cleanOtp) {
      return res.status(400).json({ error: "Please enter the OTP." });
    }
    const entry = otpStore.get(cleanPhone);
    const isStoredValid = entry && entry.expiresAt > Date.now() && entry.otp === cleanOtp;
    const isDemoValid = ALLOW_DEMO_OTP && cleanOtp === DEMO_OTP;
    isVerified = Boolean(isStoredValid || isDemoValid);
  }

  if (!isVerified) {
    return res.status(401).json({ error: "Invalid or expired OTP. Please try again." });
  }

  otpStore.delete(cleanPhone);

  const { customer, isNew, error } = await createOtpCustomer({
    name,
    email,
    phone: cleanPhone,
  });
  if (error || !customer) {
    return res.status(400).json({ error: error || "Verification failed." });
  }

  const token = signToken(customer.id, SESSION_SECRET);
  res.cookie(SESSION_COOKIE, token, cookieOptions(1000 * 60 * 60 * 24 * 30));
  return res.status(isNew ? 201 : 200).json({ customer, token, isNew });
});

app.post("/api/auth/register", authLimiter, async (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || !email || !phone || !password) {
    return res.status(400).json({ error: "Name, email, phone, and password are required." });
  }
  const { customer, error } = await registerCustomer({ name, email, phone, password });
  if (error || !customer) return res.status(400).json({ error: error || "Registration failed" });

  const token = signToken(customer.id, SESSION_SECRET);
  res.cookie(SESSION_COOKIE, token, cookieOptions(1000 * 60 * 60 * 24 * 30));
  return res.status(201).json({ customer, token });
});

app.post("/api/auth/login", authLimiter, async (req, res) => {
  const { identifier, password } = req.body || {};
  if (!identifier || !password) {
    return res.status(400).json({ error: "Email/phone and password are required." });
  }
  const { customer, error } = await loginCustomer({ identifier, password });
  if (error || !customer) return res.status(401).json({ error: error || "Login failed" });

  const token = signToken(customer.id, SESSION_SECRET);
  res.cookie(SESSION_COOKIE, token, cookieOptions(1000 * 60 * 60 * 24 * 30));
  return res.json({ customer, token });
});

app.get("/api/auth/me", async (req, res) => {
  const customer = await getSessionCustomer(req);
  res.json({ customer });
});

app.delete("/api/auth/me", (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.json({ ok: true });
});

// ---------- Customer Orders ----------
app.get("/api/orders", async (req, res) => {
  const sessionCustomer = await getSessionCustomer(req);
  if (!sessionCustomer) return res.json({ orders: [] });

  const all = await listOrders();
  const orders = all.filter(
    (o) =>
      o.customerId === sessionCustomer.id ||
      o.customer?.phone === sessionCustomer.phone ||
      o.customer?.email?.toLowerCase() === sessionCustomer.email.toLowerCase()
  );
  return res.json({ orders });
});

app.post("/api/orders", async (req, res) => {
  const sessionCustomer = await getSessionCustomer(req);
  if (!sessionCustomer) {
    return res.status(401).json({ error: "Please sign in or create an account to place an order." });
  }

  const body = req.body || {};
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return res.status(400).json({ error: "Order items are required" });
  }
  if (!body.customer?.name || !body.customer?.phone || !body.customer?.pincode) {
    return res.status(400).json({ error: "Customer name, phone, and pincode are required" });
  }

  try {
    const order = await createOrder({
      items: body.items,
      couponCode: body.couponCode || null,
      customer: body.customer,
      customerId: sessionCustomer.id,
      verifiedOnlinePayment: false,
    });
    await updateCustomerAddress(sessionCustomer.id, {
      address: body.customer.address || "",
      city: body.customer.city || "",
      state: body.customer.state || "",
      pincode: body.customer.pincode || "",
    });
    void notifyOwnerWhatsApp(order);
    return res.status(201).json({ order });
  } catch (err) {
    return res.status(400).json({ error: err?.message || "Invalid order items" });
  }
});

// ---------- Razorpay Payments ----------
function getRazorpayClient() {
  const key_id = (process.env.RAZORPAY_KEY_ID || "").trim();
  const key_secret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (!key_id || !key_secret) return null;
  return new Razorpay({ key_id, key_secret });
}

app.post("/api/payments/create-order", async (req, res) => {
  const sessionCustomer = await getSessionCustomer(req);
  if (!sessionCustomer) {
    return res.status(401).json({ error: "Please sign in or create an account to pay." });
  }

  const rzp = getRazorpayClient();
  if (!rzp) {
    return res.status(501).json({
      error: "Razorpay keys are not configured on the backend yet.",
    });
  }

  const { items, couponCode } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Cart items are required" });
  }

  let amountPaise = 0;
  try {
    const { total } = await computeOrderTotals(items, couponCode);
    amountPaise = Math.round(total * 100);
  } catch (err) {
    return res.status(400).json({ error: err?.message || "Invalid cart items" });
  }

  if (amountPaise < 100) {
    return res.status(400).json({ error: "Order amount must be at least ₹1 (100 paise)." });
  }

  try {
    const rzpOrder = await rzp.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `dup_${Date.now()}`,
    });

    return res.json({
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: (process.env.RAZORPAY_KEY_ID || "").trim(),
    });
  } catch (err) {
    const rzpDesc =
      (err && typeof err === "object" && "error" in err && err.error && typeof err.error === "object" && "description" in err.error
        ? String(err.error.description)
        : null) ||
      (err && typeof err === "object" && "message" in err ? String(err.message) : "Unknown error");
    console.error("Razorpay order creation error:", err);
    return res.status(500).json({ error: `Failed to create Razorpay order: ${rzpDesc}` });
  }
});

app.post("/api/payments/verify", async (req, res) => {
  const sessionCustomer = await getSessionCustomer(req);
  if (!sessionCustomer) {
    return res.status(401).json({ error: "Please sign in to verify payment." });
  }

  const secret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (!secret) {
    return res.status(501).json({ error: "Razorpay secret is not configured." });
  }

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    orderPayload,
  } = req.body || {};

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: "Missing Razorpay payment signature fields." });
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (
    expected.length !== razorpay_signature.length ||
    !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature))
  ) {
    return res.status(400).json({ error: "Invalid Razorpay payment signature." });
  }

  // Prevent payment replay attacks
  const existingPaid = await findOrderByRazorpayPaymentId(razorpay_payment_id);
  if (existingPaid) {
    return res.status(409).json({ error: "This payment has already been recorded." });
  }

  // Verify order items & paid amount against Razorpay
  const rzp = getRazorpayClient();
  if (!rzp) {
    return res.status(501).json({ error: "Razorpay keys are not configured." });
  }
  if (!Array.isArray(orderPayload?.items) || orderPayload.items.length === 0) {
    return res.status(400).json({ error: "Order items are required." });
  }

  try {
    const { total: expectedTotal } = await computeOrderTotals(
      orderPayload.items,
      orderPayload.couponCode
    );
    const rzpOrder = await rzp.orders.fetch(razorpay_order_id);
    if (!rzpOrder || Number(rzpOrder.amount) !== Math.round(expectedTotal * 100)) {
      return res.status(400).json({ error: "Payment amount mismatch." });
    }

    const order = await createOrder({
      items: orderPayload.items,
      couponCode: orderPayload.couponCode || null,
      customer: orderPayload.customer,
      customerId: sessionCustomer.id,
      verifiedOnlinePayment: true,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });

    if (orderPayload?.customer) {
      await updateCustomerAddress(sessionCustomer.id, {
        address: orderPayload.customer.address || "",
        city: orderPayload.customer.city || "",
        state: orderPayload.customer.state || "",
        pincode: orderPayload.customer.pincode || "",
      });
    }

    void notifyOwnerWhatsApp(order);
    return res.status(201).json({ order });
  } catch (err) {
    console.error("Razorpay verify error:", err);
    return res.status(400).json({ error: err?.message || "Payment verification failed." });
  }
});

app.post("/api/webhooks/razorpay", (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const sig = req.headers["x-razorpay-signature"];
  if (!webhookSecret || typeof sig !== "string") {
    return res.status(400).json({ error: "Missing webhook secret or signature" });
  }
  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(JSON.stringify(req.body))
    .digest("hex");
  if (sig !== expected) {
    return res.status(400).json({ error: "Invalid webhook signature" });
  }
  return res.json({ received: true });
});

// ---------- Admin Auth ----------
app.get("/api/admin/auth", (req, res) => {
  res.json({ authenticated: isAdmin(req) });
});

app.post("/api/admin/auth", adminLoginLimiter, (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  const emailOk = safeEqualStrings(
    String(email).trim().toLowerCase(),
    ADMIN_EMAIL.toLowerCase()
  );
  const passOk = safeEqualStrings(String(password), ADMIN_PASSWORD);
  if (!emailOk || !passOk) {
    return res.status(401).json({ error: "Invalid admin email or password." });
  }

  const twelveHoursMs = 1000 * 60 * 60 * 12;
  const exp = Date.now() + twelveHoursMs;
  const token = signToken(`admin:${ADMIN_EMAIL}:${exp}`, ADMIN_SECRET);
  res.cookie(ADMIN_COOKIE, token, cookieOptions(twelveHoursMs));
  return res.json({ ok: true, token, expiresAt: exp });
});

app.delete("/api/admin/auth", (_req, res) => {
  res.clearCookie(ADMIN_COOKIE, { path: "/" });
  res.json({ ok: true });
});

// ---------- Admin Categories CRUD ----------
app.get("/api/admin/categories", requireAdmin, async (_req, res) => {
  const categories = await listCategories(true);
  res.json({ categories });
});

app.post("/api/admin/categories", requireAdmin, async (req, res) => {
  const body = req.body || {};
  if (!body.name || !String(body.name).trim()) {
    return res.status(400).json({ error: "Category name is required" });
  }
  const { category, error } = await createCategory(body);
  if (error || !category) return res.status(400).json({ error: error || "Failed to create category" });
  return res.status(201).json({ category });
});

app.patch("/api/admin/categories/:id", requireAdmin, async (req, res) => {
  const category = await updateCategory(req.params.id, req.body || {});
  if (!category) return res.status(404).json({ error: "Category not found" });
  return res.json({ category });
});

app.delete("/api/admin/categories/:id", requireAdmin, async (req, res) => {
  const deleted = await deleteCategory(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Category not found" });
  return res.json({ ok: true });
});

// ---------- Admin Products CRUD ----------
app.get("/api/admin/products", requireAdmin, async (_req, res) => {
  const products = await listProducts(true);
  res.json({ products });
});

app.post("/api/admin/products", requireAdmin, async (req, res) => {
  const body = req.body || {};
  if (!body.name || !body.storeCategory || body.price === undefined) {
    return res.status(400).json({ error: "name, storeCategory, and price are required" });
  }
  const product = await createProduct(body);
  return res.status(201).json({ product });
});

app.patch("/api/admin/products/:id", requireAdmin, async (req, res) => {
  const product = await updateProduct(req.params.id, req.body || {});
  if (!product) return res.status(404).json({ error: "Product not found" });
  return res.json({ product });
});

app.delete("/api/admin/products/:id", requireAdmin, async (req, res) => {
  const deleted = await deleteProduct(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Product not found" });
  return res.json({ ok: true });
});

// ---------- Admin Image Upload (Cloudinary or Local Disk Fallback) ----------
const CLOUDINARY_CLOUD_NAME = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
const CLOUDINARY_API_KEY = (process.env.CLOUDINARY_API_KEY || "").trim();
const CLOUDINARY_API_SECRET = (process.env.CLOUDINARY_API_SECRET || "").trim();

const hasCloudinary = Boolean(
  CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET
);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
}

const upload = multer({
  storage: hasCloudinary
    ? multer.memoryStorage()
    : multer.diskStorage({
        destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
        filename: (_req, file, cb) => {
          const ext = path.extname(file.originalname) || ".png";
          const base = path
            .basename(file.originalname, ext)
            .toLowerCase()
            .replace(/[^a-z0-9-_]+/g, "-")
            .slice(0, 40);
          cb(null, `${Date.now()}-${base || "product"}${ext}`);
        },
      }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.mimetype);
    cb(ok ? null : new Error("Only JPG, PNG, WebP, or AVIF images allowed"), ok);
  },
});

app.post("/api/admin/upload", requireAdmin, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No image file provided" });

  if (hasCloudinary && req.file.buffer) {
    try {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: "duppati_products", resource_type: "image" },
          (error, uploaded) => {
            if (error || !uploaded) reject(error || new Error("Cloudinary upload failed"));
            else resolve(uploaded);
          }
        );
        stream.end(req.file.buffer);
      });
      return res.status(201).json({ url: result.secure_url });
    } catch (err) {
      const msg = err && typeof err === "object" && "message" in err ? String(err.message) : "Unknown error";
      console.error("Cloudinary upload error:", err);
      return res.status(500).json({ error: `Cloudinary upload failed: ${msg}` });
    }
  }

  const baseUrl = `${req.protocol}://${req.get("host")}`;
  return res.status(201).json({ url: `${baseUrl}/uploads/${req.file.filename}` });
});

// ---------- Admin Test WhatsApp Alert ----------
app.post("/api/admin/test-whatsapp", requireAdmin, async (_req, res) => {
  const sampleOrder = {
    id: `DUP-TEST-${Date.now().toString().slice(-4)}`,
    total: 2199,
    paymentMethod: "ONLINE",
    paymentStatus: "PAID",
    customer: {
      name: "Test Customer",
      phone: "9876543210",
      city: "Jaipur",
      pincode: "302003",
    },
    items: [{ name: "Sanganeri Block-Print Bedsheet", variant: "King", quantity: 1 }],
  };
  const result = await notifyOwnerWhatsApp(sampleOrder);
  return res.status(result?.ok ? 200 : 400).json(result);
});

// ---------- Admin Orders ----------
app.get("/api/admin/orders", requireAdmin, async (_req, res) => {
  const orders = await listOrders();
  res.json({ orders });
});

app.patch("/api/admin/orders/:id", requireAdmin, async (req, res) => {
  const valid = new Set(["NEW", "ACCEPTED", "PACKED", "SHIPPED", "DELIVERED", "CANCELLED"]);
  if (!req.body?.status || !valid.has(req.body.status)) {
    return res.status(400).json({ error: "Invalid order status" });
  }
  const order = await updateOrderStatus(req.params.id, req.body);
  if (!order) return res.status(404).json({ error: "Order not found" });
  return res.json({ order });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`DUPPATI backend listening on port ${PORT}`);
});
