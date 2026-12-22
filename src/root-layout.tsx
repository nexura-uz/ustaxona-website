import { Manrope, Oswald } from 'next/font/google'
import type { ReactNode } from 'react'
import type { Lang } from '@/content'
import './app/globals.css'

// the app's two faces: Manrope for everything, Oswald for the search's title
const manrope = Manrope({ variable: '--font-manrope', subsets: ['latin', 'latin-ext', 'cyrillic'] })
const oswald = Oswald({ variable: '--font-oswald', subsets: ['latin', 'latin-ext', 'cyrillic'] })

// both languages have their own root layout, so each page carries its own <html lang>
export function RootLayout({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} className={`${manrope.variable} ${oswald.variable} antialiased`}>
      <body>{children}</body>
    </html>
  )
}
