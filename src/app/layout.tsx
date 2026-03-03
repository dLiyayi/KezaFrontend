import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/providers/QueryProvider";
import { I18nProvider } from "@/providers/I18nProvider";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Keza | AI-Powered Equity Crowdfunding for East Africa",
  description:
    "Invest in East Africa's most promising startups through regulated equity crowdfunding. AI-powered due diligence, M-Pesa & KCB Bank integration.",
  keywords: ["equity crowdfunding", "Kenya", "East Africa", "investment", "startups", "M-Pesa", "KCB"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <QueryProvider>
          <I18nProvider>
            <TooltipProvider>
              {children}
            </TooltipProvider>
          </I18nProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
