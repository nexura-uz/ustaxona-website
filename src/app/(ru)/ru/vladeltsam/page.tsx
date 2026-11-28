import type { Metadata } from 'next'
import { OwnersPage } from '@/components/owners-page'
import { CONTENT } from '@/content'

export const metadata: Metadata = {
  title: CONTENT.ru.title,
  description: CONTENT.ru.description,
  alternates: { canonical: '/ru/vladeltsam', languages: { uz: '/ustaxona-egalari', ru: '/ru/vladeltsam' } },
}

export default function Page() {
  return <OwnersPage lang="ru" />
}
