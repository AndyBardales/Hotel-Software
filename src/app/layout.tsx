import type { Metadata } from "next";
import { Inter, Montserrat, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { Providers } from "@/components/Providers";
import { ThemeScript } from "@/lib/theme-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hotel PE · Gestión Hotelera Multitenant",
  description:
    "Plataforma SaaS de gestión hotelera multitenant para hoteles en Perú. Reservas, habitaciones, caja, personal, reportes y más.",
  keywords: [
    "Hotel PE",
    "gestión hotelera",
    "SaaS hotelero",
    "reservas",
    "multitenant",
  ],
  authors: [{ name: "Grupo LP" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Hotel PE · Gestión Hotelera Multitenant",
    description: "Plataforma SaaS de gestión hotelera multitenant",
    siteName: "Hotel PE",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <ThemeScript />
      <body
        className={`${inter.variable} ${montserrat.variable} ${jetbrains.variable} antialiased bg-background text-foreground font-sans`}
      >
        <Providers>
          {children}
          <Toaster />
          <SonnerToaster position="top-right" richColors closeButton />
        </Providers>
      </body>
    </html>
  );
}
