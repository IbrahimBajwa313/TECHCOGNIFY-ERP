import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { AlertProvider } from "@/components/alerts/AlertProvider";

export const metadata: Metadata = {
  title: "TechCognify ERP",
  description: "Professional retail ERP for multi-location outlets",
  icons: { icon: "/logo.png" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex h-screen overflow-hidden">
        <AlertProvider>
          <Sidebar />
          <main className="flex-1 overflow-y-auto bg-tc-bg">
            <div className="mx-auto max-w-7xl px-6 py-8 sm:px-8">{children}</div>
          </main>
        </AlertProvider>
      </body>
    </html>
  );
}
