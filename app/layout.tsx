import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily Habit Tracker",
  description: "Track your daily habits — fun, personal, and lives in your browser.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-yellow-50 text-neutral-900 antialiased">
        {children}
      </body>
    </html>
  );
}
