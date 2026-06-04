import type { Metadata } from "next";
import { Poppins, Geist } from 'next/font/google'

import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const poppins = Poppins({
    subsets: ['latin'],
    weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
    variable: "--font-poppins-fam",
})

export const metadata: Metadata = {
  title: "StoreIt",
  description: "StoreIt - Todo tu almacenamiento en un solo lugar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className="font-poppins antialiased">{children}</body>
    </html>
  );
}