import { ListPage, listMetadata } from '@/lib/list-page'

export const generateMetadata = (props: PageProps<'/ru/[kind]/[place]'>) => listMetadata('ru', props)

export default function Page(props: PageProps<'/ru/[kind]/[place]'>) {
  return <ListPage lang="ru" {...props} />
}
