import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InsightCanvas — LLM-Powered Data Storytelling Platform",
  description: "Turn raw data into stories people can act on.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
