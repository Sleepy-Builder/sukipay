import { Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import Dock from "@/components/Dock";
import "./globals.css";

const font = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], fallback: ["system-ui", "sans-serif"] }); // latin-ext has the ₱ sign

export const metadata = { title: "SukiPay", appleWebApp: { title: "SukiPay" } };
export const viewport = { themeColor: "#d3d6da" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={font.className}>{children}<Suspense><Dock /></Suspense></body>
    </html>
  );
}
