import type { Metadata } from "next";
import "./globals.css";
import { Navigation } from "@/components/navigation";
import { DataProvider } from "@/components/data-provider";

export const metadata: Metadata = {
  title: "AI Stack Intel — Vercel AI Cloud Market Intelligence",
  description: "Corp Dev market research tool for mapping, monitoring, and prioritizing the Vercel AI Cloud competitive landscape.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <DataProvider>
          <div className="min-h-screen flex flex-col">
            <Navigation />
            <main className="flex-1">{children}</main>
          </div>
        </DataProvider>
      </body>
    </html>
  );
}
