import { Providers } from "@/components/Providers";
import type { Metadata } from "next";
import { Press_Start_2P, VT323 } from "next/font/google";
import "./globals.css";

const pixel = Press_Start_2P({
  subsets: ["latin"],
  variable: "--font-pixel-loaded",
  weight: "400",
});

const mono = VT323({
  subsets: ["latin"],
  variable: "--font-body-loaded",
  weight: "400",
});

export const metadata: Metadata = {
  title: "Vibe Playground — MindX Arcade Typing",
  description: "Browser typing arcade. 2-minute stages. Login, play, earn a certificate.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${pixel.variable} ${mono.variable} min-h-screen antialiased arcade-bg`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
