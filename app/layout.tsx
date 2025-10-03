import "./globals.css";
import Providers from "./providers";

export const metadata = { title: "Smart Invoice Maker" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}