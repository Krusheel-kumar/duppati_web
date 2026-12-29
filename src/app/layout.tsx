import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "DUPPATI Cozy Home — Handcrafted Indian Home Textiles",
  description:
    "Timeless prints, beautiful fabrics and everyday comfort, thoughtfully curated for your home. Pure organic cotton bed covers, blankets, curtains, and rugs.",
  icons: {
    icon: "/assets/duppati_fevicon.jpg",
    shortcut: "/assets/duppati_fevicon.jpg",
    apple: "/assets/duppati_fevicon.jpg",
  },
};

export const viewport: Viewport = {
  themeColor: "#541827",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col bg-[#F7F1E8] text-[#29251F] font-sans antialiased"
      >
        <AuthProvider>
          <CartProvider>
            <SmoothScroll>{children}</SmoothScroll>
          </CartProvider>
        </AuthProvider>
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
