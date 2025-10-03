// app/(print)/layout.tsx
import "../globals.css";

// Note: nested layouts must not render <html>/<body>.
// Keep this shell-free; no sidebar, no header, no ads.
export default function PrintGroupLayout({ children }: { children: React.ReactNode }) {
  return <div className="bg-white text-black">{children}</div>;
}
