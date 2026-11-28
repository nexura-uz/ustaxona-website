import type { Metadata } from 'next'
import { OwnersPage } from '@/components/owners-page'
import { CONTENT } from '@/content'

// for shop owners: what customers will see, how to start, what the app does
export const metadata: Metadata = {
  title: CONTENT.uz.title,
  description: CONTENT.uz.description,
  alternates: { canonical: '/ustaxona-egalari', languages: { uz: '/ustaxona-egalari', ru: '/ru/vladeltsam' } },
}

export default function Page() {
  return <OwnersPage lang="uz" />
}
