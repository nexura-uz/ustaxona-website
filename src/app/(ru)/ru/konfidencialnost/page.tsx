import type { Metadata } from 'next'
import { PrivacyPage } from '@/components/privacy-page'
import { CONTENT } from '@/content'

export const metadata: Metadata = {
  title: `${CONTENT.ru.privacy.title} | Ustaxona`,
  description: CONTENT.ru.privacy.description,
  alternates: { canonical: '/ru/konfidencialnost', languages: { uz: '/maxfiylik', ru: '/ru/konfidencialnost' } },
}

export default function Page() {
  return <PrivacyPage lang="ru" />
}
