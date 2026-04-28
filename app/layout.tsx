import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://july-martyrs-map.local"),
  title: {
    default: "Bangladesh July Movement Martyrs Interactive Map",
    template: "%s | July Martyrs Map"
  },
  description: "Explore a respectful interactive map and archive of Bangladesh July movement martyrs.",
  openGraph: {
    title: "Bangladesh July Movement Martyrs Interactive Map",
    description: "An interactive archive of names, stories, dates, and locations.",
    type: "website",
    locale: "en_BD"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <header className="sticky top-0 z-40 border-b bg-background/82 backdrop-blur-xl">
          <div className="container flex h-16 items-center justify-between gap-4">
            <Link href="/" className="font-semibold tracking-tight">
              July Martyrs Map
            </Link>
            <nav className="flex items-center gap-4 text-sm text-muted-foreground">
              <Link className="transition hover:text-foreground" href="/martyrs">
                Martyrs
              </Link>
              <Link className="transition hover:text-foreground" href="/admin">
                Admin
              </Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="border-t bg-foreground px-4 py-6 text-center text-sm text-white/78">
          <p>
            Developed by{" "}
            <Link
              href="https://maruf-ahmed-portfolio.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-white underline-offset-4 transition hover:underline"
            >
              Maruf Ahmed
            </Link>{" "}
            with the help of AI.
          </p>
        </footer>
      </body>
    </html>
  );
}
