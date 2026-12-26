import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { DigikalaHeader } from "@/components/DigikalaHeader";
import { DigikalaFooter } from "@/components/DigikalaFooter";

export const metadata: Metadata = {
  title: "گسترش پلاستیک | فروشگاه آنلاین لوازم قنادی از آرد تا قالب و بسته‌بندی",
  description:
    "خرید آنلاین و عمده کلیه لوازم قنادی؛ از آرد نول ممتاز، شکلات سکه‌ای و خامه قنادی تا قالب‌های سیلیکونی و ظروف کریستالی بسته‌بندی کیک و دسر با ارسال فوری.",
  manifest: "/manifest.json",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen flex flex-col bg-white text-dk-main antialiased">
        <StoreProvider>
          <DigikalaHeader />
          <main className="flex-1">{children}</main>
          <DigikalaFooter />
        </StoreProvider>
      </body>
    </html>
  );
}
