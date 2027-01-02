import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import GymNav from "../components/GymNav";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Hangtime",
  description: "Find and connect with climbing gyms and climbers",
  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} bg-background-soft`}
        suppressHydrationWarning
      >
        <div className="flex flex-col min-h-screen">
          <GymNav />
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
