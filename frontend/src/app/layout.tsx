import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/ui/Navbar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "EVENTRA | Discover & Manage Top College Events",
  description: "A premium platform to explore, book, and manage college events seamlessly.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${outfit.variable} font-sans min-h-screen flex flex-col`}>
        <Navbar />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
          {children}
        </main>
        <footer className="py-8 text-center text-sm text-gray-500 border-t border-white/5 mt-auto bg-brand-dark">
          <p>© {new Date().getFullYear()} EVENTRA Platform. Engineered for Excellence.</p>
        </footer>
      </body>
    </html>
  );
}
