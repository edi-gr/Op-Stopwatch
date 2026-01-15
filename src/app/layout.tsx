import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stopwatch",
  description: "A beautiful stopwatch with session tracking",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="noise-overlay antialiased">
        {children}
      </body>
    </html>
  );
}
