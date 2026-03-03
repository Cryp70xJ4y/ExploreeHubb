import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans, Geist_Mono } from 'next/font/google'
import './globals.css'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Explore Hub — Smart Travel Platform',
  description:
    'AI-powered travel platform connecting adventurous travelers with expert local guides. Discover destinations, join travel groups, and explore the world smarter.',
  generator: 'v0.app',
  keywords: ['travel', 'guides', 'adventure', 'explore', 'AI travel', 'travel groups'],
}

export const viewport: Viewport = {
  themeColor: '#2d7a7a',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${plusJakarta.variable} ${geistMono.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
