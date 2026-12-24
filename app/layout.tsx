import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Local Network Management", description: "Wi-Fi voucher and access management dashboard" };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="my"><body>{children}</body></html>;
}