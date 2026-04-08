import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sous Games",
  description: "The Kitchen Shelf — cooking mini-games by Sous",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-nourish-cream min-h-dvh">
        <div className="sous-container px-4 py-6">
          {children}
        </div>
      </body>
    </html>
  );
}
