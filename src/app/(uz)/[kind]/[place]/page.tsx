import { ListPage, listMetadata } from '@/lib/list-page'

export const generateMetadata = (props: PageProps<'/[kind]/[place]'>) => listMetadata('uz', props)

export default function Page(props: PageProps<'/[kind]/[place]'>) {
  return <ListPage lang="uz" {...props} />
}
