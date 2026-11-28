import type { Metadata } from 'next'
import { SearchPage } from '@/components/search-page'
import { CONTENT } from '@/content'

export const metadata: Metadata = {
  title: CONTENT.uz.search.title,
  description: CONTENT.uz.search.description,
  alternates: { canonical: '/', languages: { uz: '/', ru: '/ru' } },
}

export default function Page({ searchParams }: PageProps<'/'>) {
  return <SearchPage lang="uz" searchParams={searchParams} />
}
