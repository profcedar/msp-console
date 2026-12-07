import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "MSP Console",
  description: "A sample operations console for a managed service practice. All data is fictional.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
