import { Geist, Geist_Mono, Inter } from "next/font/google"
import type { Metadata } from "next"

import "./globals.css"
import { ThemeProvider } from "@/components/core/theme-provider" 
import { cn } from "@/lib/utils";
import Navbar from "@/components/core/navbar";
import { Toaster } from "@/components/ui/sonner"

export const metadata: Metadata = {
  title: "PrepDoc - AI-Powered AIIMS Exam Preparation Platform",
  description: "Accelerate your AIIMS preparation using PrepDoc's AI-generated test papers, clinical/theory questions, detailed summary analyses, and daily practice rewards.",
}

const inter = Inter({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", inter.variable)}
    >
      <body>
        <ThemeProvider>
          <Navbar />
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
