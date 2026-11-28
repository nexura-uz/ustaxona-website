import { ShopView, shopMetadata, shopParams } from '@/components/shop-page'

export const generateStaticParams = shopParams
export const generateMetadata = (props: PageProps<'/ru/s/[shop]'>) => shopMetadata('ru', props)

export default function Page(props: PageProps<'/ru/s/[shop]'>) {
  return <ShopView lang="ru" params={props.params} />
}
