import type { Metadata } from "next";
import { Navbar, Footer } from "@/components/Shared";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Safar Stays", template: "%s | Safar Stays" },
  description: "Explore a collection of independent stays across Pakistan.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="sr-only focus:not-sr-only" href="#main">
          Skip to content
        </a>
        <Navbar brand="Safar Stays" />
        <main id="main" className="wrap">
          {children}
        </main>
        <Footer brand="Safar Stays" />
      </body>
    </html>
  );
}
