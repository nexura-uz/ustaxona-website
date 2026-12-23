import { Manrope } from 'next/font/google'
import type { ReactNode } from 'react'
import type { Lang } from '@/content'
import './app/globals.css'

// one straight, easy to read font for everything
const manrope = Manrope({ variable: '--font-manrope', subsets: ['latin', 'latin-ext', 'cyrillic'] })

// both languages have their own root layout, so each page carries its own <html lang>
export function RootLayout({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} className={`${manrope.variable} antialiased`}>
      {/* a short page still fills the screen: the footer goes to the bottom */}
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  )
}
