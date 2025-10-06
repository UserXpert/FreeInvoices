// app/layout.tsx
import "./globals.css";
import Providers from "./providers";
import { Outfit } from "next/font/google";

export const metadata = { title: "Smart Invoice Maker" };

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={outfit.variable}>
      <body className="font-sans bg-sky-50">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
