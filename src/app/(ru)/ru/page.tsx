import type { Metadata } from 'next'
import { SearchPage } from '@/components/search-page'
import { CONTENT } from '@/content'

export const metadata: Metadata = {
  title: CONTENT.ru.search.title,
  description: CONTENT.ru.search.description,
  alternates: { canonical: '/ru', languages: { uz: '/', ru: '/ru' } },
}

export default function Page({ searchParams }: PageProps<'/ru'>) {
  return <SearchPage lang="ru" searchParams={searchParams} />
}
