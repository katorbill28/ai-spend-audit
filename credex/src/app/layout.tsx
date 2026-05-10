import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "StackTrim AI Spend Audit",
  description: "Find wasted AI tool spend before your next renewal.",
  openGraph: {
    title: "StackTrim AI Spend Audit",
    description: "Instantly benchmark AI tool spend and uncover savings.",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "StackTrim AI Spend Audit",
    description: "Instantly benchmark AI tool spend and uncover savings."
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
