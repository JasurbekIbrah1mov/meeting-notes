import type { Metadata, Viewport } from "next";
import { Geologica, Golos_Text } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const heading = Geologica({ subsets: ["cyrillic", "latin"], variable: "--font-heading" });
const body = Golos_Text({ subsets: ["cyrillic", "latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Итоги встречи",
  description: "Вставьте расшифровку встречи и получите краткое резюме и список задач.",
};

export const viewport: Viewport = { themeColor: "#0f4d3a" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={`${heading.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
