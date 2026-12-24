import type { Metadata } from "next";
import { Anuphan, Mali } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { QueryProvider } from "@/shared/api/query-provider";
import "./globals.css";

const anuphan = Anuphan({ subsets: ["latin", "thai"], variable: "--font-anuphan" });
const mali = Mali({ weight: "700", subsets: ["latin", "thai"], variable: "--font-mali" });

export const metadata: Metadata = {
  title: "Kanbun",
  description: "A personal Kanban board",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anuphan.variable} ${mali.variable}`}>
      <body>
        <QueryProvider>{children}</QueryProvider>
        <Toaster theme="light" position="bottom-center" />
      </body>
    </html>
  );
}
