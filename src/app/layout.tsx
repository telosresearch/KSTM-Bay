import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["200", "300", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "KSTM Bay",
  description:
    "Post your car, get competing mod renders and quotes from verified shops and 3D creators across South India.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${jetbrains.variable} ${outfit.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
